#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Sinh bộ ảnh thumbnail WebP sắc nét cho lưới Mobile & Mục lục (Thư viện Đồi Mơ).

- Giữ nguyên 100% ảnh gốc độ phân giải cao cho trang Chi tiết sách, Đọc tập & Lightbox phóng to.
- Sinh ảnh WebP nhẹ trong `public/images/thumbs/...` (bìa dọc 3:4 max 480x640, tranh kệ ngang max 640x640,
  quality=82, method=6) chỉ cho các ảnh đang được tham chiếu thực tế.
- Tự động dọn các thumbnail cũ không còn tham chiếu để `./xuatban audit` luôn sạch 0 tệp mồ côi.
- Xuất bản đồ tĩnh `frontend/src/lib/coverThumbs.generated.ts` để `BookCover` và danh sách tập
  dùng ngay mà không tốn quota Vercel Image Optimization và không bao giờ dính lỗi 404 với ảnh mới.
"""

from __future__ import annotations

import json
import urllib.parse
from pathlib import Path
from PIL import Image, ImageOps

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT_DIR / "public"
THUMBS_ROOT = PUBLIC_DIR / "images" / "thumbs"
DB_PATH = ROOT_DIR / "data" / "library_db.json"
MANIFEST_TS_PATH = ROOT_DIR / "frontend" / "src" / "lib" / "coverThumbs.generated.ts"

HALL_SLUGS = [
    "thien-nhien-vu-tru",
    "dong-chay-nhan-loai",
    "the-gioi-hom-nay",
    "hieu-minh-truong-thanh",
    "doi-song-thuc-hanh",
    "tu-duy-triet-hoc",
    "van-chuong-nghe-thuat",
    "giai-tri-ky-thu",
    "moi-len-ke",
]


def collect_target_images() -> list[str]:
    urls: set[str] = set()
    if DB_PATH.is_file():
        db = json.loads(DB_PATH.read_text(encoding="utf-8"))
        for b in db.get("books", []):
            if not b.get("deletedAt") and b.get("coverUrl"):
                urls.add(str(b["coverUrl"]).split("?")[0])
        for p in db.get("parts", []):
            if p.get("coverUrl"):
                urls.add(str(p["coverUrl"]).split("?")[0])
        for ep in db.get("episodes", []):
            if not ep.get("deletedAt") and ep.get("coverUrl"):
                urls.add(str(ep["coverUrl"]).split("?")[0])

    for slug in HALL_SLUGS:
        urls.add(f"/images/halls/{slug}-day.jpg")
        urls.add(f"/images/halls/{slug}-night.jpg")

    valid: list[str] = []
    for u in sorted(urls):
        if not u.startswith("/images/") or u.startswith("/images/thumbs/"):
            continue
        rel = urllib.parse.unquote(u).lstrip("/")
        src_path = PUBLIC_DIR / rel
        if src_path.is_file() and src_path.stat().st_size > 0:
            valid.append(u)
    return valid


def build_thumb_rel_url(src_url: str) -> str:
    # /images/books/foo.jpg -> /images/thumbs/books/foo.webp
    inner = urllib.parse.unquote(src_url).lstrip("/")
    assert inner.startswith("images/")
    sub = inner[len("images/") :]
    sub_webp = str(Path(sub).with_suffix(".webp"))
    return f"/images/thumbs/{sub_webp}"


def main() -> int:
    targets = collect_target_images()
    THUMBS_ROOT.mkdir(parents=True, exist_ok=True)

    mapping: dict[str, str] = {}
    expected_files: set[Path] = set()
    src_total = 0
    dst_total = 0
    generated_count = 0

    for src_url in targets:
        src_rel = urllib.parse.unquote(src_url).lstrip("/")
        src_file = PUBLIC_DIR / src_rel
        thumb_url = build_thumb_rel_url(src_url)
        thumb_file = PUBLIC_DIR / thumb_url.lstrip("/")
        expected_files.add(thumb_file.resolve())

        is_hall = src_url.startswith("/images/halls/")
        max_box = (640, 640) if is_hall else (480, 640)

        need_regen = (
            not thumb_file.is_file()
            or thumb_file.stat().st_size == 0
            or thumb_file.stat().st_mtime < src_file.stat().st_mtime
        )

        if need_regen:
            thumb_file.parent.mkdir(parents=True, exist_ok=True)
            with Image.open(src_file) as im:
                im = ImageOps.exif_transpose(im)
                if im.mode not in ("RGB", "RGBA"):
                    im = im.convert("RGB")
                im.thumbnail(max_box, Image.Resampling.LANCZOS)
                im.save(thumb_file, format="WEBP", quality=82, method=6)
            generated_count += 1

        src_total += src_file.stat().st_size
        dst_total += thumb_file.stat().st_size
        mapping[src_url] = thumb_url

    # Clean stale thumbnails not in expected_files
    removed_count = 0
    for existing in sorted(THUMBS_ROOT.rglob("*")):
        if existing.is_file() and existing.resolve() not in expected_files:
            existing.unlink()
            removed_count += 1
    # Remove empty subdirectories
    for d in sorted(THUMBS_ROOT.rglob("*"), reverse=True):
        if d.is_dir() and not any(d.iterdir()):
            d.rmdir()

    # Write TypeScript lookup table (also registers all /images/thumbs/... for ./xuatban audit)
    lines = [
        "// Tệp sinh tự động bởi `scripts/generate_cover_thumbs.py` — KHÔNG SỬA TAY.",
        "// Ánh xạ ảnh bìa & tranh kệ gốc sang bản WebP nhẹ cho lưới Mobile/Desktop.",
        "",
        "export const COVER_THUMB_MAP: Record<string, string> = {",
    ]
    for k, v in sorted(mapping.items()):
        lines.append(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)},")
    lines.extend(
        [
            "};",
            "",
            "export function resolveThumbUrl(src?: string | null): string {",
            "  if (!src) return '';",
            "  const qIdx = src.indexOf('?');",
            "  const clean = qIdx >= 0 ? src.slice(0, qIdx) : src;",
            "  const query = qIdx >= 0 ? src.slice(qIdx) : '';",
            "  const mapped = COVER_THUMB_MAP[clean];",
            "  return mapped ? `${mapped}${query}` : src;",
            "}",
            "",
        ]
    )
    MANIFEST_TS_PATH.write_text("\n".join(lines), encoding="utf-8")

    ratio = (1.0 - (dst_total / src_total)) * 100.0 if src_total > 0 else 0.0
    print(
        f"Hoàn tất WebP Thumbnails: {len(mapping)} ảnh "
        f"(sinh mới: {generated_count}, dọn cũ: {removed_count}) | "
        f"Gốc: {src_total / (1024 * 1024):.2f} MB -> WebP lưới: {dst_total / (1024 * 1024):.2f} MB "
        f"(giảm {ratio:.1f}%)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
