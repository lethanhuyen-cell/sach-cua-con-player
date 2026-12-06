# -*- coding: utf-8 -*-
"""
Bộ chuẩn hóa kích thước & nén ảnh tự động tại Cửa Kiểm Soát Thư viện Đồi Mơ.

Quy tắc cốt lõi:
- Tại thư mục gốc của từng xưởng sản xuất sách, tệp hình ảnh gốc luôn được giữ nguyên 100%
  độ phân giải & dung lượng chuẩn in ấn (300 DPI, PNG/JPEG lớn) — TUYỆT ĐỐI KHÔNG SỬA TỆP GỐC.
- Chỉ khi đẩy qua cổng nộp vào Thư viện (./guibai, ./xuatban push, _inbox/), hệ thống mới
  tạo một bản sao tạm (temp copy) tối ưu cho Web/Mobile:
  + Giữ nguyên tỷ lệ khung hình dọc 3:4, thu gọn chiều dài lớn nhất <= 1600px (tương đương <= 1200x1600,
    sắc nét trên màn hình Retina điện thoại/máy tính bảng).
  + Chuẩn hóa sang JPEG chất lượng cao (quality 84) nếu tệp đầu vào là PNG hoặc vượt ngưỡng 550 KB,
    giúp trang đọc tải nhẹ, mượt mà mà vẫn bảo toàn màu nước và nét khắc bút sắt.
"""

from __future__ import annotations

import contextlib
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Iterator, Tuple

WEB_MAX_DIMENSION_PX = 1600
WEB_SIZE_THRESHOLD_BYTES = 550 * 1024  # 550 KB
WEB_JPEG_QUALITY = 84


def _probe_dimensions(image_path: Path) -> Tuple[int, int]:
    sips_bin = shutil.which("sips") or "/usr/bin/sips"
    if not Path(sips_bin).exists():
        return (0, 0)
    try:
        proc = subprocess.run(
            [sips_bin, "-g", "pixelWidth", "-g", "pixelHeight", str(image_path)],
            capture_output=True,
            text=True,
            timeout=15,
        )
        w, h = 0, 0
        for line in (proc.stdout or "").splitlines():
            if "pixelWidth:" in line:
                w = int(line.split(":")[-1].strip())
            elif "pixelHeight:" in line:
                h = int(line.split(":")[-1].strip())
        return (w, h)
    except Exception:
        return (0, 0)


@contextlib.contextmanager
def prepared_web_media(file_path: Path, kind: str) -> Iterator[Path]:
    """
    Trả về đường dẫn tệp sẵn sàng tải lên Thư viện.
    - Nếu là audio hoặc ảnh đã gọn nhẹ chuẩn web: trả về nguyên đường dẫn gốc (chỉ đọc).
    - Nếu là ảnh in ấn độ phân giải lớn / PNG nặng: sinh bản nén chuẩn web trong thư mục tạm,
      tự động dọn sạch thư mục tạm ngay sau khi upload xong, bảo toàn 100% ảnh gốc tại xưởng.
    """
    if kind != "image" or not file_path.is_file():
        yield file_path
        return

    ext = file_path.suffix.lower()
    orig_size = file_path.stat().st_size
    width, height = _probe_dimensions(file_path)
    max_dim = max(width, height)

    # Đã là JPEG gọn chuẩn web thì giữ nguyên, không nén lại lần 2
    if (
        ext in (".jpg", ".jpeg")
        and orig_size <= WEB_SIZE_THRESHOLD_BYTES
        and (max_dim == 0 or max_dim <= WEB_MAX_DIMENSION_PX)
    ):
        yield file_path
        return

    sips_bin = shutil.which("sips") or "/usr/bin/sips"
    if not Path(sips_bin).exists():
        yield file_path
        return

    with tempfile.TemporaryDirectory(prefix="doimo_webimg_") as tmp_dir:
        out_path = Path(tmp_dir) / f"{file_path.stem}.jpg"
        cmd = [sips_bin]
        if max_dim > WEB_MAX_DIMENSION_PX:
            cmd.extend(["-Z", str(WEB_MAX_DIMENSION_PX)])
        cmd.extend(
            [
                "-s",
                "format",
                "jpeg",
                "-s",
                "formatOptions",
                str(WEB_JPEG_QUALITY),
                str(file_path),
                "--out",
                str(out_path),
            ]
        )
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            if proc.returncode == 0 and out_path.is_file() and out_path.stat().st_size > 0:
                # Nếu ảnh gốc vốn là JPG nhỏ hơn bản xuất ra thì dùng bản gốc
                if ext in (".jpg", ".jpeg") and out_path.stat().st_size >= orig_size and max_dim <= WEB_MAX_DIMENSION_PX:
                    yield file_path
                else:
                    yield out_path
                return
        except Exception:
            pass

        yield file_path
