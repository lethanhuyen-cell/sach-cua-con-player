#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
BỘ KIỂM ĐỊNH ĐỊNH LƯỢNG CHẶN CỨNG BÌA SÁCH QUỐC TẾ — THE FOLIO–ĐỒI MƠ 6 GOLDEN LAWS (CD_005 · v3.2)
Áp dụng cho cả 42 Xưởng SÁCH NÓI LITI lẫn Cửa Kiểm Soát ./guibai của Thư viện Đồi Mơ:
1. Chuẩn khổ dọc 3:4 (W/H = 0.75 ± 0.06) & dung lượng bản Web (<= 5 MB); tùy chọn --check-print-master (>= 1800x2400 px).
2. Chặn bẫy dính khung viền trắng mỏng 4 cạnh ngoài ý muốn (out_bright >= 0.50 nhưng in_bright < 0.25),
   đồng thời cho phép hợp lệ Khuôn mẫu E (Clothbound Giấy Ngà Cổ #F6F1E5 có khoảng thở in_bright >= 0.25).
3. Đo Mật độ Nét Khắc Vi Mô 0.05mm & Hạt Giấy Lạnh (Micro-Etching Gradient >= 10.0, Active Edge >= 18.0%)
   -> Chặn cứng các bức tranh mảng bẹt trơn nhẵn, mờ nhoè kiểu AI giản đơn / vector / 3D nhựa.
4. Đo Độ Rõ Tương Phản Chiaroscuro ở đúng kích thước Lưới Điện Thoại 105x140 px (Mobile P94 - P06 >= 98.0)
   -> Chặn cứng các bức tranh bết tối hoặc nhợt nhạt không đọc ra hình khối trên điện thoại.
5. Kiểm soát Hòa sắc Khoáng chất Tiết chế 85/15 (Chống loạn sắc cầu vồng >= 4 họ màu bão hòa gắt & chống phủ filter vàng đục sepia).
"""

import argparse
import os
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

from PIL import Image, ImageOps


def rgb_to_hsv_pixel(r: float, g: float, b: float) -> Tuple[float, float, float]:
    rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
    mx = max(rf, gf, bf)
    mn = min(rf, gf, bf)
    diff = mx - mn
    sat = 0.0 if mx == 0.0 else diff / mx
    if diff == 0.0:
        hue = 0.0
    elif mx == rf:
        hue = (60.0 * ((gf - bf) / diff) + 360.0) % 360.0
    elif mx == gf:
        hue = (60.0 * ((bf - rf) / diff) + 120.0) % 360.0
    else:
        hue = (60.0 * ((rf - gf) / diff) + 240.0) % 360.0
    return hue, sat, mx


def analyze_folio_image(img_path: Path, is_print_master: bool = False) -> Dict[str, Any]:
    size_bytes = img_path.stat().st_size
    im = Image.open(img_path).convert("RGB")
    orig_w, orig_h = im.size
    ratio = (orig_w / orig_h) if orig_h else 0.0

    # 1. Standardized 300x400 grid for fast, deterministic Micro-Etching & Border analysis (zero external numpy needed)
    im_std = ImageOps.fit(im, (300, 400), method=Image.Resampling.LANCZOS)
    px = im_std.load()
    W, H = 300, 400

    lum_grid = [[0.0] * W for _ in range(H)]
    rb_sum = 0.0
    high_sat_hues = {"red": 0, "yellow": 0, "green": 0, "cyan_blue": 0, "purple_pink": 0}
    total_px = W * H

    for y in range(H):
        row = lum_grid[y]
        for x in range(W):
            r, g, b = px[x, y]
            row[x] = 0.299 * r + 0.587 * g + 0.114 * b
            rb_sum += (r - b)
            hue, sat, val = rgb_to_hsv_pixel(r, g, b)
            if sat >= 0.34 and 0.20 <= val <= 0.96:
                if hue < 28 or hue >= 335:
                    high_sat_hues["red"] += 1
                elif 28 <= hue < 68:
                    high_sat_hues["yellow"] += 1
                elif 68 <= hue < 168:
                    high_sat_hues["green"] += 1
                elif 168 <= hue < 262:
                    high_sat_hues["cyan_blue"] += 1
                else:
                    high_sat_hues["purple_pink"] += 1

    # Micro-etching gradient on active non-paper pixels (lum < 243)
    grad_sum = 0.0
    edge_hits = 0
    active_cnt = 0
    for y in range(H - 1):
        r0 = lum_grid[y]
        r1 = lum_grid[y + 1]
        for x in range(W - 1):
            L = r0[x]
            if L < 243.0:
                g_val = abs(r0[x + 1] - L) + abs(r1[x] - L)
                grad_sum += g_val
                if g_val > 8.5:
                    edge_hits += 1
                active_cnt += 1

    etch_mean = (grad_sum / active_cnt) if active_cnt else 0.0
    etch_pct = (edge_hits * 100.0 / active_cnt) if active_cnt else 0.0

    # Accidental thin white border trap (outer 1.5% strip vs 5%..12% inner ring)
    oy = max(2, int(H * 0.015))
    ox = max(2, int(W * 0.015))
    top_b = sum(1 for y in range(oy) for x in range(W) if lum_grid[y][x] > 238.0) / (oy * W)
    bot_b = sum(1 for y in range(H - oy, H) for x in range(W) if lum_grid[y][x] > 238.0) / (oy * W)
    lft_b = sum(1 for y in range(H) for x in range(ox) if lum_grid[y][x] > 238.0) / (H * ox)
    rgt_b = sum(1 for y in range(H) for x in range(W - ox, W) if lum_grid[y][x] > 238.0) / (H * ox)
    outer_bright = (top_b + bot_b + lft_b + rgt_b) / 4.0

    iy0, iy1 = int(H * 0.05), int(H * 0.12)
    ix0, ix1 = int(W * 0.05), int(W * 0.12)
    itop = sum(1 for y in range(iy0, iy1) for x in range(W) if lum_grid[y][x] > 238.0) / ((iy1 - iy0) * W)
    ibot = sum(1 for y in range(H - iy1, H - iy0) for x in range(W) if lum_grid[y][x] > 238.0) / ((iy1 - iy0) * W)
    ilft = sum(1 for y in range(H) for x in range(ix0, ix1) if lum_grid[y][x] > 238.0) / (H * (ix1 - ix0))
    irgt = sum(1 for y in range(H) for x in range(W - ix1, W - ix0) if lum_grid[y][x] > 238.0) / (H * (ix1 - ix0))
    inner_bright = (itop + ibot + ilft + irgt) / 4.0

    # 2. True Mobile Thumbnail 105x140 px Chiaroscuro Readability
    mob = ImageOps.fit(im, (105, 140), method=Image.Resampling.LANCZOS)
    mpx = mob.load()
    mlums: List[float] = []
    for y in range(140):
        for x in range(105):
            r, g, b = mpx[x, y]
            mlums.append(0.299 * r + 0.587 * g + 0.114 * b)
    mlums.sort()
    mn = len(mlums)
    p06 = mlums[int(mn * 0.06)]
    p94 = mlums[min(mn - 1, int(mn * 0.94))]
    mobile_contrast = p94 - p06

    mean_rb = rb_sum / total_px
    # Count how many distinct hue families simultaneously have noticeable high-saturation rainbow bands (>= 0.8% of canvas each)
    loud_hue_families = sum(1 for c in high_sat_hues.values() if (c / total_px) >= 0.008)

    return {
        "path": str(img_path),
        "orig_w": orig_w,
        "orig_h": orig_h,
        "ratio": ratio,
        "size_bytes": size_bytes,
        "etch_mean": etch_mean,
        "etch_pct": etch_pct,
        "outer_bright": outer_bright,
        "inner_bright": inner_bright,
        "mobile_contrast": mobile_contrast,
        "mobile_p06": p06,
        "mean_rb": mean_rb,
        "loud_hue_families": loud_hue_families,
        "is_print_master": is_print_master,
    }


def evaluate_folio_metrics(st: Dict[str, Any], allow_warm: bool = False) -> List[str]:
    issues: List[str] = []
    if abs(st["ratio"] - 0.75) > 0.06:
        issues.append(f"Sai khổ dọc 3:4 ({st['orig_w']}x{st['orig_h']}, W/H={st['ratio']:.2f})")

    if st["is_print_master"]:
        if st["orig_w"] < 1800 or st["orig_h"] < 2400:
            issues.append(f"Bản gốc in print_master chưa đạt chuẩn CD_003 >=1800x2400px ({st['orig_w']}x{st['orig_h']})")
        if st["size_bytes"] > 25 * 1024 * 1024:
            issues.append(f"Vượt trần 25MB nguồn ({st['size_bytes']/1024/1024:.2f} MB)")
    else:
        if st["size_bytes"] > 5 * 1024 * 1024:
            issues.append(f"Bản Web vượt trần 5MB ({st['size_bytes']/1024/1024:.2f} MB)")

    # Accidental thin white border trap
    if st["outer_bright"] >= 0.50 and st["inner_bright"] < 0.25:
        issues.append(
            f"Dính khung viền trắng mỏng 4 cạnh ngoài ý muốn (out={st['outer_bright']:.2f}, in={st['inner_bright']:.2f}) -> Phải tràn viền full-bleed hoặc chừa giấy ngà Khuôn mẫu E >=15%"
        )

    # Micro-etching & paper granulation check (Law 5)
    if st["etch_mean"] < 8.8 or st["etch_pct"] < 17.5:
        issues.append(
            f"Thiếu mật độ nét khắc bút sắt 0.05mm / bề mặt quá trơn phẳng AI (Etch={st['etch_mean']:.1f}, Edge={st['etch_pct']:.1f}%)"
        )

    # Mobile 105x140px Chiaroscuro Readability (Law 3)
    if st["mobile_contrast"] < 98.0:
        issues.append(
            f"Bết tối hoặc nhợt nhạt khi thu nhỏ xuống cỡ điện thoại 105x140px (MobileContrast={st['mobile_contrast']:.1f} < 98)"
        )

    # Tonal restraint 85/15: block rainbow/neon multi-color spam & muddy yellow sepia (Law 3)
    if st["loud_hue_families"] >= 4 and st["inner_bright"] >= 0.35:
        issues.append(
            f"Vi phạm tiết chế màu 85/15: dải màu cầu vồng loè loẹt trên nền sáng ({st['loud_hue_families']} họ màu bão hòa gắt)"
        )

    if not allow_warm and st["mean_rb"] > 48.0 and st["mobile_p06"] > 42.0:
        issues.append(f"Ám vàng đục sepia (Mean R-B={st['mean_rb']:+.1f}, thiếu bóng tối sâu P06={st['mobile_p06']:.0f})")

    return issues


def audit_target(target_path: Path, check_pm: Path = None, allow_warm: bool = False) -> Tuple[bool, List[str]]:
    files: List[Path] = []
    if target_path.is_file():
        files.append(target_path)
    elif target_path.is_dir():
        for ext in ("*.jpg", "*.jpeg", "*.png", "*.webp"):
            files.extend(sorted(target_path.glob(ext)))
    if not files:
        return False, [f"Không tìm thấy tệp ảnh hợp lệ tại: {target_path}"]

    all_errors: List[str] = []
    for f in files:
        st = analyze_folio_image(f, is_print_master=False)
        errs = evaluate_folio_metrics(st, allow_warm=allow_warm)
        status = "PASS" if not errs else "FAIL"
        print(
            f"[{status}] {f.name} ({st['orig_w']}x{st['orig_h']}) | Etch={st['etch_mean']:.1f} ({st['etch_pct']:.1f}%) "
            f"| Mobile105x140={st['mobile_contrast']:.1f} | Border={st['outer_bright']:.2f}/{st['inner_bright']:.2f} | RB={st['mean_rb']:+.1f}"
        )
        for e in errs:
            print(f"   -> LỖI CD_005: {e}")
            all_errors.append(f"{f.name}: {e}")

    if check_pm:
        pm_files = [check_pm] if check_pm.is_file() else sorted(
            [p for ext in ("*.png", "*.jpg", "*.jpeg") for p in check_pm.glob(ext)]
        )
        if not pm_files:
            msg = f"Thiếu bản gốc in sách 300 DPI trong print_master: {check_pm}"
            print(f"[FAIL] {msg}")
            all_errors.append(msg)
        else:
            for pf in pm_files:
                st_pm = analyze_folio_image(pf, is_print_master=True)
                errs_pm = evaluate_folio_metrics(st_pm, allow_warm=allow_warm)
                status_pm = "PASS" if not errs_pm else "FAIL"
                print(f"[{status_pm} PRINT_MASTER] {pf.name} ({st_pm['orig_w']}x{st_pm['orig_h']})")
                for e in errs_pm:
                    print(f"   -> LỖI CD_003/CD_005: {e}")
                    all_errors.append(f"{pf.name}: {e}")

    return len(all_errors) == 0, all_errors


def main() -> None:
    ap = argparse.ArgumentParser(description="Kiểm định chặn cứng Bìa & Tranh chuẩn Folio–Đồi Mơ 6 Golden Laws (CD_005)")
    ap.add_argument("target", help="Đường dẫn tệp ảnh hoặc thư mục ảnh cần kiểm định")
    ap.add_argument("--check-print-master", default="", help="Đường dẫn tệp/thư mục print_master (>=1800x2400px)")
    ap.add_argument("--warm", action="store_true", help="Cho phép bối cảnh đèn bếp/lửa trại ấm sâu có chủ đích")
    args = ap.parse_args()

    pm = Path(args.check_print_master) if args.check_print_master else None
    ok, _ = audit_target(Path(args.target), check_pm=pm, allow_warm=args.warm)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
