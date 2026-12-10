#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CÔNG CỤ GỬI THÀNH PHẨM 1 CHIỀU (SUBMIT-ONLY) TỪ CÁC DỰ ÁN NGOÀI VÀO THƯ VIỆN ĐỒI MƠ
- Chỉ được phép gọi cổng kiểm dịch /api/submissions và /api/submissions/upload
- Tuyệt đối không có quyền điều hành, đổi chế độ, hay ghi đè các tập đã xuất bản
- Mọi gói gửi lên đều phải qua Buồng Khử Trùng 6 Tầng của Thư viện
"""

import argparse
import json
import mimetypes
import os
import subprocess
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent
BACKEND_DIR = REPO_ROOT / "backend"
DEFAULT_BRIDGE_TS = BACKEND_DIR / "src" / "cli" / "localIngestBridge.ts"
DEFAULT_TSX_CLI = BACKEND_DIR / "node_modules" / "tsx" / "dist" / "cli.mjs"

sys.path.insert(0, str(SCRIPT_DIR))
from publish_to_library import (  # noqa: E402
    MIME_MAP,
    check_image_portrait,
    discover_bundle,
    find_node_bin,
    load_env_file,
)
from folio_cover_gate import analyze_folio_image, evaluate_folio_metrics  # noqa: E402
from publisher_gate import discover_approved_docx, run_audit as run_publisher_gate_audit  # noqa: E402


def enforce_folio_hard_gate(image_paths: List[Tuple[str, Path]]) -> List[str]:
    errors: List[str] = []
    for role_label, img_p in image_paths:
        if not img_p or not img_p.is_file():
            continue
        st = analyze_folio_image(img_p, is_print_master=False)
        errs = evaluate_folio_metrics(st, allow_warm=False)
        for e in errs:
            errors.append(f"[{role_label}: {img_p.name}] {e}")
    return errors


class SubmitOnlyClient:
    def __init__(self, base_url: Optional[str], submit_key: str, studio_token: str = ""):
        self.base_url = base_url.rstrip("/") if base_url else None
        self.submit_key = submit_key
        self.studio_token = studio_token
        self.use_bridge = False

        if not self.base_url:
            self.use_bridge = True
        elif self.base_url.startswith("http://localhost") or self.base_url.startswith(
            "http://127.0.0.1"
        ):
            if not self._check_health(self.base_url):
                self.use_bridge = True

    def _check_health(self, url: str) -> bool:
        try:
            req = urllib.request.Request(f"{url}/health", method="GET")
            with urllib.request.urlopen(req, timeout=2) as resp:
                return resp.status == 200
        except Exception:
            return False

    def _auth_headers(self, extra: Optional[Dict[str, str]] = None) -> Dict[str, str]:
        headers = dict(extra or {})
        if self.submit_key:
            headers["x-submit-key"] = self.submit_key
        else:
            headers["x-local-submit"] = "doi-mo-submit-only"
        if self.studio_token:
            headers["x-studio-token"] = self.studio_token
        return headers

    def _call_bridge(
        self,
        method: str,
        route_path: str,
        payload: Optional[Dict[str, Any]] = None,
        upload_args: Optional[Dict[str, str]] = None,
    ) -> Tuple[int, Dict[str, Any]]:
        if not route_path.startswith("/api/submissions"):
            raise RuntimeError("Công cụ nộp bài bị giới hạn chỉ gọi /api/submissions.")
        node_bin = find_node_bin()
        if not node_bin:
            raise RuntimeError(
                "Không tìm thấy Node.js và Backend localhost:4000 cũng chưa chạy."
            )
        cmd = [
            node_bin,
            str(DEFAULT_TSX_CLI),
            str(DEFAULT_BRIDGE_TS),
            "--role-mode",
            "submit",
            "--method",
            method,
            "--path",
            route_path,
        ]
        if self.studio_token:
            cmd.extend(["--studio-token", self.studio_token])
        if upload_args:
            for k, v in upload_args.items():
                if v:
                    cmd.extend([f"--{k}", v])

        stdin_data = json.dumps(payload or {}, ensure_ascii=False) if not upload_args else ""
        env = os.environ.copy()
        env["DOI_MO_NO_LISTEN"] = "1"
        if self.submit_key:
            env["SUBMIT_API_KEY"] = self.submit_key

        proc = subprocess.run(
            cmd,
            cwd=str(BACKEND_DIR),
            input=stdin_data,
            capture_output=True,
            text=True,
            env=env,
        )
        raw_out = (proc.stdout or "").strip()
        if not raw_out:
            raise RuntimeError(f"Submit Bridge lỗi ({proc.returncode}): {proc.stderr.strip()}")
        wrapper = json.loads(raw_out)
        status = int(wrapper.get("status", 500))
        body_text = wrapper.get("body", "{}")
        try:
            data = json.loads(body_text) if body_text else {}
        except Exception:
            data = {"raw": body_text}
        return status, data

    def request_json(
        self, method: str, route_path: str, payload: Optional[Dict[str, Any]] = None
    ) -> Tuple[int, Dict[str, Any]]:
        if not route_path.startswith("/api/submissions"):
            raise RuntimeError("Công cụ nộp bài chỉ được phép gọi /api/submissions.")
        if self.use_bridge:
            return self._call_bridge(method, route_path, payload=payload)

        url = f"{self.base_url}{route_path}"
        headers = self._auth_headers({"Accept": "application/json"})
        data_bytes = None
        if method.upper() != "GET":
            headers["Content-Type"] = "application/json; charset=utf-8"
            data_bytes = json.dumps(payload or {}, ensure_ascii=False).encode("utf-8")

        req = urllib.request.Request(
            url, data=data_bytes, headers=headers, method=method.upper()
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                txt = resp.read().decode("utf-8", errors="replace")
                return resp.status, (json.loads(txt) if txt else {})
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", errors="replace")
            try:
                return err.code, json.loads(txt)
            except Exception:
                return err.code, {"error": txt or str(err)}

    def upload_media(
        self,
        file_path: Path,
        kind: str,
        book_slug: str,
        episode_code: str,
        role: str = "",
    ) -> Dict[str, Any]:
        from web_image_optimizer import prepared_web_media

        with prepared_web_media(file_path, kind) as active_path:
            return self._upload_prepared_media(
                active_path, kind=kind, book_slug=book_slug, episode_code=episode_code, role=role
            )

    def _upload_prepared_media(
        self,
        file_path: Path,
        kind: str,
        book_slug: str,
        episode_code: str,
        role: str = "",
    ) -> Dict[str, Any]:
        ext = file_path.suffix.lower()
        mime_type = (
            MIME_MAP.get(ext)
            or mimetypes.guess_type(str(file_path))[0]
            or ("audio/mpeg" if kind == "audio" else "image/jpeg")
        )
        file_size = file_path.stat().st_size

        status, init_data = self.request_json(
            "POST",
            "/api/submissions/upload",
            {
                "kind": kind,
                "mimeType": mime_type,
                "fileSizeBytes": file_size,
                "fileName": file_path.name,
                "bookSlug": book_slug,
            },
        )
        if status >= 400:
            raise RuntimeError(init_data.get("error") or f"Từ chối tệp {file_path.name}")

        if init_data.get("mode") == "r2" and init_data.get("uploadUrl"):
            put_req = urllib.request.Request(
                init_data["uploadUrl"],
                data=file_path.read_bytes(),
                headers={"Content-Type": mime_type},
                method="PUT",
            )
            with urllib.request.urlopen(put_req, timeout=300) as resp:
                if resp.status not in (200, 201, 204):
                    raise RuntimeError(f"Tải lên R2 thất bại (HTTP {resp.status}).")
            return {
                "publicUrl": init_data["publicUrl"],
                "fileSizeBytes": file_size,
                "mimeType": mime_type,
                "repoRelativePath": None,
            }

        if self.use_bridge:
            up_status, up_data = self._call_bridge(
                "POST",
                "/api/submissions/upload",
                upload_args={
                    "upload-file": str(file_path),
                    "mime": mime_type,
                    "kind": kind,
                    "book-slug": book_slug,
                    "episode-code": episode_code,
                    "target": "public_repo",
                    "role": role,
                },
            )
            if up_status >= 400:
                raise RuntimeError(up_data.get("error") or f"Từ chối tệp {file_path.name}")
            return up_data

        boundary = f"----DoiMoSubmitBoundary{uuid.uuid4().hex}"
        parts: List[bytes] = []

        def add_field(name: str, value: str) -> None:
            parts.append(
                (
                    f"--{boundary}\r\n"
                    f'Content-Disposition: form-data; name="{name}"\r\n\r\n'
                    f"{value}\r\n"
                ).encode("utf-8")
            )

        add_field("kind", kind)
        add_field("bookSlug", book_slug)
        add_field("episodeCode", episode_code)
        if role:
            add_field("role", role)

        file_bytes = file_path.read_bytes()
        parts.append(
            (
                f"--{boundary}\r\n"
                f'Content-Disposition: form-data; name="file"; filename="{file_path.name}"\r\n'
                f"Content-Type: {mime_type}\r\n\r\n"
            ).encode("utf-8")
            + file_bytes
            + b"\r\n"
        )
        parts.append(f"--{boundary}--\r\n".encode("utf-8"))
        body_bytes = b"".join(parts)

        req = urllib.request.Request(
            f"{self.base_url}/api/submissions/upload",
            data=body_bytes,
            headers=self._auth_headers(
                {"Content-Type": f"multipart/form-data; boundary={boundary}"}
            ),
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=300) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", errors="replace")
            try:
                err_json = json.loads(txt)
                raise RuntimeError(err_json.get("error") or txt)
            except ValueError:
                raise RuntimeError(f"Upload HTTP {err.code}: {txt}")


def discover_studio_token(search_root: Optional[Path], book_slug: str, cli_token: str) -> str:
    if cli_token.strip():
        return cli_token.strip()
    env_tok = os.environ.get("DOI_MO_STUDIO_TOKEN", "").strip()
    if env_tok:
        return env_tok
    search_dirs: List[Path] = []
    if search_root is not None:
        search_dirs.extend([search_root, search_root.parent, search_root.parent.parent])
    cwd = Path.cwd()
    search_dirs.extend([cwd, cwd.parent, cwd.parent.parent])
    names = [f".doimo-studio-{book_slug}.token", ".doimo-studio.token"]
    seen: set[Path] = set()
    for d in search_dirs:
        if not d or d in seen or not d.is_dir():
            continue
        seen.add(d)
        for name in names:
            p = d / name
            if p.is_file():
                tok = p.read_text(encoding="utf-8").strip()
                if tok:
                    return tok
    return ""


def main() -> int:
    env_file = load_env_file(BACKEND_DIR / ".env")
    default_url = (
        os.environ.get("DOI_MO_BACKEND_URL")
        or env_file.get("DOI_MO_BACKEND_URL")
        or "http://localhost:4000"
    )
    submit_key = (
        os.environ.get("SUBMIT_API_KEY")
        or env_file.get("SUBMIT_API_KEY")
        or os.environ.get("INGEST_API_KEY")
        or env_file.get("INGEST_API_KEY")
        or ""
    )

    parser = argparse.ArgumentParser(
        description="Gửi & tự quản thành phẩm 1 chiều từ dự án ngoài qua Cửa Kiểm Soát Thư viện Đồi Mơ"
    )
    parser.add_argument("--rules", action="store_true", help="Hiển thị Bảng Quy định Thư viện Đồi Mơ")
    parser.add_argument("--bundle", default="", help="Đường dẫn tới thư mục gói thành phẩm")
    parser.add_argument("--book-slug", default="", help="Mã slug bộ sách")
    parser.add_argument("--episode-code", default="", help="Mã số tập (vd: 01, 16, VM-02)")
    parser.add_argument(
        "--replace-episode-code",
        default="",
        help="Đổi mã tập / gộp bản cũ sang bản mới không sinh bản trùng (vd: M004)",
    )
    parser.add_argument(
        "--delete-episode",
        default="",
        help="Xóa / gỡ bỏ tập trùng hoặc nháp cũ thuộc chính bookSlug sở hữu (nhập episodeCode hoặc episodeId)",
    )
    parser.add_argument(
        "--update-book-cover",
        default="",
        help="Đường dẫn tệp ảnh bìa bộ sách 3:4 chuẩn Folio (CD_005) cần nộp/cập nhật cho đúng bookSlug sở hữu",
    )
    parser.add_argument(
        "--replace-audio",
        action="store_true",
        help="Thay thế toàn bộ danh sách audioTracks cũ của tập bằng audio mới trong gói",
    )
    parser.add_argument("--title", default="", help="Tiêu đề tập")
    parser.add_argument("--source", choices=["cli", "inbox"], default="cli")
    parser.add_argument("--backend-url", default=default_url)
    parser.add_argument("--submit-key", default=submit_key)
    parser.add_argument("--studio-token", default="", help="Thẻ định danh dự án theo bộ sách")
    parser.add_argument(
        "--approved-docx",
        default="",
        help="Đường dẫn tệp .docx đã duyệt tại 03_DA_DUYET_CHOT_GOC để đối soát độ khớp >= 98% (CD_014)",
    )
    parser.add_argument("--no-cloud-push", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    if args.rules:
        rulebook = REPO_ROOT / "BANG_QUY_DINH_THU_VIEN.md"
        if not rulebook.is_file():
            print(f"[LỖI] Không tìm thấy {rulebook}", file=sys.stderr)
            return 1
        print(rulebook.read_text(encoding="utf-8"))
        return 0

    # Studio-Scoped Self-Service: Delete duplicate / obsolete episode within own bookSlug
    if args.delete_episode.strip():
        target_ep = args.delete_episode.strip()
        search_root: Optional[Path] = None
        resolved_book_slug = args.book_slug.strip()
        if args.bundle:
            search_root = Path(args.bundle).expanduser().resolve()
            if not resolved_book_slug and search_root.is_dir():
                mf = search_root / "manifest.json"
                if mf.is_file():
                    try:
                        mdata = json.loads(mf.read_text(encoding="utf-8"))
                        resolved_book_slug = str(
                            mdata.get("bookSlug") or (mdata.get("book") or {}).get("slug") or ""
                        ).strip()
                    except Exception:
                        pass
        if not resolved_book_slug:
            print(
                "[LỖI] Thiếu --book-slug khi dùng --delete-episode. Ví dụ: ./guibai --book-slug \"ten-bo-sach\" --delete-episode \"M004\"",
                file=sys.stderr,
            )
            return 1

        studio_token = discover_studio_token(search_root, resolved_book_slug, args.studio_token)
        if args.dry_run:
            print(
                json.dumps(
                    {
                        "dryRun": True,
                        "action": "delete_episode",
                        "bookSlug": resolved_book_slug,
                        "deleteEpisode": target_ep,
                        "hasStudioToken": bool(studio_token),
                    },
                    ensure_ascii=False,
                    indent=2,
                )
            )
            return 0

        client = SubmitOnlyClient(args.backend_url, args.submit_key, studio_token=studio_token)
        status, resp = client.request_json(
            "DELETE",
            "/api/submissions/episodes",
            {
                "bookSlug": resolved_book_slug,
                "episodeCode": target_ep,
                "episodeId": target_ep,
                "source": args.source,
                "skipCloudSync": bool(args.no_cloud_push),
            },
        )
        print(json.dumps(resp, ensure_ascii=False, indent=2))
        return 0 if status < 400 and resp.get("ok") else 1

    # Studio-Scoped Self-Service: Update book-level Folio 3:4 cover (CD_005 Hard-Gate)
    if args.update_book_cover.strip():
        cover_path = Path(args.update_book_cover).expanduser().resolve()
        if not cover_path.is_file():
            print(f"[LỖI] Không tìm thấy tệp ảnh bìa bộ sách: {cover_path}", file=sys.stderr)
            return 1
        resolved_book_slug = args.book_slug.strip()
        if not resolved_book_slug:
            print(
                "[LỖI] Thiếu --book-slug khi dùng --update-book-cover. Ví dụ: ./guibai --book-slug \"ten-bo-sach\" --update-book-cover \"cover_bo_sach_3x4.jpg\"",
                file=sys.stderr,
            )
            return 1
        folio_errs = enforce_folio_hard_gate([("bookCover", cover_path)])
        if folio_errs:
            print("[CHẶN CỨNG CD_005 — VI PHẠM CHUẨN BÌA SÁCH QUỐC TẾ FOLIO–ĐỒI MƠ]:", file=sys.stderr)
            for fe in folio_errs:
                print(f"  - {fe}", file=sys.stderr)
            return 1
        studio_token = discover_studio_token(cover_path.parent, resolved_book_slug, args.studio_token)
        if args.dry_run:
            print(
                json.dumps(
                    {
                        "dryRun": True,
                        "action": "update_book_cover",
                        "bookSlug": resolved_book_slug,
                        "coverFile": str(cover_path),
                        "folioGate": "PASS",
                        "hasStudioToken": bool(studio_token),
                    },
                    ensure_ascii=False,
                    indent=2,
                )
            )
            return 0
        client = SubmitOnlyClient(args.backend_url, args.submit_key, studio_token=studio_token)
        up_res = client.upload_media(
            cover_path,
            kind="image",
            book_slug=resolved_book_slug,
            episode_code="00",
            role="book_cover",
        )
        uploaded_paths = [up_res["repoRelativePath"]] if up_res.get("repoRelativePath") else []
        status, resp = client.request_json(
            "POST",
            "/api/submissions",
            {
                "action": "update_book_cover",
                "bookSlug": resolved_book_slug,
                "coverUrl": up_res["publicUrl"],
                "uploadedRepoPaths": uploaded_paths,
                "source": args.source,
                "skipCloudSync": bool(args.no_cloud_push),
            },
        )
        print(json.dumps(resp, ensure_ascii=False, indent=2))
        return 0 if status < 400 and resp.get("ok") else 1

    if not args.bundle:
        print("[LỖI] Thiếu --bundle (hoặc --delete-episode). Chạy `./guibai --help` hoặc `./guibai rules` để xem hướng dẫn.", file=sys.stderr)
        return 1

    bundle_dir = Path(args.bundle).expanduser().resolve()
    if not bundle_dir.is_dir():
        print(f"[LỖI] Không tìm thấy thư mục gói thành phẩm: {bundle_dir}", file=sys.stderr)
        return 1

    bundle = discover_bundle(
        bundle_dir,
        override_book_slug=args.book_slug,
        override_ep_code=args.episode_code,
        override_title=args.title,
    )
    if not bundle["bookSlug"]:
        print(
            "[LỖI] Thiếu bookSlug. Hãy khai báo trong manifest.json hoặc truyền --book-slug.",
            file=sys.stderr,
        )
        return 1

    replaces_episode_code = (
        args.replace_episode_code.strip() or str(bundle.get("replacesEpisodeCode") or "").strip()
    )
    replace_audio_tracks = bool(args.replace_audio) or (
        bundle.get("replaceAudioTracks") is True
    )

    local_warnings: List[str] = []
    folio_check_items: List[Tuple[str, Path]] = []
    if bundle["bookCoverFile"]:
        folio_check_items.append(("bookCoverFile", bundle["bookCoverFile"]))
    if bundle["coverFile"]:
        w = check_image_portrait(bundle["coverFile"])
        if w:
            local_warnings.append(w)
        folio_check_items.append(("coverFile", bundle["coverFile"]))
    for ill in bundle["illustrations"]:
        w = check_image_portrait(ill["path"])
        if w:
            local_warnings.append(w)
        folio_check_items.append(("illustration", ill["path"]))

    folio_errors = enforce_folio_hard_gate(folio_check_items)
    if folio_errors:
        print("[CHẶN CỨNG CD_005 — VI PHẠM CHUẨN BÌA & MINH HỌA QUỐC TẾ FOLIO–ĐỒI MƠ]:", file=sys.stderr)
        for fe in folio_errors:
            print(f"  - {fe}", file=sys.stderr)
        return 1

    # Chốt chặn Kiểm duyệt Xuất bản 6 Trụ cột & Đối soát Bản duyệt .docx (CD_014 Pre-flight)
    resolved_approved_docx: Optional[Path] = (
        Path(args.approved_docx).expanduser().resolve()
        if args.approved_docx.strip()
        else discover_approved_docx(
            bundle_dir=bundle_dir,
            book_slug=bundle["bookSlug"],
            episode_code=bundle["episodeCode"],
        )
    )
    publisher_gate_report = run_publisher_gate_audit(
        target_path=None,
        bundle_dir=bundle_dir,
        approved_docx=resolved_approved_docx,
    )
    if publisher_gate_report["verdict"] == "RED_BLOCK":
        print(
            "[CHẶN CỨNG CD_014 — VI PHẠM CỜ ĐỎ CỔNG KIỂM DUYỆT XUẤT BẢN 6 TRỤ CỘT]:",
            file=sys.stderr,
        )
        for rf in publisher_gate_report.get("redFlags", []):
            loc = f"Dòng {rf['line']}" if rf.get("line") else "Metadata"
            print(
                f"  - [{rf['pillar']} · {loc}] Khớp '{rf['matched']}': {rf['reason']}",
                file=sys.stderr,
            )
        return 2
    if publisher_gate_report["verdict"] == "YELLOW_REVIEW":
        local_warnings.append(
            f"[CỜ VÀNG CD_014 ({publisher_gate_report['yellowCount']} điểm lưu ý)] Tập sẽ tự động rẽ vào Hàng đợi /admin để Chủ thư viện duyệt ngữ cảnh."
        )

    allowed_cd015_voices = {
        "female_my_duyen",
        "male_thien_tam_duc",
        "en_british_george",
        "en_british_emma",
        "en_american_bella",
    }
    for trk in bundle.get("audioTracks", []):
        raw_vk = str(trk.get("voiceKey") or "").strip()
        norm_vk = raw_vk.lower().replace("-", "_")
        if norm_vk not in allowed_cd015_voices:
            print(
                f"[CHẶN CỨNG CD_015 — VI PHẠM QUY CHUẨN GIỌNG ĐỌC]: Mã giọng '{raw_vk}' đã ngừng sử dụng. Tiếng Việt chỉ chấp nhận 'female_my_duyen' (Mỹ Duyên) và 'male_thien_tam_duc' (Thiền Tâm Đức).",
                file=sys.stderr,
            )
            return 2

    studio_token = discover_studio_token(bundle_dir, bundle["bookSlug"], args.studio_token)
    client = SubmitOnlyClient(args.backend_url, args.submit_key, studio_token=studio_token)

    if args.dry_run:
        print(
            json.dumps(
                {
                    "dryRun": True,
                    "submitOnly": True,
                    "bookSlug": bundle["bookSlug"],
                    "episodeCode": bundle["episodeCode"],
                    "replacesEpisodeCode": replaces_episode_code or None,
                    "replaceAudioTracks": replace_audio_tracks,
                    "title": bundle["title"],
                    "titleEn": bundle.get("titleEn") or None,
                    "isBilingual": bool(bundle.get("isBilingual")),
                    "hasStoryEn": bool(bundle.get("contentMarkdownEn")),
                    "bilingualBlocksCount": (
                        len(bundle["bilingualPayload"].get("blocks", []))
                        if isinstance(bundle.get("bilingualPayload"), dict)
                        else 0
                    ),
                    "audioTracksCount": len(bundle["audioTracks"]),
                    "illustrationsCount": len(bundle["illustrations"]),
                    "publisherGate": publisher_gate_report,
                    "localWarnings": local_warnings,
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    uploaded_repo_paths: List[str] = []
    illustration_url_map: Dict[str, str] = {}

    book_meta = dict(bundle["bookMeta"])
    if bundle["bookCoverFile"]:
        res = client.upload_media(
            bundle["bookCoverFile"],
            kind="image",
            book_slug=bundle["bookSlug"],
            episode_code=bundle["episodeCode"],
            role="book_cover",
        )
        book_meta["coverUrl"] = res["publicUrl"]
        if res.get("repoRelativePath"):
            uploaded_repo_paths.append(res["repoRelativePath"])

    ep_cover_url = ""
    if bundle["coverFile"]:
        res = client.upload_media(
            bundle["coverFile"],
            kind="image",
            book_slug=bundle["bookSlug"],
            episode_code=bundle["episodeCode"],
            role="episode_cover",
        )
        ep_cover_url = res["publicUrl"]
        illustration_url_map[bundle["coverFile"].name] = ep_cover_url
        if res.get("repoRelativePath"):
            uploaded_repo_paths.append(res["repoRelativePath"])

    uploaded_ills: List[Dict[str, Any]] = []
    for ill in bundle["illustrations"]:
        res = client.upload_media(
            ill["path"],
            kind="image",
            book_slug=bundle["bookSlug"],
            episode_code=bundle["episodeCode"],
            role="illustration",
        )
        pub_url = res["publicUrl"]
        illustration_url_map[ill["path"].name] = pub_url
        illustration_url_map[f"minh_hoa/{ill['path'].name}"] = pub_url
        illustration_url_map[f"illustrations/{ill['path'].name}"] = pub_url
        if res.get("repoRelativePath"):
            uploaded_repo_paths.append(res["repoRelativePath"])
        uploaded_ills.append(
            {
                "imageUrl": pub_url,
                "altText": ill["altText"],
                "anchorText": ill["anchorText"],
            }
        )

    uploaded_tracks: List[Dict[str, Any]] = []
    for trk in bundle["audioTracks"]:
        res = client.upload_media(
            trk["path"],
            kind="audio",
            book_slug=bundle["bookSlug"],
            episode_code=bundle["episodeCode"],
        )
        if res.get("repoRelativePath"):
            uploaded_repo_paths.append(res["repoRelativePath"])
        uploaded_tracks.append(
            {
                "voiceKey": trk["voiceKey"],
                "voiceDisplayName": trk["voiceDisplayName"],
                "narratorName": trk["narratorName"],
                "audioUrl": res["publicUrl"],
                "durationSeconds": trk["durationSeconds"],
                "fileSizeBytes": res.get("fileSizeBytes", trk["path"].stat().st_size),
                "mimeType": res.get("mimeType", "audio/mpeg"),
                "isDefault": trk["isDefault"],
            }
        )

    raw_meta_blobs: List[str] = []
    for meta_rel in ("manifest.json", "scenes.json", "minh_hoa/scenes.json"):
        mp = bundle_dir / meta_rel
        if mp.is_file():
            raw_meta_blobs.append(mp.read_text(encoding="utf-8", errors="replace"))

    payload: Dict[str, Any] = {
        "bookSlug": bundle["bookSlug"],
        "bookMeta": book_meta,
        "episodeCode": bundle["episodeCode"],
        "title": bundle["title"],
        "contentMarkdown": bundle["contentMarkdown"],
        "audioTracks": uploaded_tracks,
        "illustrations": uploaded_ills,
        "illustrationUrlMap": illustration_url_map,
        "source": args.source,
        "skipCloudSync": bool(args.no_cloud_push),
        "uploadedRepoPaths": uploaded_repo_paths,
        "studioMetadataRaw": "\n".join(raw_meta_blobs),
        "approvalCheck": publisher_gate_report.get("approvalCheck"),
    }
    if replaces_episode_code:
        payload["replacesEpisodeCode"] = replaces_episode_code
    if replace_audio_tracks:
        payload["replaceAudioTracks"] = True
    if "isTextOnly" in bundle["manifest"]:
        payload["isTextOnly"] = bool(bundle["manifest"]["isTextOnly"])
    if bundle["partTitle"]:
        payload["partTitle"] = bundle["partTitle"]
    if bundle["summary"]:
        payload["summary"] = bundle["summary"]
    if bundle["categoryTag"]:
        payload["categoryTag"] = bundle["categoryTag"]
    if ep_cover_url:
        payload["coverUrl"] = ep_cover_url
    if bundle["sortOrder"] is not None:
        payload["sortOrder"] = bundle["sortOrder"]
    if bundle["knowledgeMeta"] is not None:
        payload["knowledgeMeta"] = bundle["knowledgeMeta"]
    if bundle.get("titleEn"):
        payload["titleEn"] = bundle["titleEn"]
    if bundle.get("isBilingual"):
        payload["isBilingual"] = True
    if bundle.get("contentMarkdownEn"):
        payload["contentMarkdownEn"] = bundle["contentMarkdownEn"]
    if bundle.get("bilingualPayload") is not None:
        payload["bilingualPayload"] = bundle["bilingualPayload"]

    status, resp = client.request_json("POST", "/api/submissions", payload)
    if resp.get("issuedStudioToken") and args.source != "inbox":
        token_file = bundle_dir.parent / f".doimo-studio-{bundle['bookSlug']}.token"
        try:
            token_file.write_text(str(resp["issuedStudioToken"]), encoding="utf-8")
            os.chmod(token_file, 0o600)
            resp["savedStudioTokenFile"] = str(token_file)
        except Exception:
            pass
    if local_warnings:
        resp.setdefault("localWarnings", local_warnings)
    print(json.dumps(resp, ensure_ascii=False, indent=2))
    return 0 if status < 400 and resp.get("ok") else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        err_msg = str(exc)
        print(json.dumps({"ok": False, "error": err_msg}, ensure_ascii=False))
        print(f"[LỖI] {err_msg}", file=sys.stderr)
        sys.exit(1)
