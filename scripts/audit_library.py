#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Công cụ Kiểm toán Sức khỏe, Dung lượng & Chống Quá tải — Thư viện Đồi Mơ (./xuatban audit).

Kiểm tra nhanh 5 chốt chặn:
1. Dung lượng từng phân khu thư mục (public/, data/, docs/, frontend/, backend/, _archive/, .git/).
2. Phát hiện tệp media mồ côi / trùng lặp không có tham chiếu trong public/audio và public/images.
3. Thống kê tỷ lệ lưu trữ Media cục bộ (public/) so với CDN đám mây (Cloudflare R2).
4. Kiểm tra số lượng bản sao lưu xoay vòng trong data/backups/ và tệp rác hệ thống (.DS_Store).
5. Rà soát toàn bộ liên kết Markdown nội bộ trong README.md, GEMINI.md, BANG_QUY_DINH_THU_VIEN.md và docs/**.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import urllib.parse
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent


def fmt_size(num_bytes: int) -> str:
    if num_bytes >= 1024 * 1024:
        return f"{num_bytes / (1024 * 1024):.2f} MB"
    if num_bytes >= 1024:
        return f"{num_bytes / 1024:.1f} KB"
    return f"{num_bytes} B"


def dir_size(path: Path) -> int:
    if path.is_symlink():
        return 0
    if path.is_file():
        return path.stat().st_size
    total = 0
    for dirpath, _, filenames in os.walk(path):
        for fn in filenames:
            fp = Path(dirpath) / fn
            if not fp.is_symlink():
                try:
                    total += fp.stat().st_size
                except OSError:
                    pass
    return total


def collect_referenced_public_paths() -> set[str]:
    ref_paths: set[str] = set()
    db_path = ROOT_DIR / "data/library_db.json"
    if db_path.is_file():
        raw = db_path.read_text(encoding="utf-8")
        for m in re.findall(r'/(?:audio|images)/[^\s"\')\]]+', raw):
            ref_paths.add(m.split("?")[0])

    for code_target in [
        ROOT_DIR / "frontend/src",
        ROOT_DIR / "backend/src",
        ROOT_DIR / "frontend/next.config.mjs",
    ]:
        if not code_target.exists():
            continue
        files = [code_target] if code_target.is_file() else list(code_target.rglob("*"))
        for f in files:
            if f.is_file() and f.suffix in {".ts", ".tsx", ".js", ".mjs", ".css", ".json"}:
                txt = f.read_text(encoding="utf-8", errors="ignore")
                for m in re.findall(r'/(?:audio|images|icons)/[^\s"\')\]`]+', txt):
                    ref_paths.add(m.split("?")[0])

    for hall_slug in [
        "thien-nhien-vu-tru",
        "dong-chay-nhan-loai",
        "the-gioi-hom-nay",
        "hieu-minh-truong-thanh",
        "doi-song-thuc-hanh",
        "tu-duy-triet-hoc",
        "van-chuong-nghe-thuat",
        "giai-tri-ky-thu",
        "moi-len-ke",
    ]:
        ref_paths.add(f"/images/halls/{hall_slug}-day.jpg")
        ref_paths.add(f"/images/halls/{hall_slug}-night.jpg")

    return ref_paths


def check_markdown_links() -> list[tuple[str, str]]:
    broken: list[tuple[str, str]] = []
    md_files = list(ROOT_DIR.glob("*.md")) + list((ROOT_DIR / "docs").rglob("*.md"))
    link_re = re.compile(r"\[[^\]]+\]\(([^)]+)\)")

    for md in sorted(md_files):
        txt = md.read_text(encoding="utf-8", errors="ignore")
        # Ignore fenced code blocks and inline code spans
        cleaned = re.sub(r"```.*?```", "", txt, flags=re.DOTALL)
        cleaned = re.sub(r"`[^`\n]+`", "", cleaned)
        for raw_target in link_re.findall(cleaned):
            target = raw_target.strip().split("#")[0].strip()
            if not target or target.startswith(("http://", "https://", "mailto:", "conversation://", "file://")):
                continue
            decoded = urllib.parse.unquote(target)
            resolved = (md.parent / decoded).resolve()
            if not resolved.exists():
                broken.append((str(md.relative_to(ROOT_DIR)), raw_target))
    return broken


def resolve_local_public_file(public_dir: Path, url_path: str) -> Path | None:
    if not url_path or not url_path.startswith("/"):
        return None
    clean_rel = urllib.parse.unquote(url_path.split("?")[0]).lstrip("/")
    candidate = (public_dir / clean_rel).resolve()
    try:
        candidate.relative_to(public_dir.resolve())
    except ValueError:
        return None
    if candidate.is_file() and candidate.stat().st_size > 0:
        return candidate
    # Backward compatibility rewrite for legacy /audio/XX_Tap_...
    if re.match(r"^audio/\d{2}_Tap_[^/]+$", clean_rel):
        fallback = (public_dir / "audio/lim-va-me-vacci" / Path(clean_rel).name).resolve()
        if fallback.is_file() and fallback.stat().st_size > 0:
            return fallback
    return None


def check_db_integrity(db: dict, public_dir: Path) -> tuple[list[dict], list[dict], list[dict]]:
    missing_media: list[dict] = []
    seen_missing: set[tuple[str, str]] = set()

    def verify_url(kind: str, owner: str, url: str | None) -> None:
        if not url or not isinstance(url, str):
            return
        if not url.startswith(("/audio/", "/images/")):
            return
        if resolve_local_public_file(public_dir, url) is None:
            key = (kind, url)
            if key not in seen_missing:
                seen_missing.add(key)
                missing_media.append({"kind": kind, "owner": owner, "url": url})

    for book in db.get("books", []):
        if book.get("deletedAt"):
            continue
        verify_url("book_cover", book.get("slug", book.get("id", "")), book.get("coverUrl"))

    for part in db.get("parts", []):
        verify_url("part_cover", f"{part.get('bookId', '')}:{part.get('id', '')}", part.get("coverUrl"))

    for ep in db.get("episodes", []):
        if ep.get("deletedAt"):
            continue
        eid = ep.get("id", "")
        verify_url("episode_cover", eid, ep.get("coverUrl"))
        md = ep.get("contentMarkdown") or ""
        for m in re.findall(r"/images/[^\s\"')\]]+", md):
            verify_url("markdown_image", eid, m)
        md_en = ep.get("contentMarkdownEn") or ""
        for m in re.findall(r"/images/[^\s\"')\]]+", md_en):
            verify_url("markdown_en_image", eid, m)

    for tr in db.get("audioTracks", []):
        verify_url("audio_track", tr.get("id", ""), tr.get("audioUrl"))

    for ill in db.get("illustrations", []):
        verify_url("illustration", ill.get("id", ""), ill.get("imageUrl"))

    # Mirror sync check
    db_path = ROOT_DIR / "data/library_db.json"
    db_sha = hashlib.sha256(db_path.read_bytes()).hexdigest()
    mirror_mismatches: list[dict] = []
    for rel in ["frontend/data/library_db.json", "backend/data/library_db.json"]:
        mp = ROOT_DIR / rel
        if mp.is_file():
            m_sha = hashlib.sha256(mp.read_bytes()).hexdigest()
            if m_sha != db_sha:
                mirror_mismatches.append({"path": rel, "expected": db_sha[:8], "actual": m_sha[:8]})

    # Part sortOrder continuity check per book
    part_gaps: list[dict] = []
    book_titles = {b["id"]: b.get("slug", b["id"]) for b in db.get("books", [])}
    parts_by_book: dict[str, list[dict]] = {}
    for p in db.get("parts", []):
        parts_by_book.setdefault(p.get("bookId", ""), []).append(p)
    for bid, pts in parts_by_book.items():
        orders = sorted(int(p.get("sortOrder", 0)) for p in pts)
        if not orders:
            continue
        start = orders[0]
        expected = list(range(start, start + len(orders)))
        if orders != expected:
            missing_nums = sorted(set(expected) - set(orders))
            part_gaps.append({
                "book": book_titles.get(bid, bid),
                "orders": orders,
                "missingOrders": missing_nums,
            })

    return missing_media, mirror_mismatches, part_gaps


def main() -> int:
    parser = argparse.ArgumentParser(description="Kiểm toán dung lượng & tính toàn vẹn Thư viện Đồi Mơ")
    parser.add_argument("--json", action="store_true", help="Xuất kết quả dạng JSON")
    args = parser.parse_args()

    # 1. Sizes
    zones = ["public", "data", "docs", "scripts", "frontend", "backend", "_archive", ".git"]
    zone_sizes = {z: dir_size(ROOT_DIR / z) for z in zones if (ROOT_DIR / z).exists()}

    # 2. Orphaned public media
    ref_paths = collect_referenced_public_paths()
    orphans: list[tuple[str, int]] = []
    used_count = 0
    used_bytes = 0
    public_dir = ROOT_DIR / "public"
    if public_dir.is_dir():
        for f in sorted(public_dir.rglob("*")):
            if not f.is_file():
                continue
            rel = "/" + str(f.relative_to(public_dir))
            if f.name == ".DS_Store":
                orphans.append((rel, f.stat().st_size))
            elif rel.startswith(("/audio/", "/images/")):
                if rel in ref_paths:
                    used_count += 1
                    used_bytes += f.stat().st_size
                else:
                    orphans.append((rel, f.stat().st_size))

    # 3. Local vs Cloud URLs in library_db.json
    db = json.loads((ROOT_DIR / "data/library_db.json").read_text(encoding="utf-8"))
    local_audio_urls = 0
    r2_audio_urls = 0
    for tr in db.get("audioTracks", []):
        u = tr.get("audioUrl") or ""
        if u.startswith("http"):
            r2_audio_urls += 1
        elif u.startswith("/"):
            local_audio_urls += 1

    # 4. Backups & DS_Store
    backups_dir = ROOT_DIR / "data/backups"
    backup_files = sorted(backups_dir.glob("*.json")) if backups_dir.is_dir() else []
    loose_backups = sorted((ROOT_DIR / "data").glob("library_db_backup_*.json"))

    ds_stores: list[str] = []
    for dirpath, dirnames, filenames in os.walk(ROOT_DIR):
        dirnames[:] = [d for d in dirnames if d not in {"node_modules", ".git", ".next"}]
        for fn in filenames:
            if fn == ".DS_Store":
                ds_stores.append(str((Path(dirpath) / fn).relative_to(ROOT_DIR)))

    # 5. Broken links & 6. Reverse DB integrity (missing media, mirrors, part order)
    broken_links = check_markdown_links()
    missing_media, mirror_mismatches, part_gaps = check_db_integrity(db, public_dir)

    if args.json:
        print(
            json.dumps(
                {
                    "zoneSizes": zone_sizes,
                    "activePublicMedia": {"count": used_count, "bytes": used_bytes},
                    "orphanedPublicMedia": [{"path": p, "bytes": s} for p, s in orphans],
                    "missingDbMedia": missing_media,
                    "mirrorMismatches": mirror_mismatches,
                    "partOrderGaps": part_gaps,
                    "audioDistribution": {"local": local_audio_urls, "cloudR2": r2_audio_urls},
                    "backups": {
                        "inBackupsDir": len(backup_files),
                        "looseInDataDir": len(loose_backups),
                    },
                    "dsStoreFiles": ds_stores,
                    "brokenMarkdownLinks": [{"file": f, "target": t} for f, t in broken_links],
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        has_issue = bool(
            orphans or missing_media or mirror_mismatches or part_gaps or loose_backups or ds_stores or broken_links
        )
        return 1 if has_issue else 0

    print("======================================================================")
    print(" BÁO CÁO KIỂM TOÁN THƯ VIỆN ĐỒI MƠ (./xuatban audit)")
    print("======================================================================")
    print("\n1. DUNG LƯỢNG CÁC PHÂN KHU:")
    for z, sz in zone_sizes.items():
        print(f"   - {z + '/':15s}: {fmt_size(sz):>10s}")

    print("\n2. TÀI SẢN MEDIA TRONG public/ (Kiểm tra 2 chiều):")
    print(f"   - Đang tham chiếu hợp lệ : {used_count} tệp ({fmt_size(used_bytes)})")
    print(f"   - Tệp mồ côi / dư thừa   : {len(orphans)} tệp ({fmt_size(sum(s for _, s in orphans))})")
    for p, s in orphans[:15]:
        print(f"     ! {p} ({fmt_size(s)})")
    print(f"   - Tệp DB trỏ bị thiếu    : {len(missing_media)} tệp")
    for item in missing_media[:15]:
        print(f"     ! [{item['kind']}] {item['owner']} -> {item['url']}")

    print("\n3. PHÂN BỔ BẢN THU AUDIO (Local vs Cloudflare R2):")
    print(f"   - Đang phát từ Local public/audio : {local_audio_urls} bản thu")
    print(f"   - Đang phát từ Cloudflare R2 CDN  : {r2_audio_urls} bản thu")

    print("\n4. SAO LƯU, ĐỒNG BỘ MIRROR & VỆ SINH THƯ MỤC:")
    print(f"   - Bản backup trong data/backups/  : {len(backup_files)} bản (giới hạn tự động <= 5)")
    print(f"   - Bản backup rơi vãi ở data/      : {len(loose_backups)} bản")
    print(f"   - Lệch bản sao DB (front/back)    : {len(mirror_mismatches)} tệp")
    for mm in mirror_mismatches:
        print(f"     ! {mm['path']} (expected {mm['expected']}, got {mm['actual']})")
    print(f"   - Bộ sách khuyết thứ tự Cuốn/Phần : {len(part_gaps)} bộ")
    for pg in part_gaps:
        print(f"     ! {pg['book']} thiếu sortOrder: {pg['missingOrders']}")
    print(f"   - Tệp rác .DS_Store               : {len(ds_stores)} tệp")

    print("\n5. KIỂM TRA LIÊN KẾT TÀI LIỆU MARKDOWN:")
    if not broken_links:
        print("   - Đạt 100%: Không có liên kết nội bộ nào bị đứt.")
    else:
        print(f"   - CẢNH BÁO: Phát hiện {len(broken_links)} liên kết đứt:")
        for f, t in broken_links:
            print(f"     ! {f} -> {t}")
    print("======================================================================")

    has_issue = bool(
        orphans or missing_media or mirror_mismatches or part_gaps or loose_backups or ds_stores or broken_links
    )
    return 1 if has_issue else 0


if __name__ == "__main__":
    sys.exit(main())
