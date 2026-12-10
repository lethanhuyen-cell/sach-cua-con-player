#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CÔNG CỤ ĐẤU NỐI & TỰ XUẤT BẢN THÀNH PHẨM SÁCH NÓI LÊN THƯ VIỆN ĐỒI MƠ
- Hỗ trợ cả gói có manifest.json lẫn thư mục thành phẩm tự động (MD + ảnh + MP3/M4A/WAV)
- Tự đo thời lượng âm thanh (afinfo), kiểm tra tỷ lệ ảnh 3:4 (sips)
- Tự động đẩy qua HTTP API (Cloud / localhost:4000) hoặc qua Local Bridge (tsx) khi server chưa bật
- Hỗ trợ R2 Presigned PUT (nếu Cloud cấu hình R2) hoặc public_repo (Vercel Git CDN)
"""

import argparse
import json
import mimetypes
import os
import re
import subprocess
import sys
import unicodedata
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

AUDIO_EXTS = {".mp3", ".m4a", ".aac", ".wav"}
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

MIME_MAP = {
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".aac": "audio/aac",
    ".wav": "audio/wav",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


def load_env_file(env_path: Path) -> Dict[str, str]:
    values: Dict[string, str] = {}
    if not env_path.exists():
        return values
    try:
        for line in env_path.read_text(encoding="utf-8").splitlines():
            s = line.strip()
            if not s or s.startswith("#") or "=" not in s:
                continue
            k, v = s.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k:
                values[k] = v
    except Exception:
        pass
    return values


def find_node_bin() -> Optional[str]:
    candidates = [
        os.environ.get("DOI_MO_NODE_BIN", ""),
        "/Users/mac/Library/Caches/ms-playwright-go/1.57.0/node",
        "/opt/homebrew/bin/node",
        "/usr/local/bin/node",
    ]
    for c in candidates:
        if c and os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    from shutil import which

    return which("node")


def slugify_vi(text: str) -> str:
    s = unicodedata.normalize("NFD", text or "")
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = s.replace("đ", "d").replace("Đ", "D")
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s.lower()).strip("-")
    return s


def infer_voice_from_filename(file_name: str) -> Tuple[str, str, str]:
    stem = Path(file_name).stem
    norm = slugify_vi(stem).replace("-", "_")
    known = [
        ("en_british_george", "en_british_george", "English · British Classic (George)", "George (British English)"),
        ("british_george", "en_british_george", "English · British Classic (George)", "George (British English)"),
        ("en_british_emma", "en_british_emma", "English · British Storyteller (Emma)", "Emma (British English)"),
        ("british_emma", "en_british_emma", "English · British Storyteller (Emma)", "Emma (British English)"),
        ("en_american_bella", "en_american_bella", "English · American Warm (Bella)", "Bella (American English)"),
        ("american_bella", "en_american_bella", "English · American Warm (Bella)", "Bella (American English)"),
        ("my_duyen", "female_my_duyen", "Nữ · Mỹ Duyên", "Mỹ Duyên"),
        ("quynh_anh", "female_quynh_anh", "Nữ · Quỳnh Anh", "Quỳnh Anh"),
        ("thien_tam_duc", "male_thien_tam_duc", "Nam · Thiền Tâm Đức", "Thiền Tâm Đức"),
        ("tam_duc", "male_thien_tam_duc", "Nam · Thiền Tâm Đức", "Thiền Tâm Đức"),
        ("thien_minh", "thien-minh", "Thiện Minh", "Thiện Minh"),
    ]
    for token, vkey, dname, nname in known:
        if token in norm:
            return vkey, dname, nname

    clean = re.sub(r"^\d+_", "", norm)
    clean = re.sub(r"_48khz$", "", clean)
    clean = clean.strip("_") or "default_voice"
    pretty = " ".join(w.capitalize() for w in clean.split("_"))
    return clean, pretty, pretty


def measure_audio_duration(file_path: Path) -> int:
    # macOS afinfo (fast, accurate for mp3/m4a/wav)
    try:
        out = subprocess.check_output(
            ["/usr/bin/afinfo", str(file_path)],
            stderr=subprocess.DEVNULL,
            text=True,
            timeout=10,
        )
        m = re.search(r"estimated duration:\s*([0-9.]+)\s*sec", out, re.IGNORECASE)
        if m:
            return max(0, int(round(float(m.group(1)))))
    except Exception:
        pass

    # Fallback WAV header reader
    if file_path.suffix.lower() == ".wav":
        try:
            import wave

            with wave.open(str(file_path), "rb") as w:
                frames = w.getnframes()
                rate = w.getframerate()
                if rate > 0:
                    return max(0, int(round(frames / float(rate))))
        except Exception:
            pass
    return 0


def check_image_portrait(file_path: Path) -> Optional[str]:
    try:
        out = subprocess.check_output(
            ["/usr/bin/sips", "-g", "pixelWidth", "-g", "pixelHeight", str(file_path)],
            stderr=subprocess.DEVNULL,
            text=True,
            timeout=5,
        )
        w_m = re.search(r"pixelWidth:\s*(\d+)", out)
        h_m = re.search(r"pixelHeight:\s*(\d+)", out)
        if w_m and h_m:
            w = int(w_m.group(1))
            h = int(h_m.group(1))
            if w > 0 and h > 0:
                ratio = w / float(h)
                # Standard 3:4 = 0.75; warn if landscape (> 1.05) or extreme deviation
                if ratio > 1.02:
                    return f"Ảnh {file_path.name} đang là khổ ngang ({w}x{h}), khuyến nghị khổ dọc 3:4."
    except Exception:
        pass
    return None


class BackendClient:
    def __init__(self, base_url: Optional[str], ingest_key: str, admin_password: str = ""):
        self.base_url = base_url.rstrip("/") if base_url else None
        self.ingest_key = ingest_key
        self.admin_password = admin_password
        self.admin_token: str = ""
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

    def _ensure_admin_token(self) -> str:
        if self.admin_token:
            return self.admin_token
        if not self.admin_password:
            return ""
        status, data = self._raw_request_json(
            "POST", "/api/admin/login", {"password": self.admin_password}
        )
        if status < 400 and data.get("token"):
            self.admin_token = str(data["token"])
            return self.admin_token
        raise RuntimeError(data.get("error") or "Đăng nhập quản trị thất bại.")

    def _auth_headers(self, extra: Optional[Dict[str, str]] = None) -> Dict[str, str]:
        headers = dict(extra or {})
        if self.admin_token:
            headers["Authorization"] = f"Bearer {self.admin_token}"
        elif self.ingest_key:
            headers["x-ingest-key"] = self.ingest_key
        return headers

    def _call_bridge(
        self,
        method: str,
        route_path: str,
        payload: Optional[Dict[str, Any]] = None,
        upload_args: Optional[Dict[str, str]] = None,
        bearer: str = "",
    ) -> Tuple[int, Dict[str, Any]]:
        node_bin = find_node_bin()
        if not node_bin:
            raise RuntimeError(
                "Không tìm thấy Node.js và Backend localhost:4000 cũng chưa chạy. Hãy khởi chạy backend hoặc đặt DOI_MO_NODE_BIN."
            )
        cmd = [
            node_bin,
            str(DEFAULT_TSX_CLI),
            str(DEFAULT_BRIDGE_TS),
            "--method",
            method,
            "--path",
            route_path,
        ]
        if bearer:
            cmd.extend(["--bearer", bearer])
        if upload_args:
            for k, v in upload_args.items():
                if v:
                    cmd.extend([f"--{k}", v])

        stdin_data = json.dumps(payload or {}, ensure_ascii=False) if not upload_args else ""
        env = os.environ.copy()
        env["DOI_MO_NO_LISTEN"] = "1"
        if self.ingest_key:
            env["INGEST_API_KEY"] = self.ingest_key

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
            raise RuntimeError(f"Local Bridge lỗi ({proc.returncode}): {proc.stderr.strip()}")
        wrapper = json.loads(raw_out)
        status = int(wrapper.get("status", 500))
        body_text = wrapper.get("body", "{}")
        try:
            data = json.loads(body_text) if body_text else {}
        except Exception:
            data = {"raw": body_text}
        return status, data

    def _raw_request_json(
        self, method: str, route_path: str, payload: Optional[Dict[str, Any]] = None
    ) -> Tuple[int, Dict[str, Any]]:
        if self.use_bridge:
            return self._call_bridge(
                method, route_path, payload=payload, bearer=self.admin_token
            )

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

    def request_json(
        self, method: str, route_path: str, payload: Optional[Dict[str, Any]] = None
    ) -> Tuple[int, Dict[str, Any]]:
        if route_path.startswith("/api/admin/") and route_path != "/api/admin/login":
            self._ensure_admin_token()
        return self._raw_request_json(method, route_path, payload)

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
        mime_type = MIME_MAP.get(ext) or mimetypes.guess_type(str(file_path))[0] or (
            "audio/mpeg" if kind == "audio" else "image/jpeg"
        )
        file_size = file_path.stat().st_size

        # Step 1: Negotiate R2 vs Local
        status, init_data = self.request_json(
            "POST",
            "/api/admin/upload",
            {
                "kind": kind,
                "mimeType": mime_type,
                "fileSizeBytes": file_size,
                "fileName": file_path.name,
                "bookSlug": book_slug,
            },
        )
        if status >= 400:
            raise RuntimeError(init_data.get("error") or f"Từ chối tải tệp {file_path.name}")

        # Step 2A: Direct R2 Presigned PUT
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

        # Step 2B: Local FormData / Bridge -> public_repo
        if self.use_bridge:
            self._ensure_admin_token()
            up_status, up_data = self._call_bridge(
                "POST",
                "/api/admin/upload",
                upload_args={
                    "upload-file": str(file_path),
                    "mime": mime_type,
                    "kind": kind,
                    "book-slug": book_slug,
                    "episode-code": episode_code,
                    "target": "public_repo",
                    "role": role,
                },
                bearer=self.admin_token,
            )
            if up_status >= 400:
                raise RuntimeError(up_data.get("error") or f"Upload thất bại: {file_path.name}")
            return up_data

        boundary = f"----DoiMoBoundary{uuid.uuid4().hex}"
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
        add_field("target", "public_repo")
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
            f"{self.base_url}/api/admin/upload",
            data=body_bytes,
            headers=self._auth_headers(
                {"Content-Type": f"multipart/form-data; boundary={boundary}"}
            ),
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=300) as resp:
                up_data = json.loads(resp.read().decode("utf-8"))
                return up_data
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"Upload HTTP {err.code}: {txt}")


def discover_bundle(
    bundle_dir: Path,
    override_book_slug: str = "",
    override_ep_code: str = "",
    override_title: str = "",
) -> Dict[str, Any]:
    manifest_path = bundle_dir / "manifest.json"
    manifest: Dict[str, Any] = {}
    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    # Locate Markdown story file
    md_candidates = [
        manifest.get("storyFile"),
        "story.md",
        "01_Ban_Thao_Van_Hoc_Chuan.md",
        "content.md",
    ]
    md_path: Optional[Path] = None
    for cand in md_candidates:
        if cand and (bundle_dir / cand).is_file():
            md_path = bundle_dir / cand
            break
    if not md_path:
        for f in sorted(bundle_dir.glob("*.md")):
            if f.name.lower() not in ("readme.md", "changelog.md", "story_en.md"):
                md_path = f
                break

    content_md = ""
    if md_path and md_path.is_file():
        content_md = unicodedata.normalize("NFC", md_path.read_text(encoding="utf-8"))

    # Locate optional Bilingual English Markdown & 1:1 Alignment JSON (PRD Song Ngữ v1.0)
    en_md_rel = str(manifest.get("storyEnFile") or "story_en.md").strip()
    en_md_path = bundle_dir / en_md_rel if en_md_rel else None
    content_md_en = ""
    if en_md_path and en_md_path.is_file():
        content_md_en = unicodedata.normalize("NFC", en_md_path.read_text(encoding="utf-8"))

    bilingual_rel = str(manifest.get("storyBilingualFile") or "story_bilingual.json").strip()
    bilingual_path = bundle_dir / bilingual_rel if bilingual_rel else None
    bilingual_payload: Optional[Dict[str, Any]] = None
    if bilingual_path and bilingual_path.is_file():
        raw_bi = unicodedata.normalize("NFC", bilingual_path.read_text(encoding="utf-8"))
        bilingual_payload = json.loads(raw_bi)

    title_en = unicodedata.normalize(
        "NFC",
        str(
            manifest.get("titleEn")
            or (bilingual_payload.get("title_en") if isinstance(bilingual_payload, dict) else "")
            or ""
        ).strip(),
    )
    if not title_en and content_md_en:
        for line in content_md_en.splitlines()[:10]:
            s = line.strip()
            if s.startswith("#"):
                cand_en = s.lstrip("#").strip()
                if cand_en and len(cand_en) <= 180:
                    title_en = cand_en
                    break

    is_bilingual = bool(
        manifest.get("isBilingual")
        if "isBilingual" in manifest
        else (bool(content_md_en) or bilingual_payload is not None)
    )

    # Infer episodeCode & title from folder or markdown H1 if not in manifest
    folder_name = bundle_dir.name
    code_match = re.search(r"(?:tap|ep|dem|chuong|so)[_-]?([a-z0-9]+)", folder_name, re.IGNORECASE)
    inferred_code = code_match.group(1) if code_match else "01"
    if inferred_code.isdigit() and len(inferred_code) == 1:
        inferred_code = inferred_code.zfill(2)

    inferred_title = ""
    for line in content_md.splitlines()[:10]:
        s = line.strip()
        if s.startswith("#"):
            cand_title = s.lstrip("#").strip()
            if cand_title and len(cand_title) <= 140:
                inferred_title = cand_title
                break
    if not inferred_title:
        inferred_title = re.sub(r"[_-]+", " ", folder_name).strip()

    book_slug = override_book_slug or manifest.get("bookSlug") or manifest.get("book", {}).get("slug") or ""
    episode_code = str(override_ep_code or manifest.get("episodeCode") or inferred_code).strip()
    title = unicodedata.normalize(
        "NFC", str(override_title or manifest.get("title") or inferred_title).strip()
    )

    # Locate cover
    cover_file: Optional[Path] = None
    if manifest.get("coverFile") and (bundle_dir / manifest["coverFile"]).is_file():
        cover_file = bundle_dir / manifest["coverFile"]
    else:
        for ext in (".jpg", ".jpeg", ".png", ".webp"):
            p = bundle_dir / f"cover{ext}"
            if p.is_file():
                cover_file = p
                break

    book_cover_file: Optional[Path] = None
    if manifest.get("bookCoverFile") and (bundle_dir / manifest["bookCoverFile"]).is_file():
        book_cover_file = bundle_dir / manifest["bookCoverFile"]

    # Locate illustrations & optional scenes.json anchors
    scenes_meta: Dict[str, str] = {}
    for scenes_cand in ("scenes.json", "minh_hoa/scenes.json", "illustrations/scenes.json"):
        sp = bundle_dir / scenes_cand
        if sp.is_file():
            try:
                s_data = json.loads(sp.read_text(encoding="utf-8"))
                items = s_data if isinstance(s_data, list) else s_data.get("scenes", [])
                for item in items:
                    if isinstance(item, dict):
                        fn = str(item.get("file") or item.get("filename") or item.get("image") or "")
                        anchor = str(item.get("anchor") or item.get("anchorText") or item.get("text") or "")
                        if fn and anchor:
                            scenes_meta[Path(fn).name] = anchor
            except Exception:
                pass
            break

    ill_entries: List[Dict[str, Any]] = []
    if isinstance(manifest.get("illustrations"), list) and manifest["illustrations"]:
        for item in manifest["illustrations"]:
            if isinstance(item, str):
                p = bundle_dir / item
                if p.is_file():
                    ill_entries.append({"path": p, "altText": title, "anchorText": scenes_meta.get(p.name, "")})
            elif isinstance(item, dict):
                rel = str(item.get("file") or item.get("path") or "")
                p = bundle_dir / rel
                if rel and p.is_file():
                    ill_entries.append(
                        {
                            "path": p,
                            "altText": str(item.get("altText") or title),
                            "anchorText": str(item.get("anchorText") or scenes_meta.get(p.name, "")),
                        }
                    )
    else:
        for sub in ("illustrations", "minh_hoa"):
            d = bundle_dir / sub
            if d.is_dir():
                for f in sorted(d.iterdir()):
                    if f.is_file() and f.suffix.lower() in IMAGE_EXTS:
                        if f.name.lower().startswith("cover.") and not cover_file:
                            cover_file = f
                            continue
                        ill_entries.append(
                            {
                                "path": f,
                                "altText": title,
                                "anchorText": scenes_meta.get(f.name, ""),
                            }
                        )

    # Locate audio files
    audio_entries: List[Dict[str, Any]] = []
    if isinstance(manifest.get("audioTracks"), list) and manifest["audioTracks"]:
        for idx, item in enumerate(manifest["audioTracks"]):
            if not isinstance(item, dict):
                continue
            rel = str(item.get("file") or item.get("path") or "")
            p = bundle_dir / rel
            if not rel or not p.is_file():
                continue
            vkey, vdname, vnar = infer_voice_from_filename(p.name)
            audio_entries.append(
                {
                    "path": p,
                    "voiceKey": item.get("voiceKey") or vkey,
                    "voiceDisplayName": item.get("voiceDisplayName") or vdname,
                    "narratorName": item.get("narratorName") or vnar,
                    "durationSeconds": item.get("durationSeconds") or measure_audio_duration(p),
                    "isDefault": item.get("isDefault", idx == 0),
                }
            )
    else:
        audio_files: List[Path] = []
        audio_dir = bundle_dir / "audio"
        if audio_dir.is_dir():
            audio_files.extend(
                sorted(f for f in audio_dir.iterdir() if f.is_file() and f.suffix.lower() in AUDIO_EXTS)
            )
        for f in sorted(bundle_dir.iterdir()):
            if f.is_file() and f.suffix.lower() in AUDIO_EXTS:
                audio_files.append(f)

        for idx, af in enumerate(audio_files):
            vkey, vdname, vnar = infer_voice_from_filename(af.name)
            audio_entries.append(
                {
                    "path": af,
                    "voiceKey": vkey,
                    "voiceDisplayName": vdname,
                    "narratorName": vnar,
                    "durationSeconds": measure_audio_duration(af),
                    "isDefault": idx == 0,
                }
            )

    return {
        "manifest": manifest,
        "bookSlug": book_slug,
        "bookMeta": manifest.get("book") or manifest.get("bookMeta") or {},
        "partTitle": manifest.get("partTitle") or "",
        "episodeCode": episode_code,
        "replacesEpisodeCode": str(manifest.get("replacesEpisodeCode") or "").strip(),
        "replaceAudioTracks": manifest.get("replaceAudioTracks"),
        "title": title,
        "titleEn": title_en,
        "isBilingual": is_bilingual,
        "summary": manifest.get("summary") or "",
        "categoryTag": manifest.get("categoryTag") or "",
        "isTextOnly": manifest.get("isTextOnly", len(audio_entries) == 0),
        "sortOrder": manifest.get("sortOrder"),
        "knowledgeMeta": manifest.get("knowledgeMeta"),
        "contentMarkdown": content_md,
        "contentMarkdownEn": content_md_en,
        "bilingualPayload": bilingual_payload,
        "coverFile": cover_file,
        "bookCoverFile": book_cover_file,
        "illustrations": ill_entries,
        "audioTracks": audio_entries,
    }


def main() -> int:
    env_file = load_env_file(BACKEND_DIR / ".env")
    default_url = os.environ.get("DOI_MO_BACKEND_URL") or env_file.get("DOI_MO_BACKEND_URL") or "http://localhost:4000"
    ingest_key = os.environ.get("INGEST_API_KEY") or env_file.get("INGEST_API_KEY") or ""
    admin_password = os.environ.get("ADMIN_PASSWORD") or env_file.get("ADMIN_PASSWORD") or "goc-cay-soi-2026"

    parser = argparse.ArgumentParser(
        description="Công cụ xuất bản thành phẩm sách nói từ xưởng ngoài về Thư viện Đồi Mơ"
    )
    parser.add_argument("--bundle", help="Đường dẫn tới thư mục gói thành phẩm")
    parser.add_argument("--book-slug", default="", help="Ghi đè mã slug bộ sách")
    parser.add_argument("--episode-code", default="", help="Ghi đè mã số tập (vd: 16, VM-02)")
    parser.add_argument("--title", default="", help="Ghi đè tiêu đề tập")
    parser.add_argument(
        "--status",
        choices=["auto", "published", "draft"],
        default="auto",
        help="Trạng thái mong muốn (mặc định auto theo cấu hình Thư viện)",
    )
    parser.add_argument(
        "--source",
        choices=["cli", "inbox", "api"],
        default="cli",
        help="Nguồn đẩy dữ liệu",
    )
    parser.add_argument("--backend-url", default=default_url, help="URL Backend API")
    parser.add_argument("--ingest-key", default=ingest_key, help="Khóa INGEST_API_KEY")
    parser.add_argument("--no-cloud-push", action="store_true", help="Không tự push Git lên Vercel sau khi nạp")
    parser.add_argument("--dry-run", action="store_true", help="Chỉ kiểm tra gói thành phẩm, không ghi DB")
    parser.add_argument(
        "--set-mode",
        choices=["auto_publish", "review_draft"],
        help="Chuyển chế độ xuất bản toàn thư viện (auto_publish=Demo | review_draft=Công khai)",
    )
    parser.add_argument(
        "--sync-cloud",
        action="store_true",
        help="Đẩy các thay đổi đã xuất bản lên Cloud (Vercel)",
    )
    parser.add_argument("--grant-studio", default="", help="Cấp mã dự án riêng cho bookSlug")
    parser.add_argument("--revoke-studio", default="", help="Thu hồi mã dự án riêng của bookSlug")
    parser.add_argument("--studio-name", default="", help="Tên gợi nhớ dự án khi cấp mã")
    args = parser.parse_args()

    client = BackendClient(args.backend_url, args.ingest_key, admin_password=admin_password)

    if args.grant_studio:
        status, data = client.request_json(
            "POST",
            "/api/admin/studio-tokens",
            {"action": "issue", "bookSlug": args.grant_studio, "studioName": args.studio_name},
        )
        print(json.dumps(data, ensure_ascii=False, indent=2))
        return 0 if status < 400 else 1

    if args.revoke_studio:
        status, data = client.request_json(
            "POST",
            "/api/admin/studio-tokens",
            {"action": "revoke", "bookSlug": args.revoke_studio},
        )
        print(json.dumps(data, ensure_ascii=False, indent=2))
        return 0 if status < 400 else 1

    if args.set_mode:
        status, data = client.request_json(
            "POST",
            "/api/admin/ingest-settings",
            {"ingestPublishMode": args.set_mode},
        )
        print(json.dumps(data, ensure_ascii=False, indent=2))
        return 0 if status < 400 else 1

    if args.sync_cloud and not args.bundle:
        status, data = client.request_json("POST", "/api/admin/cloud-sync", {})
        print(json.dumps(data, ensure_ascii=False, indent=2))
        return 0 if status < 400 else 1

    if not args.bundle:
        parser.print_help()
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
            "[LỖI] Không xác định được bookSlug. Hãy bổ sung vào manifest.json hoặc truyền --book-slug.",
            file=sys.stderr,
        )
        return 1

    local_warnings: List[str] = []
    from folio_cover_gate import analyze_folio_image, evaluate_folio_metrics

    folio_targets: List[Tuple[str, Path]] = []
    if bundle["bookCoverFile"]:
        folio_targets.append(("bookCoverFile", bundle["bookCoverFile"]))
    if bundle["coverFile"]:
        w = check_image_portrait(bundle["coverFile"])
        if w:
            local_warnings.append(w)
        folio_targets.append(("coverFile", bundle["coverFile"]))
    for ill in bundle["illustrations"]:
        w = check_image_portrait(ill["path"])
        if w:
            local_warnings.append(w)
        folio_targets.append(("illustration", ill["path"]))

    folio_errs: List[str] = []
    for r_lbl, img_p in folio_targets:
        st_f = analyze_folio_image(img_p, is_print_master=False)
        for fe in evaluate_folio_metrics(st_f, allow_warm=False):
            folio_errs.append(f"[{r_lbl}: {img_p.name}] {fe}")
    if folio_errs:
        print("[CHẶN CỨNG CD_005 — VI PHẠM CHUẨN MỸ THUẬT QUỐC TẾ FOLIO–ĐỒI MƠ]:", file=sys.stderr)
        for fe in folio_errs:
            print(f"  - {fe}", file=sys.stderr)
        return 1

    if args.dry_run:
        preview = {
            "dryRun": True,
            "bridgeMode": client.use_bridge,
            "bookSlug": bundle["bookSlug"],
            "episodeCode": bundle["episodeCode"],
            "title": bundle["title"],
            "titleEn": bundle["titleEn"] or None,
            "isBilingual": bundle["isBilingual"],
            "markdownChars": len(bundle["contentMarkdown"]),
            "markdownEnChars": len(bundle["contentMarkdownEn"]),
            "bilingualBlocksCount": (
                len(bundle["bilingualPayload"].get("blocks", []))
                if isinstance(bundle["bilingualPayload"], dict)
                else 0
            ),
            "coverFile": str(bundle["coverFile"]) if bundle["coverFile"] else None,
            "illustrationsCount": len(bundle["illustrations"]),
            "audioTracks": [
                {
                    "file": t["path"].name,
                    "voiceKey": t["voiceKey"],
                    "durationSeconds": t["durationSeconds"],
                }
                for t in bundle["audioTracks"]
            ],
            "localWarnings": local_warnings,
        }
        print(json.dumps(preview, ensure_ascii=False, indent=2))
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

    payload: Dict[str, Any] = {
        "bookSlug": bundle["bookSlug"],
        "bookMeta": book_meta,
        "episodeCode": bundle["episodeCode"],
        "title": bundle["title"],
        "contentMarkdown": bundle["contentMarkdown"],
        "isTextOnly": bundle["isTextOnly"],
        "audioTracks": uploaded_tracks,
        "illustrations": uploaded_ills,
        "illustrationUrlMap": illustration_url_map,
        "source": args.source,
        "requestedStatus": args.status,
        "skipCloudSync": bool(args.no_cloud_push),
        "uploadedRepoPaths": uploaded_repo_paths,
    }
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
    if bundle["titleEn"]:
        payload["titleEn"] = bundle["titleEn"]
    if bundle["isBilingual"]:
        payload["isBilingual"] = True
    if bundle["contentMarkdownEn"]:
        payload["contentMarkdownEn"] = bundle["contentMarkdownEn"]
    if bundle["bilingualPayload"] is not None:
        payload["bilingualPayload"] = bundle["bilingualPayload"]

    status, resp = client.request_json("POST", "/api/admin/ingest", payload)
    if local_warnings:
        resp.setdefault("localWarnings", local_warnings)
    print(json.dumps(resp, ensure_ascii=False, indent=2))
    return 0 if status < 400 and resp.get("ok") else 1


if __name__ == "__main__":
    sys.exit(main())
