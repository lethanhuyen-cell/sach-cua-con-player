#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TRÌNH CANH GÁC HỘP THƯ THÀNH PHẨM (_inbox/) — THƯ VIỆN ĐỒI MƠ
- Tự động quét gói thành phẩm được các dự án khác thả vào _inbox/
- Hỗ trợ thả trực tiếp _inbox/<Goi_Tap>/ hoặc phân nhóm _inbox/<book-slug>/<Tap_XX>/
- Chờ tệp ghi ổn định trước khi đẩy qua publish_to_library.py (--source inbox)
- Phân loại tự động sang _published/, _drafts/, hoặc _failed/ (kèm ERROR_LOG.txt)
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path
from typing import List, Optional, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent
DEFAULT_INBOX = REPO_ROOT / "_inbox"
PUBLISH_SCRIPT = SCRIPT_DIR / "gui_thanh_pham.py"

TEMP_SUFFIXES = (".part", ".tmp", ".crdownload", ".download")


def is_ignored_dir(p: Path) -> bool:
    return not p.is_dir() or p.name.startswith("_") or p.name.startswith(".")


def looks_like_episode_bundle(d: Path) -> bool:
    if (d / "manifest.json").is_file():
        return True
    for child in d.iterdir():
        if child.is_file() and child.suffix.lower() in (".md", ".mp3", ".m4a", ".wav"):
            return True
        if child.is_dir() and child.name in ("audio", "illustrations", "minh_hoa"):
            return True
    return False


def discover_pending_bundles(inbox_dir: Path) -> List[Tuple[Path, str]]:
    """Returns list of (bundle_dir, inferred_book_slug)."""
    found: List[Tuple[Path, str]] = []
    if not inbox_dir.is_dir():
        return found

    for entry in sorted(inbox_dir.iterdir()):
        if is_ignored_dir(entry):
            continue
        if looks_like_episode_bundle(entry):
            found.append((entry, ""))
        else:
            # Treat entry.name as bookSlug containing episode folders
            for sub in sorted(entry.iterdir()):
                if is_ignored_dir(sub):
                    continue
                if looks_like_episode_bundle(sub):
                    found.append((sub, entry.name))
    return found


def directory_signature(d: Path) -> Tuple[bool, int, float]:
    has_temp = False
    total_size = 0
    latest_mtime = 0.0
    for root, _dirs, files in os.walk(d):
        for fn in files:
            if fn.startswith(".") or fn.endswith(TEMP_SUFFIXES):
                if fn.endswith(TEMP_SUFFIXES):
                    has_temp = True
                continue
            fp = Path(root) / fn
            try:
                st = fp.stat()
                total_size += st.st_size
                if st.st_mtime > latest_mtime:
                    latest_mtime = st.st_mtime
            except OSError:
                has_temp = True
    return has_temp, total_size, latest_mtime


def wait_until_settled(d: Path, settle_seconds: float) -> bool:
    if settle_seconds <= 0:
        has_temp, _, _ = directory_signature(d)
        return not has_temp

    sig1 = directory_signature(d)
    if sig1[0]:
        return False
    time.sleep(settle_seconds)
    sig2 = directory_signature(d)
    if sig2[0]:
        return False
    return sig1[1] == sig2[1] and sig1[2] == sig2[2]


def move_to_bucket(bundle_dir: Path, bucket_dir: Path, error_text: Optional[str] = None) -> Path:
    bucket_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    dest = bucket_dir / f"{stamp}_{bundle_dir.name}"
    shutil.move(str(bundle_dir), str(dest))
    if error_text:
        (dest / "ERROR_LOG.txt").write_text(error_text, encoding="utf-8")
    return dest


def process_once(
    inbox_dir: Path,
    settle_seconds: float,
    backend_url: str,
    no_cloud_push: bool,
) -> int:
    pending = discover_pending_bundles(inbox_dir)
    if not pending:
        return 0

    processed = 0
    for bundle_dir, inferred_slug in pending:
        if not bundle_dir.exists():
            continue
        if not wait_until_settled(bundle_dir, settle_seconds):
            print(f"[INBOX] Đang chờ tệp ổn định: {bundle_dir.name}")
            continue

        cmd = [
            sys.executable,
            str(PUBLISH_SCRIPT),
            "--bundle",
            str(bundle_dir),
            "--source",
            "inbox",
        ]
        if inferred_slug:
            cmd.extend(["--book-slug", inferred_slug])
        if backend_url:
            cmd.extend(["--backend-url", backend_url])
        if no_cloud_push:
            cmd.append("--no-cloud-push")

        print(f"[INBOX] Đang nạp gói: {bundle_dir} ...")
        proc = subprocess.run(cmd, capture_output=True, text=True)
        stdout = (proc.stdout or "").strip()
        stderr = (proc.stderr or "").strip()

        if proc.returncode == 0:
            final_status = "published"
            try:
                resp = json.loads(stdout)
                final_status = resp.get("finalStatus", "published")
            except Exception:
                pass
            bucket_name = "_published" if final_status == "published" else "_drafts"
            dest = move_to_bucket(bundle_dir, inbox_dir / bucket_name)
            print(f"[INBOX] Thành công ({final_status}) -> {dest}")
        else:
            err_msg = f"Return code: {proc.returncode}\n\nSTDOUT:\n{stdout}\n\nSTDERR:\n{stderr}\n"
            dest = move_to_bucket(bundle_dir, inbox_dir / "_failed", error_text=err_msg)
            print(f"[INBOX] Lỗi xử lý -> đã chuyển về {dest}", file=sys.stderr)

        processed += 1
    return processed


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Theo dõi thư mục _inbox/ và tự động xuất bản gói thành phẩm về Thư viện Đồi Mơ"
    )
    parser.add_argument("--inbox-dir", default=str(DEFAULT_INBOX), help="Thư mục _inbox cần theo dõi")
    parser.add_argument("--once", action="store_true", help="Quét 1 lượt rồi thoát")
    parser.add_argument("--interval", type=float, default=3.0, help="Chu kỳ quét (giây)")
    parser.add_argument("--settle", type=float, default=2.0, help="Thời gian chờ ổn định tệp (giây)")
    parser.add_argument("--backend-url", default="", help="URL Backend API (tùy chọn)")
    parser.add_argument("--no-cloud-push", action="store_true", help="Không tự push Git lên Cloud")
    args = parser.parse_args()

    inbox_dir = Path(args.inbox_dir).expanduser().resolve()
    inbox_dir.mkdir(parents=True, exist_ok=True)

    if args.once:
        count = process_once(inbox_dir, args.settle, args.backend_url, args.no_cloud_push)
        print(f"[INBOX] Hoàn tất quét 1 lượt ({count} gói được xử lý).")
        return 0

    print(f"[INBOX] Đang canh gác thư mục: {inbox_dir} (Ctrl+C để dừng)")
    try:
        while True:
            process_once(inbox_dir, args.settle, args.backend_url, args.no_cloud_push)
            time.sleep(max(0.5, args.interval))
    except KeyboardInterrupt:
        print("\n[INBOX] Đã dừng trình canh gác.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
