#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CỖ MÁY ĐIỀU HÀNH XUẤT BẢN HẰNG NGÀY — THƯ VIỆN ĐỒI MƠ (./xuatban)

Chức năng:
  1. plan    (./xuatban ke-hoach)      : Kiểm toán tồn kho 42 bộ sách & lập lịch lên kệ >= 10 tập mới/ngày.
  2. morning (./xuatban giao-ban)      : Báo cáo Giao ban Sáng & phát Lệnh Chỉ Huy Đặt Hàng Liên Xưởng.
  3. evening (./xuatban tong-ket-ngay) : Báo cáo Tổng kết Cuối ngày vs KPI & chốt việc ngày mai.

Ranh giới Hiến pháp (GEMINI.md):
  - Chỉ đọc dữ liệu kho thư viện, Bàn Duyệt BAN_DUYET_DOI_MO và khay điều phối đọc-chỉ của Nhà máy.
  - Tuyệt đối không sửa mã nguồn các xưởng con, không chạy TTS thay xưởng, không dùng OS emoji.
"""

from __future__ import annotations

import argparse
import datetime
import json
import os
import re
import subprocess
import sys
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

LITI_PROJECT_ID = "93b94b11-d82d-45a4-a1a5-6ce72b220617"
ALLOWED_CD015_VOICES = {
    "female_my_duyen",
    "male_thien_tam_duc",
    "en_british_george",
    "en_british_emma",
    "en_american_bella",
}

ROOT_DIR = Path(__file__).resolve().parent.parent
DB_PATH = ROOT_DIR / "data" / "library_db.json"
LAYOUT_PATH = ROOT_DIR / "frontend" / "src" / "app" / "layout.tsx"
LEDGER_PATH = ROOT_DIR / "docs" / "handbook" / "SO_NHAC_VIEC_DOI_MO.md"

BAN_DUYET_ROOT = Path(os.path.expanduser("~/Desktop/BAN_DUYET_DOI_MO"))
LITI_ROOT = Path("/Users/mac/Desktop/SÁCH NÓI LITI")
LITI_DISPATCH_DIR = LITI_ROOT / "00_KHO_HOC_LIEU_VA_CONG_CU_CHUNG" / "dieu_phoi_nha_may"
LITI_STAGING_KE7 = LITI_DISPATCH_DIR / "hang_doi_ke_tiep_ke_vii_cho_duyet"
LITI_CHECKPOINT_JSON = LITI_DISPATCH_DIR / "CHECKPOINT_TIEN_DO_TOAN_BO_CAC_TAP_LIVE.json"
LITI_ORDERS_DIR = LITI_DISPATCH_DIR / "LENH_DAT_HANG_TU_THU_VIEN"
BAN_DUYET_REPORTS_DIR = BAN_DUYET_ROOT / "00_GIAO_BAN_VA_BAO_CAO_NGAY"

TZ_VN = datetime.timezone(datetime.timedelta(hours=7))

# Danh mục ánh xạ chuẩn 42 bộ sách: bookSlug -> (mã tiền tố, đường dẫn xưởng tương đối trong SÁCH NÓI LITI)
BOOK_STUDIO_MAP: dict[str, tuple[str, str]] = {
    "1001-chuyen-de-nghi": ("1001", "06_KE_VI_TU_DUY_VA_TRIET_HOC/1001 CHUYỆN ĐỂ NGHĨ"),
    "giai-ma-cac-nen-van-minh": ("VM", "02_KE_II_DONG_CHAY_NHAN_LOAI/GIẢI MÃ CÁC NỀN VĂN MINH"),
    "nhung-khuc-quanh-lich-su": ("KQLS", "02_KE_II_DONG_CHAY_NHAN_LOAI/NHỮNG KHÚC QUANH LỊCH SỬ"),
    "tieu-hat-de-thich-an-vung": ("THD", "05_KE_V_DOI_SONG_VA_THUC_HANH/TIỂU HẠT DẺ THÍCH ĂN VỤNG"),
    "lim-va-me-vacci": ("LIM", "01_KE_I_THIEN_NHIEN_VA_VU_TRU/LIM VÀ VACCI TRONG THẾ GIỚI DIỆU KỲ"),
    "mua-cay-thay-la-moi": ("MCTL", "04_KE_IV_HIEU_MINH_VA_TRUONG_THANH/MÙA CÂY THAY LÁ MỚI"),
    "chiec-la-ban-giua-rung-thong-tin": ("LBTT", "03_KE_III_THE_GIOI_HOM_NAY/CHIẾC LA BÀN GIỮA RỪNG THÔNG TIN"),
    "nhung-ngon-den-ben-kia-bau-troi": ("NDB", "01_KE_I_THIEN_NHIEN_VA_VU_TRU/NHỮNG NGỌN ĐÈN BÊN KIA BẦU TRỜI"),
    "hat-giong-trong-tung-tieng-noi": ("HGTT", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/HẠT GIỐNG TRONG TỪNG TIẾNG NÓI"),
    "den-long-ke-chuyen-dat-viet": ("DLDV", "02_KE_II_DONG_CHAY_NHAN_LOAI/ĐÈN LỒNG KỂ CHUYỆN ĐẤT VIỆT"),
    "mat-ma-hanh-tinh-xanh": ("MMHT", "01_KE_I_THIEN_NHIEN_VA_VU_TRU/MẬT MÃ HÀNH TINH SỐNG"),
    "the-gioi-vi-mo-va-quy-luat-van-vat": ("TGVM", "01_KE_I_THIEN_NHIEN_VA_VU_TRU/THẾ GIỚI VI MÔ & QUY LUẬT VẠN VẬT"),
    "thanh-am-sac-mau-va-nghe-thuat-song": ("TASM", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/THANH ÂM, SẮC MÀU & NGHỆ THUẬT SỐNG"),
    "ban-giao-huong-bon-ty-nam": ("BTN", "01_KE_I_THIEN_NHIEN_VA_VU_TRU/BỐN TỶ NĂM SỰ SỐNG"),
    "nhung-mai-nha-duoi-cung-bau-troi": ("BDV", "02_KE_II_DONG_CHAY_NHAN_LOAI/BẢN ĐỒ VĂN HÓA NĂM CHÂU"),
    "khi-ho-trac-tuoi-muoi-hai": ("KHT", "02_KE_II_DONG_CHAY_NHAN_LOAI/KHI HỌ TRẠC TUỔI MƯỜI HAI"),
    "nhung-con-duong-noi-the-gioi": ("NCD", "02_KE_II_DONG_CHAY_NHAN_LOAI/NHỮNG CON ĐƯỜNG NỐI THẾ GIỚI"),
    "tu-chiec-vi-nho-ra-the-gioi-lon": ("CCD", "03_KE_III_THE_GIOI_HOM_NAY/CÂU CHUYỆN CỦA ĐỒNG TIỀN"),
    "luat-choi-cua-xa-hoi-van-minh": ("LCC", "03_KE_III_THE_GIOI_HOM_NAY/LUẬT CHƠI CỦA XÃ HỘI VĂN MINH"),
    "mot-ngay-trong-the-gioi-nghe-nghiep": ("MNT", "03_KE_III_THE_GIOI_HOM_NAY/MỘT NGÀY TRONG THẾ GIỚI NGHỀ NGHIỆP"),
    "the-gioi-ben-trong-minh": ("TGB", "04_KE_IV_HIEU_MINH_VA_TRUONG_THANH/THẾ GIỚI BÊN TRONG MÌNH"),
    "nhung-chiec-cau-giua-chung-ta": ("GMM", "04_KE_IV_HIEU_MINH_VA_TRUONG_THANH/GIỮA MÌNH VỚI MỌI NGƯỜI"),
    "la-ban-cua-nguoi-tu-chu": ("NTT", "04_KE_IV_HIEU_MINH_VA_TRUONG_THANH/NGHỆ THUẬT TỰ HỌC & TẬP TRUNG"),
    "lich-su-ngon-lanh-cua-muoi-tra-va-gia-vi": ("LSM", "05_KE_V_DOI_SONG_VA_THUC_HANH/LỊCH SỬ MUỐI, TRÀ & GIA VỊ"),
    "goc-nho-tinh-tuom-va-doi-tay-tao-tac": ("DTK", "05_KE_V_DOI_SONG_VA_THUC_HANH/ĐÔI TAY KHÉO & KHÔNG GIAN SỐNG"),
    "binh-tinh-xoay-xo-giua-doi-thuc": ("BTX", "05_KE_V_DOI_SONG_VA_THUC_HANH/BÌNH TĨNH XOAY XỞ GIỮA ĐỜI THỰC"),
    "phia-sau-vach-dich": ("PSV", "05_KE_V_DOI_SONG_VA_THUC_HANH/PHÍA SAU VẠCH ĐÍCH"),
    "nhung-la-thu-tu-khu-vuon-triet-hoc": ("DTC", "06_KE_VI_TU_DUY_VA_TRIET_HOC/ĐỐI THOẠI CÙNG CÁC TRIẾT GIA"),
    "chiec-kinh-lup-cua-tri-oc": ("BTD", "06_KE_VI_TU_DUY_VA_TRIET_HOC/BẪY TƯ DUY & NGỤY BIỆN"),
    "nhung-con-so-ke-chuyen-dem": ("TDT", "06_KE_VI_TU_DUY_VA_TRIET_HOC/TƯ DUY TOÁN HỌC & XÁC SUẤT"),
    "gu-thoi-trang-va-phong-cach": ("GU", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/GU. - THỜI TRANG, MÀU SẮC & NGHỆ THUẬT PHONG CÁCH"),
    "nhung-huyen-thoai-thuo-binh-minh": ("TTS", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/THẦN THOẠI & SỬ THI THẾ GIỚI"),
    "den-khuya-doc-truyen-kinh-dien": ("DKD", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/TUYỂN TẬP TRUYỆN NGẮN KINH ĐIỂN"),
    "tieng-cuoi-duoi-tan-soi": ("TCD", "08_KE_VIII_GIAI_TRI_VA_KY_THU/TIẾNG CƯỜI DƯỚI TÁN SỒI"),
    "ho-so-nhung-bi-an-chua-khep-lai": ("HSB", "08_KE_VIII_GIAI_TRI_VA_KY_THU/HỒ SƠ NHỮNG BÍ ẨN CHƯA KHÉP LẠI"),
    "muoi-hai-chom-sao-va-con-giap-ke-chuyen": ("CSG", "08_KE_VIII_GIAI_TRI_VA_KY_THU/12 CHÒM SAO & 12 CON GIÁP"),
    "the-gioi-that-ky-quac": ("TGT", "08_KE_VIII_GIAI_TRI_VA_KY_THU/THẾ GIỚI THẬT KỲ QUẶC!"),
    "la-co-theu-sau-chu-vang": ("LCT", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/KD_LÁ CỜ THÊU SÁU CHỮ VÀNG"),
    "linh-nam-chich-quai": ("LNC", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/KD_LĨNH NAM CHÍCH QUÁI - HUYỀN TÍCH ĐẤT VIỆT"),
    "hai-van-dam-duoi-day-bien": ("HVD", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/KD_HAI VẠN DẶM DƯỚI ĐÁY BIỂN"),
    "sherlock-holmes-nhung-vu-suy-luan-kinh-dien": ("SHK", "07_KE_VII_VAN_CHUONG_VA_NGHE_THUAT/KD_SHERLOCK HOLMES - NHỮNG VỤ SUY LUẬN KINH ĐIỂN"),
    "ba-ga-cung-thuyen": ("BGC", "09_XUONG_KINH_DIEN_SONG_NGU/books/01_ba-ga-cung-thuyen"),
}

PREFIX_TO_SLUG: dict[str, str] = {v[0]: k for k, v in BOOK_STUDIO_MAP.items()}
PREFIX_TO_SLUG.update({"TTD": "cau-lac-bo-tham-tu-dem-khuya"})  # phòng hờ nếu có mã mở rộng

# Thứ tự ưu tiên chiến lược khi xếp hàng đợi Vòng 1 -> Vòng 3
PRIORITY_RANK: dict[str, int] = {
    "mua-cay-thay-la-moi": 1,
    "hat-giong-trong-tung-tieng-noi": 2,
    "chiec-kinh-lup-cua-tri-oc": 3,
    "thanh-am-sac-mau-va-nghe-thuat-song": 4,
    "ban-giao-huong-bon-ty-nam": 5,
    "giai-ma-cac-nen-van-minh": 6,
    "gu-thoi-trang-va-phong-cach": 7,
    "tieu-hat-de-thich-an-vung": 8,
    "den-khuya-doc-truyen-kinh-dien": 9,
    "hai-van-dam-duoi-day-bien": 10,
    "la-co-theu-sau-chu-vang": 11,
    "linh-nam-chich-quai": 12,
    "sherlock-holmes-nhung-vu-suy-luan-kinh-dien": 13,
    "nhung-mai-nha-duoi-cung-bau-troi": 14,
    "nhung-con-duong-noi-the-gioi": 15,
    "luat-choi-cua-xa-hoi-van-minh": 16,
    "mot-ngay-trong-the-gioi-nghe-nghiep": 17,
    "nhung-chiec-cau-giua-chung-ta": 18,
    "la-ban-cua-nguoi-tu-chu": 19,
    "lich-su-ngon-lanh-cua-muoi-tra-va-gia-vi": 20,
    "goc-nho-tinh-tuom-va-doi-tay-tao-tac": 21,
    "binh-tinh-xoay-xo-giua-doi-thuc": 22,
    "phia-sau-vach-dich": 23,
    "nhung-la-thu-tu-khu-vuon-triet-hoc": 24,
    "nhung-con-so-ke-chuyen-dem": 25,
    "nhung-huyen-thoai-thuo-binh-minh": 26,
}

DOCX_CODE_RE = re.compile(r"^\[([A-Za-z0-9]+)-(\d{1,3})\]\s*(.+)\.docx$", re.IGNORECASE)
LEDGER_ROW_RE = re.compile(
    r"^\|\s*(NV-\d+[a-z]?)\s*\|\s*(P\d)\s*\|\s*(\[[^\]]+\])\s*\|\s*(.+?)\s*\|\s*(.*?)\s*\|\s*$"
)
OPEN_LEDGER_STATES = ("[Chờ xử lý]", "[Đang thực hiện]", "[Đang vận hành]", "[Đang triển khai]")


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s or "")


def now_vn() -> datetime.datetime:
    return datetime.datetime.now(TZ_VN)


def parse_iso_vn(iso_str: str | None) -> datetime.datetime | None:
    if not iso_str:
        return None
    try:
        dt = datetime.datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            return dt.replace(tzinfo=TZ_VN)
        return dt.astimezone(TZ_VN)
    except Exception:
        return None


def norm_text(s: str) -> str:
    s = nfc(s).lower()
    s = re.sub(r"[—–\-_:,.;!?()'\"“”‘’/]+", " ", s)
    return " ".join(s.split())


def discover_token_dirs() -> dict[str, str]:
    discovered: dict[str, str] = {}
    if not LITI_ROOT.is_dir():
        return discovered
    try:
        for root, dirs, files in os.walk(LITI_ROOT):
            rel = os.path.relpath(root, LITI_ROOT)
            if rel.count(os.sep) > 2:
                dirs[:] = []
                continue
            for fn in files:
                if fn.startswith(".doimo-studio-") and fn.endswith(".token"):
                    slug = fn[len(".doimo-studio-") : -len(".token")]
                    discovered[slug] = rel
    except OSError:
        pass
    return discovered


def parse_docx_file(path: Path, folder_label: str) -> dict[str, Any] | None:
    name = nfc(path.name)
    if name.startswith("~$") or name.startswith(".") or path.suffix.lower() != ".docx":
        return None
    m = DOCX_CODE_RE.match(name)
    if not m:
        return None
    prefix = m.group(1).upper()
    ep_num_str = m.group(2)
    ep_num = int(ep_num_str)
    tail = m.group(3).strip()
    slug = PREFIX_TO_SLUG.get(prefix)
    # Extract episode title portion after " - "
    parts = [p.strip() for p in tail.split(" - ")]
    ep_title = parts[-1] if parts else tail
    # Also check if filename explicitly mentions Tap XX / Chuong XX / Dem XX
    actual_num = ep_num
    m_inner = re.search(r"(?:Tap|Chuong|Dem)\s+(\d{1,3})", tail, re.IGNORECASE)
    if m_inner:
        actual_num = int(m_inner.group(1))
    return {
        "code": f"{prefix}-{ep_num_str.zfill(2)}",
        "prefix": prefix,
        "codeNum": ep_num,
        "actualNum": actual_num,
        "bookSlug": slug,
        "title": ep_title,
        "rawTail": tail,
        "folder": folder_label,
        "path": str(path),
    }


def scan_docx_folder(base_dir: Path, folder_label: str) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    if not base_dir.is_dir():
        return items
    for p in sorted(base_dir.rglob("*.docx")):
        parsed = parse_docx_file(p, folder_label)
        if parsed:
            items.append(parsed)
    return items


def read_ledger_tasks() -> list[dict[str, str]]:
    if not LEDGER_PATH.is_file():
        return []
    text = nfc(LEDGER_PATH.read_text(encoding="utf-8"))
    tasks = []
    for line in text.splitlines():
        m = LEDGER_ROW_RE.match(line)
        if m:
            code, prio, state, content, note = m.groups()
            clean_content = re.sub(r"\*\*|`", "", content).strip()
            clean_note = re.sub(r"\*\*|`", "", note).strip()
            tasks.append(
                {
                    "code": code,
                    "priority": prio,
                    "state": state,
                    "content": clean_content,
                    "note": clean_note,
                }
            )
    return tasks


def check_noindex() -> bool | None:
    if not LAYOUT_PATH.is_file():
        return None
    txt = LAYOUT_PATH.read_text(encoding="utf-8")
    return bool(re.search(r"robots\s*:\s*\{[^}]*index\s*:\s*false", txt, re.S))


def read_liti_checkpoint() -> dict[str, Any] | None:
    if not LITI_CHECKPOINT_JSON.is_file():
        return None
    try:
        return json.loads(LITI_CHECKPOINT_JSON.read_text(encoding="utf-8"))
    except Exception:
        return None


def build_state() -> dict[str, Any]:
    db = json.loads(DB_PATH.read_text(encoding="utf-8"))
    token_dirs = discover_token_dirs()

    books = [b for b in db.get("books", []) if not b.get("deletedAt")]
    parts = db.get("parts", [])
    episodes = [e for e in db.get("episodes", []) if not e.get("deletedAt")]
    tracks = db.get("audioTracks", [])
    ingest_logs = db.get("ingestLogs", [])

    tracks_by_ep: dict[str, list[dict[str, Any]]] = {}
    for tr in tracks:
        tracks_by_ep.setdefault(tr["episodeId"], []).append(tr)

    parts_by_book: dict[str, list[dict[str, Any]]] = {}
    for p in sorted(parts, key=lambda x: x.get("sortOrder", 0)):
        parts_by_book.setdefault(p["bookId"], []).append(p)

    eps_by_book: dict[str, list[dict[str, Any]]] = {}
    for e in sorted(episodes, key=lambda x: x.get("sortOrder", 0)):
        eps_by_book.setdefault(e["bookId"], []).append(e)

    book_by_slug = {b["slug"]: b for b in books}

    # Scan BAN_DUYET_DOI_MO & LITI staging
    approved_docs = scan_docx_folder(BAN_DUYET_ROOT / "03_DA_DUYET_CHOT_GOC", "03_DA_DUYET_CHOT_GOC")
    pending_docs = scan_docx_folder(BAN_DUYET_ROOT / "01_CHO_DUYET", "01_CHO_DUYET")
    fix_docs = scan_docx_folder(BAN_DUYET_ROOT / "02_CAN_SUA", "02_CAN_SUA")
    staged_docs = scan_docx_folder(LITI_STAGING_KE7, "hang_doi_ke_tiep_ke_vii_cho_duyet")

    def match_episode_on_shelf(slug: str | None, item: dict[str, Any]) -> tuple[bool, bool, str]:
        """Trả về (exists_on_shelf, has_audio_on_shelf, matched_title)."""
        if not slug or slug not in book_by_slug:
            return (False, False, "")
        b = book_by_slug[slug]
        beps = [e for e in eps_by_book.get(b["id"], []) if e.get("status") == "published"]
        for e in beps:
            so = e.get("sortOrder")
            ec_str = str(e.get("episodeCode") or "").strip()
            ec_num = int(ec_str) if ec_str.isdigit() else None
            if so in (item["codeNum"], item["actualNum"]) or ec_num in (item["codeNum"], item["actualNum"]):
                has_a = bool(tracks_by_ep.get(e["id"]))
                return (True, has_a, nfc(e.get("title", "")))
        # Fallback fuzzy check on Vietnamese ascii-ish words
        return (False, False, "")

    # Classify books & docs
    ready_approved: list[dict[str, Any]] = []
    pending_new: list[dict[str, Any]] = []
    pending_upgrades: list[dict[str, Any]] = []
    staged_new: list[dict[str, Any]] = []

    seen_keys: set[tuple[str, int]] = set()

    for doc in approved_docs:
        slug = doc.get("bookSlug")
        exists, has_audio, shelf_title = match_episode_on_shelf(slug, doc)
        doc["existsOnShelf"] = exists
        doc["hasAudioOnShelf"] = has_audio
        doc["shelfTitle"] = shelf_title
        if not has_audio:
            key = (slug or doc["prefix"], doc["actualNum"])
            if key not in seen_keys:
                seen_keys.add(key)
                ready_approved.append(doc)

    for doc in pending_docs:
        slug = doc.get("bookSlug")
        exists, has_audio, shelf_title = match_episode_on_shelf(slug, doc)
        doc["existsOnShelf"] = exists
        doc["hasAudioOnShelf"] = has_audio
        doc["shelfTitle"] = shelf_title
        if exists and has_audio:
            pending_upgrades.append(doc)
        else:
            key = (slug or doc["prefix"], doc["actualNum"])
            if key not in seen_keys:
                seen_keys.add(key)
                pending_new.append(doc)

    for doc in staged_docs:
        slug = doc.get("bookSlug")
        exists, has_audio, shelf_title = match_episode_on_shelf(slug, doc)
        doc["existsOnShelf"] = exists
        doc["hasAudioOnShelf"] = has_audio
        doc["shelfTitle"] = shelf_title
        if not has_audio:
            key = (slug or doc["prefix"], doc["actualNum"])
            if key not in seen_keys:
                seen_keys.add(key)
                staged_new.append(doc)

    # Book summaries
    book_stats: list[dict[str, Any]] = []
    for b in books:
        slug = b["slug"]
        beps = [e for e in eps_by_book.get(b["id"], []) if e.get("status") == "published"]
        aeps = [e for e in beps if tracks_by_ep.get(e["id"])]
        main_aeps = [e for e in aeps if (e.get("sortOrder") or 0) >= 1]
        planned_all: list[dict[str, Any]] = []
        for p in parts_by_book.get(b["id"], []):
            for pe in p.get("plannedEpisodes") or []:
                planned_all.append(pe)

        prefix, rel_dir = BOOK_STUDIO_MAP.get(slug, (slug[:4].upper(), token_dirs.get(slug, "")))
        if not rel_dir and slug in token_dirs:
            rel_dir = token_dirs[slug]

        km = b.get("knowledgeMeta") or {}
        book_stats.append(
            {
                "id": b["id"],
                "slug": slug,
                "title": nfc(b["title"]),
                "prefix": prefix,
                "studioDir": str(LITI_ROOT / rel_dir) if rel_dir else "",
                "primaryPillar": nfc(km.get("primaryPillar", "")),
                "primaryLine": nfc(km.get("primaryLine", "")),
                "pubCount": len(beps),
                "audioCount": len(aeps),
                "mainAudioCount": len(main_aeps),
                "episodes": beps,
                "plannedEpisodes": planned_all,
            }
        )

    # Build Master Queue (Ordered by Wave & Priority)
    master_queue: list[dict[str, Any]] = []

    # Helper to compute studio info
    stat_by_slug = {bs["slug"]: bs for bs in book_stats}

    # Tier 1: Ready approved (03_DA_DUYET_CHOT_GOC) without Audio on shelf
    # Prioritize books with 0 audio first, then sortOrder >= 1 before sortOrder == 0
    def ready_sort_key(d: dict[str, Any]) -> tuple[int, int, int, int]:
        bs = stat_by_slug.get(d["bookSlug"] or "", {})
        ac = bs.get("audioCount", 99)
        is_zero = 1 if d["actualNum"] == 0 else 0
        pr = PRIORITY_RANK.get(d["bookSlug"] or "", 50)
        return (0 if ac == 0 else 1, is_zero, pr, d["actualNum"])

    for d in sorted(ready_approved, key=ready_sort_key):
        bs = stat_by_slug.get(d["bookSlug"] or "", {})
        master_queue.append(
            {
                "stage": "SAN_SANG_THU_VA_LEN_KE",
                "wave": 1 if bs.get("audioCount", 0) == 0 else max(2, bs.get("audioCount", 0) + 1),
                "code": d["code"],
                "epNum": d["actualNum"],
                "bookSlug": d["bookSlug"],
                "bookTitle": bs.get("title", d["bookSlug"]),
                "episodeTitle": d["shelfTitle"] or d["title"],
                "studioDir": bs.get("studioDir", ""),
                "sourceNote": "Đã duyệt trong 03_DA_DUYET_CHOT_GOC",
                "actionNeeded": "Thu âm 48kHz (nếu chưa có) & nộp ./guibai lên kệ ngay",
            }
        )

    # Tier 2: Pending in 01_CHO_DUYET (new episodes)
    for d in sorted(pending_new, key=lambda x: (PRIORITY_RANK.get(x["bookSlug"] or "", 50), x["actualNum"])):
        bs = stat_by_slug.get(d["bookSlug"] or "", {})
        master_queue.append(
            {
                "stage": "CHO_CHU_THU_VIEN_DUYET",
                "wave": 1 if bs.get("audioCount", 0) == 0 else 2,
                "code": d["code"],
                "epNum": d["actualNum"],
                "bookSlug": d["bookSlug"],
                "bookTitle": bs.get("title", d["bookSlug"]),
                "episodeTitle": d["title"],
                "studioDir": bs.get("studioDir", ""),
                "sourceNote": "Đang nằm trong BAN_DUYET_DOI_MO/01_CHO_DUYET",
                "actionNeeded": "Chủ thư viện duyệt .docx -> Xưởng thu âm 48kHz & nộp ./guibai",
            }
        )

    # Tier 3: Staged at hang_doi_ke_tiep_ke_vii_cho_duyet
    for d in sorted(staged_new, key=lambda x: (PRIORITY_RANK.get(x["bookSlug"] or "", 50), x["actualNum"])):
        bs = stat_by_slug.get(d["bookSlug"] or "", {})
        master_queue.append(
            {
                "stage": "CHO_NAP_VAO_BAN_DUYET",
                "wave": 1 if bs.get("audioCount", 0) == 0 else 2,
                "code": d["code"],
                "epNum": d["actualNum"],
                "bookSlug": d["bookSlug"],
                "bookTitle": bs.get("title", d["bookSlug"]),
                "episodeTitle": d["title"],
                "studioDir": bs.get("studioDir", ""),
                "sourceNote": "Đã soạn xong ở hàng đợi ngoài khay Kệ VII",
                "actionNeeded": "Đẩy vào 01_CHO_DUYET -> Duyệt -> Thu âm 48kHz & ./guibai",
            }
        )

    # Tier 4: Remaining books to reach Wave 1 (1 audio), Wave 2 (2 audios), Wave 3 (3 audios)
    # Track how many episodes each book already has on shelf OR queued in Tiers 1-3
    projected_by_slug: dict[str, set[int]] = {}
    for bs in book_stats:
        s_nums: set[int] = set()
        for e in bs["episodes"]:
            if tracks_by_ep.get(e["id"]):
                so = e.get("sortOrder")
                if so is not None:
                    s_nums.add(int(so))
        projected_by_slug[bs["slug"]] = s_nums

    for item in master_queue:
        slug = item["bookSlug"]
        if slug:
            projected_by_slug.setdefault(slug, set()).add(int(item["epNum"]))

    def pick_next_planned(bs: dict[str, Any], prefer_nonzero: bool = True) -> tuple[int, str]:
        slug = bs["slug"]
        used = projected_by_slug.get(slug, set())
        candidates: list[tuple[int, str]] = []
        for idx, pe in enumerate(bs["plannedEpisodes"]):
            c_str = str(pe.get("code") or "").strip()
            num = int(c_str) if c_str.isdigit() else (idx + 1)
            if num in used:
                continue
            candidates.append((num, nfc(pe.get("title", f"Tập {num:02d}"))))
        if prefer_nonzero:
            for num, ti in candidates:
                if num >= 1:
                    return num, ti
        if candidates:
            return candidates[0]
        next_n = max(used) + 1 if used else 1
        return next_n, f"Tập {next_n:02d} (theo đề cương bộ sách)"

    ordered_books = sorted(book_stats, key=lambda bs: (PRIORITY_RANK.get(bs["slug"], 50), bs["slug"]))

    # Wave 1, Wave 2, Wave 3, Wave 4 fill (bảo đảm hàng đợi không bao giờ cạn sau Vòng 3)
    for target_wave in (1, 2, 3, 4):
        for bs in ordered_books:
            slug = bs["slug"]
            have = len(projected_by_slug.get(slug, set()))
            while have < target_wave:
                num, title = pick_next_planned(bs, prefer_nonzero=True)
                projected_by_slug.setdefault(slug, set()).add(num)
                have += 1
                master_queue.append(
                    {
                        "stage": "DAT_HANG_XUONG_SOAN_MOI",
                        "wave": target_wave,
                        "code": f"{bs['prefix']}-{num:02d}",
                        "epNum": num,
                        "bookSlug": slug,
                        "bookTitle": bs["title"],
                        "episodeTitle": title,
                        "studioDir": bs["studioDir"],
                        "sourceNote": f"Vòng {target_wave} (từ đề cương + GT_100)",
                        "actionNeeded": "Viết mới (GT_100 + 3 vòng CD_002 + CD_014) -> Nộp .docx vào 01_CHO_DUYET",
                    }
                )

    published_eps = [e for e in episodes if e.get("status") == "published"]
    audio_eps = [e for e in published_eps if tracks_by_ep.get(e["id"])]
    text_only_eps = [e for e in published_eps if not tracks_by_ep.get(e["id"])]
    draft_eps = [e for e in episodes if e.get("status") != "published"]
    books_with_audio = sum(1 for bs in book_stats if bs["audioCount"] > 0)
    books_with_3plus = sum(1 for bs in book_stats if bs["audioCount"] >= 3)

    voice_profiles_by_id = {vp["id"]: vp for vp in db.get("voiceProfiles", [])}
    voice_retake_orders = audit_voice_compliance(
        published_eps, tracks_by_ep, voice_profiles_by_id, book_by_slug, books
    )

    return {
        "db": db,
        "books": book_stats,
        "totalBooks": len(book_stats),
        "booksWithAudio": books_with_audio,
        "booksWith3Plus": books_with_3plus,
        "publishedEpisodes": len(published_eps),
        "audioEpisodes": len(audio_eps),
        "textOnlyEpisodes": len(text_only_eps),
        "draftEpisodes": len(draft_eps),
        "totalAudioTracks": len(tracks),
        "noindexOn": check_noindex(),
        "readyApproved": ready_approved,
        "pendingNew": pending_new,
        "pendingUpgrades": pending_upgrades,
        "fixDocs": fix_docs,
        "stagedNew": staged_new,
        "masterQueue": master_queue,
        "voiceRetakeOrders": voice_retake_orders,
        "ingestLogs": ingest_logs,
        "ledgerTasks": read_ledger_tasks(),
        "litiCheckpoint": read_liti_checkpoint(),
    }


def audit_voice_compliance(
    published_eps: list[dict[str, Any]],
    tracks_by_ep: dict[str, list[dict[str, Any]]],
    voice_profiles_by_id: dict[str, dict[str, Any]],
    book_by_slug: dict[str, dict[str, Any]],
    books: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Phát hiện mọi bản thu Tiếng Việt trên kệ chưa thuộc cặp giọng chuẩn CD_015 (Thiền Tâm Đức & Mỹ Duyên)."""
    book_by_id = {b["id"]: b for b in books}
    retakes: list[dict[str, Any]] = []

    for ep in sorted(published_eps, key=lambda x: (x.get("bookId", ""), x.get("sortOrder", 0))):
        ep_tracks = tracks_by_ep.get(ep["id"], [])
        if not ep_tracks:
            continue
        b = book_by_id.get(ep.get("bookId", ""), {})
        slug = b.get("slug", "")
        prefix, rel_dir = BOOK_STUDIO_MAP.get(slug, (slug[:4].upper(), ""))
        studio_dir = str(LITI_ROOT / rel_dir) if rel_dir else ""

        valid_keys: list[str] = []
        invalid_tracks: list[dict[str, Any]] = []
        for tr in ep_tracks:
            vp = voice_profiles_by_id.get(tr.get("voiceProfileId", ""), {})
            raw_vk = str(vp.get("voiceKey") or tr.get("voiceProfileId") or "").strip()
            norm_vk = raw_vk.lower().replace("-", "_")
            if norm_vk in ALLOWED_CD015_VOICES:
                valid_keys.append(norm_vk)
            else:
                invalid_tracks.append(
                    {
                        "voiceKey": raw_vk,
                        "narratorName": nfc(vp.get("narratorName") or vp.get("displayName") or raw_vk),
                        "audioUrl": tr.get("audioUrl", ""),
                    }
                )

        if not invalid_tracks:
            continue

        ep_code = str(ep.get("episodeCode") or f"{int(ep.get('sortOrder') or 0):02d}")
        inv_first = invalid_tracks[0]["voiceKey"].lower().replace("-", "_")
        if "female" in inv_first or "quynh" in inv_first:
            target_vk = "female_my_duyen"
            target_name = "Mỹ Duyên"
        else:
            target_vk = "male_thien_tam_duc"
            target_name = "Thiền Tâm Đức"

        mode_note = (
            f"Giữ bản {valid_keys[0]}, thu lại bản {target_name} ({target_vk}) thay {', '.join(x['narratorName'] for x in invalid_tracks)}"
            if valid_keys
            else f"Thu mới 48kHz (1.0x) bằng giọng {target_name} ({target_vk}) thay {', '.join(x['narratorName'] for x in invalid_tracks)}"
        )

        retakes.append(
            {
                "code": f"{prefix}-{ep_code.zfill(2)}",
                "episodeCode": ep_code,
                "bookSlug": slug,
                "bookTitle": nfc(b.get("title", slug)),
                "episodeTitle": nfc(ep.get("title", "")),
                "studioDir": studio_dir,
                "invalidTracks": invalid_tracks,
                "existingValidVoices": valid_keys,
                "targetVoiceKey": target_vk,
                "targetVoiceName": target_name,
                "instruction": f"{mode_note}; nộp qua ./guibai --replace-audio",
            }
        )

    return retakes


def schedule_days(state: dict[str, Any], start_date: datetime.date, days: int, kpi: int) -> list[dict[str, Any]]:
    queue = list(state["masterQueue"])
    result: list[dict[str, Any]] = []
    idx = 0
    books_having_audio = {bs["slug"] for bs in state["books"] if bs["audioCount"] > 0}
    cum_audio_eps = state["audioEpisodes"]

    for d_offset in range(days):
        cur_date = start_date + datetime.timedelta(days=d_offset)
        # Ngày đầu tiên nếu có sẵn > kpi tập đã duyệt trong 03_DA_DUYET_CHOT_GOC (ví dụ 12 tập), gom trọn cho sạch
        if d_offset == 0:
            ready_count = sum(1 for x in queue[idx:] if x["stage"] == "SAN_SANG_THU_VA_LEN_KE")
            take = max(kpi, min(ready_count, kpi + 2))
        else:
            take = kpi
        batch = queue[idx : idx + take]
        idx += len(batch)
        if not batch:
            break
        for item in batch:
            if item["bookSlug"]:
                books_having_audio.add(item["bookSlug"])
        cum_audio_eps += len(batch)
        result.append(
            {
                "date": cur_date.isoformat(),
                "dateVi": cur_date.strftime("%d/%m/%Y"),
                "items": batch,
                "count": len(batch),
                "projectedBooksWithAudio": len(books_having_audio),
                "projectedAudioEpisodes": cum_audio_eps,
            }
        )
    return result


def get_day_activity(state: dict[str, Any], target_date: datetime.date) -> dict[str, Any]:
    new_eps: list[dict[str, Any]] = []
    other_logs: list[dict[str, Any]] = []
    seen_ep_keys: set[tuple[str, str]] = set()
    for lg in sorted(state["ingestLogs"], key=lambda x: x.get("timestamp") or ""):
        dt = parse_iso_vn(lg.get("timestamp"))
        if not dt or dt.date() != target_date:
            continue
        code = str(lg.get("episodeCode") or "")
        slug = str(lg.get("bookSlug") or "")
        action = str(lg.get("actionType") or "")
        if code.upper() == "COVER" or action not in ("created", "updated"):
            other_logs.append({"time": dt.strftime("%H:%M"), **lg})
            continue
        # Chỉ tính là tập mới lên kệ khi action=created (hoặc cập nhật bổ sung bản thu lần đầu cho tập mới)
        if action == "created":
            k = (slug, code)
            if k not in seen_ep_keys:
                seen_ep_keys.add(k)
                new_eps.append({"time": dt.strftime("%H:%M"), **lg})
        else:
            other_logs.append({"time": dt.strftime("%H:%M"), **lg})

    # Also check tasks marked [Hoàn tất YYYY-MM-DD] on target_date
    done_today = [
        t for t in state["ledgerTasks"] if f"[Hoàn tất {target_date.isoformat()}]" in t["state"]
    ]
    return {"newEpisodes": new_eps, "otherLogs": other_logs, "doneTasks": done_today}


def format_plan_text(state: dict[str, Any], days_plan: list[dict[str, Any]], kpi: int) -> str:
    lines = [
        f"KẾ HOẠCH LÊN KỆ THƯ VIỆN ĐỒI MƠ (>= {kpi} TẬP MỚI/NGÀY) — {now_vn().strftime('%d/%m/%Y %H:%M')}",
        "=" * 76,
        f"- Hiện trạng kệ: {state['booksWithAudio']}/{state['totalBooks']} bộ đã có Audio · "
        f"{state['audioEpisodes']} tập có Audio ({state['totalAudioTracks']} bản thu 48kHz) · "
        f"{state['textOnlyEpisodes']} tập chữ chưa Audio · {state['booksWith3Plus']}/{state['totalBooks']} bộ đạt >= 3 tập.",
        f"- Kho đã duyệt sẵn trong 03_DA_DUYET_CHOT_GOC chưa có Audio: {len(state['readyApproved'])} tập.",
        f"- Khay 01_CHO_DUYET: {len(state['pendingNew'])} tập mới chờ duyệt + {len(state['pendingUpgrades'])} bản nâng cấp tập cũ.",
        f"- Hàng đợi ngoài khay (Kệ VII): {len(state['stagedNew'])} tập.",
        f"- Kiểm toán Giọng đọc CD_015 (Thiền Tâm Đức & Mỹ Duyên): còn {len(state['voiceRetakeOrders'])} bản thu lệch giọng cần thu lại (--replace-audio).",
        "",
    ]
    if state["voiceRetakeOrders"]:
        lines.append("DANH SÁCH BẢN THU CẦN THU LẠI CHUẨN CD_015 (GIAO VỀ XƯỞNG):")
        for vr in state["voiceRetakeOrders"]:
            lines.append(f"  - [{vr['code']}] {vr['bookTitle']} — {vr['episodeTitle']} -> {vr['instruction']}")
        lines.append("")
    for idx, day in enumerate(days_plan, 1):
        lines.append(
            f"NGÀY {idx:02d} ({day['dateVi']}) — Mục tiêu: {day['count']} tập mới | "
            f"Lũy kế cuối ngày: {day['projectedBooksWithAudio']}/{state['totalBooks']} bộ có Audio · {day['projectedAudioEpisodes']} tập"
        )
        for item in day["items"]:
            lines.append(
                f"  - [{item['code']}] {item['bookTitle']} — {item['episodeTitle']} "
                f"({item['sourceNote']})"
            )
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def format_morning_report(
    state: dict[str, Any], target_date: datetime.date, kpi: int
) -> tuple[str, list[dict[str, Any]], list[dict[str, Any]]]:
    days_plan = schedule_days(state, target_date, days=3, kpi=kpi)
    today_items = days_plan[0]["items"] if days_plan else []
    tomorrow_items = days_plan[1]["items"] if len(days_plan) > 1 else []

    # Lệnh đặt hàng viết mới gối đầu: lấy từ masterQueue các mục DAT_HANG_XUONG_SOAN_MOI (hoặc CHO_NAP_VAO_BAN_DUYET)
    order_items = [
        x
        for x in state["masterQueue"]
        if x["stage"] in ("CHO_NAP_VAO_BAN_DUYET", "DAT_HANG_XUONG_SOAN_MOI")
    ][:12]

    yesterday = target_date - datetime.timedelta(days=1)
    y_act = get_day_activity(state, yesterday)
    t_act = get_day_activity(state, target_date)

    open_p0 = [t for t in state["ledgerTasks"] if t["priority"] == "P0" and t["state"] in OPEN_LEDGER_STATES]
    open_p1 = [t for t in state["ledgerTasks"] if t["priority"] == "P1" and t["state"] in OPEN_LEDGER_STATES]

    liti_cp = state.get("litiCheckpoint") or {}
    liti_line = (
        f"{liti_cp.get('total_episodes_prepared', '?')}/{liti_cp.get('total_episodes_planned', '?')} tập "
        f"({liti_cp.get('progress_percent', '?')}%, {liti_cp.get('readiness_gate', '')})"
        if liti_cp
        else "Chưa đọc được tệp checkpoint"
    )

    ni = state["noindexOn"]
    ni_str = "Đang bật noindex (Lưu hành gia đình)" if ni else "CẢNH BÁO: Đã tắt noindex"

    lines = [
        f"# GIAO BAN BUỔI SÁNG & LỆNH CHỈ HUY ĐẶT HÀNG — THƯ VIỆN ĐỒI MƠ ({target_date.strftime('%d/%m/%Y')})",
        "",
        f"- **Thời điểm lập báo cáo:** `{now_vn().strftime('%Y-%m-%d %H:%M')} (GMT+7)`",
        f"- **Chế độ lưu hành:** {ni_str} · Tập nháp chờ duyệt trên `/admin`: `{state['draftEpisodes']}`",
        "",
        "## A. Bức tranh Tồn kho Đầu ngày",
        f"- **Bộ sách đã có Audio:** `{state['booksWithAudio']} / {state['totalBooks']}` bộ (đạt mốc >= 3 tập Showcase: `{state['booksWith3Plus']} / {state['totalBooks']}` bộ).",
        f"- **Tổng tập trên kệ:** `{state['publishedEpisodes']}` tập (`{state['audioEpisodes']}` tập đã có Audio `48kHz` · `{state['totalAudioTracks']}` bản thu · `{state['textOnlyEpisodes']}` tập mới chỉ có chữ).",
        f"- **Thành quả 24h vừa qua:** Ngày `{yesterday.strftime('%d/%m')}` lên kệ **`{len(y_act['newEpisodes'])}`** tập mới; rạng sáng `{target_date.strftime('%d/%m')}` đã lên thêm **`{len(t_act['newEpisodes'])}`** tập.",
        f"- **Kiểm toán Giọng đọc `CD_015`:** `{len(state['voiceRetakeOrders'])}` tập còn bản thu ngoài cặp chuẩn *Thiền Tâm Đức* / *Mỹ Duyên*.",
        f"- **Tiến độ tiền kỳ `GT_100` tại Nhà máy `SÁCH NÓI LITI`:** `{liti_line}`.",
        "",
        f"## B. Chỉ tiêu Lên kệ Hôm nay (`>= {kpi}` Tập Mới Phải Đưa Lên Trang Thư Viện)",
        f"Danh sách `{len(today_items)}` tập ưu tiên thu âm `48kHz` & nộp `./guibai` trong ngày `{target_date.strftime('%d/%m/%Y')}`:",
        "",
    ]

    for idx, item in enumerate(today_items, 1):
        lines.append(
            f"{idx:02d}. **`[{item['code']}]`** **{item['bookTitle']}** — {item['episodeTitle']}  \n"
            f"    - Trạng thái nguồn: {item['sourceNote']} -> *{item['actionNeeded']}*"
        )

    lines.extend(
        [
            "",
            "## C. Việc Cần Chủ Thư Viện Quyết Nhanh Hôm Nay",
            f"1. **Bàn Duyệt `BAN_DUYET_DOI_MO/01_CHO_DUYET/`:** Hiện có **`{len(state['pendingNew'])}` tập mới** và **`{len(state['pendingUpgrades'])}` bản nâng cấp tập cũ** (cần duyệt ngay `{len(state['pendingNew'])}` tập mới để mở thông luồng `10` tập ngày mai `{ (target_date + datetime.timedelta(days=1)).strftime('%d/%m') }`):",
        ]
    )
    if state["pendingNew"]:
        codes = ", ".join(f"`{d['code']}`" for d in state["pendingNew"])
        lines.append(f"   - Tập mới chờ duyệt: {codes}")
    else:
        lines.append("   - Khay tập mới hiện đang trống `0` file.")
    if state["pendingUpgrades"]:
        ucodes = ", ".join(f"`{d['code']}`" for d in state["pendingUpgrades"])
        lines.append(
            f"   - Lưu ý tách hạn ngạch: Có {len(state['pendingUpgrades'])} file nâng cấp tập cũ ({ucodes}) đang nằm chung trong `01_CHO_DUYET/` — đề nghị tách riêng hạn mức để không chiếm chỗ tập mới."
        )

    lines.append(f"2. **Đầu việc Ưu tiên Cao (`P0`) đang mở ({len(open_p0)} việc) & Quản trị (`P1`) ({len(open_p1)} việc):**")
    for t in open_p0:
        short_c = t["content"][:135].rstrip() + ("..." if len(t["content"]) > 135 else "")
        lines.append(f"   - **`{t['code']}`** `{t['state']}` {short_c}")

    lines.extend(
        [
            "",
            "## D. Lệnh Chỉ Huy Đặt Hàng Liên Xưởng (Gối Đầu Cho Ngày Mai)",
            f"Phát lệnh sang Nhà máy `SÁCH NÓI LITI` hoàn tất quy trình `GT_100` -> `3 vòng điểm mù CD_002` -> `CD_014` và đẩy `.docx` lên `BAN_DUYET_DOI_MO/01_CHO_DUYET/` cho `{len(order_items)}` tập kế tiếp:",
            "",
            "| STT | Mã tập | Bộ sách (`bookSlug`) | Tên tập đặt hàng | Thư mục Xưởng thực thi |",
            "| :-: | :-: | :--- | :--- | :--- |",
        ]
    )
    for idx, item in enumerate(order_items, 1):
        lines.append(
            f"| {idx:02d} | `{item['code']}` | **{item['bookTitle']}** (`{item['bookSlug']}`) | {item['episodeTitle']} | `{item['studioDir']}` |"
        )

    if tomorrow_items:
        lines.extend(["", f"*(Dự kiến ca lên kệ ngày mai `{ (target_date + datetime.timedelta(days=1)).strftime('%d/%m/%Y') }`: {len(tomorrow_items)} tập, dẫn đầu bởi {', '.join(x['code'] for x in tomorrow_items[:5])}...)*"])

    if state["voiceRetakeOrders"]:
        lines.extend(
            [
                "",
                f"## E. Lệnh Thu Lại Chuẩn Giọng Đọc `CD_015` (`{len(state['voiceRetakeOrders'])}` Tập Lệch Giọng Trên Kệ)",
                "Giao các Xưởng phụ trách thu lại `48kHz (1.0x)` đúng cặp giọng **Thiền Tâm Đức** / **Mỹ Duyên** và nộp thay thế bằng `./guibai --replace-audio`:",
                "",
                "| STT | Mã tập | Bộ sách | Giọng hiện tại cần bỏ | Chỉ đạo thu lại cho Xưởng |",
                "| :-: | :-: | :--- | :--- | :--- |",
            ]
        )
        for idx, vr in enumerate(state["voiceRetakeOrders"], 1):
            old_v = ", ".join(x["narratorName"] for x in vr["invalidTracks"])
            lines.append(
                f"| {idx:02d} | `{vr['code']}` | **{vr['bookTitle']}** (`{vr['bookSlug']}`) | {old_v} | {vr['instruction']} (`{vr['studioDir']}`) |"
            )

    return "\n".join(lines) + "\n", today_items, order_items


def format_evening_report(state: dict[str, Any], target_date: datetime.date, kpi: int) -> str:
    act = get_day_activity(state, target_date)
    new_eps = act["newEpisodes"]
    other_logs = act["otherLogs"]
    done_tasks = act["doneTasks"]

    achieved = len(new_eps)
    if achieved >= kpi:
        kpi_verdict = f"ĐẠT & VƯỢT CHỈ TIÊU ({achieved}/{kpi} tập mới)"
    elif achieved > 0:
        kpi_verdict = f"CHƯA ĐẠT CHỈ TIÊU ({achieved}/{kpi} tập mới — thiếu {kpi - achieved} tập)"
    else:
        kpi_verdict = f"CHƯA CÓ TẬP MỚI LÊN KỆ TRONG NGÀY ({achieved}/{kpi})"

    tomorrow = target_date + datetime.timedelta(days=1)
    days_plan = schedule_days(state, tomorrow, days=2, kpi=kpi)
    tomorrow_items = days_plan[0]["items"] if days_plan else []

    ready_cnt = len(state["readyApproved"])
    reserve_warn = (
        f"CẢNH BÁO THIẾU NGUỒN ĐÃ DUYỆT: Hiện chỉ còn {ready_cnt}/{kpi} tập sẵn sàng trong 03_DA_DUYET_CHOT_GOC cho ngày mai!"
        if ready_cnt < kpi
        else f"Đủ đệm an toàn: Hiện có {ready_cnt} tập đã duyệt sẵn trong 03_DA_DUYET_CHOT_GOC chưa lên kệ."
    )

    lines = [
        f"# BÁO CÁO TỔNG KẾT CUỐI NGÀY & KẾ HOẠCH NGÀY MAI — THƯ VIỆN ĐỒI MƠ ({target_date.strftime('%d/%m/%Y')})",
        "",
        f"- **Thời điểm đối soát:** `{now_vn().strftime('%Y-%m-%d %H:%M')} (GMT+7)`",
        f"- **Kết quả KPI lên kệ trong ngày:** **{kpi_verdict}**",
        "",
        f"## 1. Hôm nay (`{target_date.strftime('%d/%m/%Y')}`) Đã Làm Được Những Việc Gì?",
        f"- **Tập mới đưa lên kệ trong ngày:** `{achieved}` tập",
    ]
    if new_eps:
        for idx, lg in enumerate(new_eps, 1):
            lines.append(
                f"  {idx:02d}. `{lg['time']}` · `{lg.get('bookSlug')}` Tập `{lg.get('episodeCode')}` — {lg.get('title')}"
            )
    else:
        lines.append("  - Chưa ghi nhận tập mới tạo lên kệ trong khung ngày này.")

    if other_logs:
        lines.append(f"- **Các cập nhật khác (bìa, bổ sung audio, chỉnh sửa) trong ngày:** `{len(other_logs)}` lượt")
        for lg in other_logs[:10]:
            lines.append(
                f"  - `{lg['time']}` · `{lg.get('bookSlug')}` `{lg.get('episodeCode')}` — {lg.get('title')}"
            )
        if len(other_logs) > 10:
            lines.append(f"  - *(và {len(other_logs) - 10} lượt cập nhật khác)*")

    if done_tasks:
        lines.append("- **Đầu việc trong Sổ Nhắc Việc hoàn tất trong ngày:**")
        for t in done_tasks:
            lines.append(f"  - `{t['code']}`: {t['content'][:130]}")

    lines.extend(
        [
            "",
            "## 2. Kiểm Tra Tồn Kho & Nút Thắt Cho Ngày Mai",
            "- **Tình trạng đệm an toàn:** " + reserve_warn,
            f"- **Kiểm toán Giọng đọc `CD_015`:** `{len(state['voiceRetakeOrders'])}` bản thu lệch giọng còn tồn trên kệ.",
            f"- **Số bộ sách đã có Audio trên Web:** `{state['booksWithAudio']} / {state['totalBooks']}` bộ (`{state['audioEpisodes']}` tập có Audio).",
            f"- **Khay chờ Chủ thư viện duyệt (`01_CHO_DUYET`):** `{len(state['pendingNew'])}` tập mới + `{len(state['pendingUpgrades'])}` bản nâng cấp tập cũ.",
            "",
            f"## 3. Ngày Mai (`{tomorrow.strftime('%d/%m/%Y')}`) Phải Làm Gì & Đưa Những Tập Nào Lên Kệ?",
            f"Danh sách `{len(tomorrow_items)}` tập mục tiêu phải đưa lên kệ vào ngày `{tomorrow.strftime('%d/%m/%Y')}`:",
            "",
        ]
    )
    for idx, item in enumerate(tomorrow_items, 1):
        lines.append(
            f"{idx:02d}. **`[{item['code']}]`** **{item['bookTitle']}** — {item['episodeTitle']} "
            f"*({item['sourceNote']})*"
        )

    if state["pendingNew"]:
        lines.extend(
            [
                "",
                "**Việc cần Chủ thư viện xử lý đầu giờ sáng mai:**",
                f"- Duyệt `{len(state['pendingNew'])}` bản thảo mới đang nằm trong `BAN_DUYET_DOI_MO/01_CHO_DUYET/`: "
                + ", ".join(f"`{d['code']}`" for d in state["pendingNew"])
                + ".",
            ]
        )

    return "\n".join(lines) + "\n"


def write_order_artifacts(
    target_date: datetime.date,
    report_md: str,
    today_items: list[dict[str, Any]],
    order_items: list[dict[str, Any]],
    state: dict[str, Any],
) -> list[str]:
    written: list[str] = []
    date_iso = target_date.isoformat()

    if BAN_DUYET_ROOT.is_dir():
        BAN_DUYET_REPORTS_DIR.mkdir(parents=True, exist_ok=True)
        gb_path = BAN_DUYET_REPORTS_DIR / f"GIAO_BAN_SANG_{date_iso}.md"
        gb_path.write_text(nfc(report_md), encoding="utf-8")
        written.append(str(gb_path))

    if LITI_DISPATCH_DIR.is_dir():
        LITI_ORDERS_DIR.mkdir(parents=True, exist_ok=True)
        md_path = LITI_ORDERS_DIR / f"LENH_DAT_HANG_NGAY_{date_iso}.md"
        md_path.write_text(nfc(report_md), encoding="utf-8")
        written.append(str(md_path))

        cmd_payload = {
            "issuedAt": now_vn().isoformat(),
            "targetDate": date_iso,
            "dailyKpiNewEpisodes": max(10, len(today_items)),
            "librarySnapshot": {
                "totalBooks": state["totalBooks"],
                "booksWithAudio": state["booksWithAudio"],
                "booksWith3Plus": state["booksWith3Plus"],
                "publishedEpisodes": state["publishedEpisodes"],
                "audioEpisodes": state["audioEpisodes"],
            },
            "todayPublishTargets": [
                {
                    "code": x["code"],
                    "bookSlug": x["bookSlug"],
                    "bookTitle": x["bookTitle"],
                    "episodeTitle": x["episodeTitle"],
                    "studioDir": x["studioDir"],
                    "stage": x["stage"],
                }
                for x in today_items
            ],
            "voiceRetakeOrders": state["voiceRetakeOrders"],
            "nextManuscriptOrders": [
                {
                    "code": x["code"],
                    "bookSlug": x["bookSlug"],
                    "bookTitle": x["bookTitle"],
                    "episodeTitle": x["episodeTitle"],
                    "studioDir": x["studioDir"],
                    "wave": x["wave"],
                }
                for x in order_items
            ],
            "trayQuotaRecommendation": {
                "newEpisodesQuota": 15,
                "existingUpgradesQuota": 5,
                "totalMaxFiles": 20,
            },
        }
        json_path = LITI_ORDERS_DIR / "LENH_CHI_HUY_HIEN_HANH.json"
        json_path.write_text(json.dumps(cmd_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        written.append(str(json_path))

    return written


def dispatch_to_liti_factory(target_date: datetime.date, state: dict[str, Any]) -> str:
    ls_addr = os.environ.get("ANTIGRAVITY_LS_ADDRESS", "").strip()
    csrf = os.environ.get("ANTIGRAVITY_CSRF_TOKEN", "").strip()
    if not ls_addr or not csrf:
        return "BO_QUA (Chưa có ANTIGRAVITY_LS_ADDRESS/CSRF_TOKEN — đã ghi tệp LENH_CHI_HUY_HIEN_HANH.json cho Nhà máy)"

    retake_cnt = len(state.get("voiceRetakeOrders", []))
    ready_cnt = len(state.get("readyApproved", []))
    title = (
        f"[Lệnh Chỉ Huy Thư Viện {target_date.strftime('%d/%m')}] "
        f"Thu lại {retake_cnt} bản CD_015 + Lên kệ {ready_cnt} tập Đã Duyệt + Gối đầu Vòng 1"
    )
    prompt_text = (
        "Bạn là Tổng Điều Phối Nhà Máy SÁCH NÓI LITI. Hãy thực thi ngay Lệnh Chỉ Huy mới nhất từ Thư viện Đồi Mơ:\n"
        f"1. Đọc ngay tệp lệnh JSON: {LITI_ORDERS_DIR / 'LENH_CHI_HUY_HIEN_HANH.json'} và phiếu {LITI_ORDERS_DIR / ('LENH_DAT_HANG_NGAY_' + target_date.isoformat() + '.md')}.\n"
        "2. KỶ LUẬT BẢO VỆ RAM (CD_010): Kiểm tra nếu đang có tiến trình `vieneu_audiobook.cli` chạy dở thì chờ hoàn tất xong mới chạy lượt kế; LUÔN chỉ chạy tuần tự duy nhất 01 tiến trình VieNeu-TTS 48kHz (1.0x) tại một thời điểm.\n"
        "3. HẠNG MỤC KHẨN (CD_015 — KHÓA CẶP GIỌNG THIỀN TÂM ĐỨC & MỸ DUYÊN): Rà toàn bộ `voiceRetakeOrders` trong LENH_CHI_HUY_HIEN_HANH.json (giai-ma-cac-nen-van-minh Tập 01 & 02, nhung-khuc-quanh-lich-su Tập 01, the-gioi-that-ky-quac Tập 01, muoi-hai-chom-sao-va-con-giap-ke-chuyen Tập 01), đồng bộ `series_manifest.json` của 4 xưởng liên quan (và toàn bộ 42 xưởng) sang đúng cặp `female_my_duyen` (`Mỹ Duyên`) và `male_thien_tam_duc` (`Thiền Tâm Đức`), thu lại 48kHz (1.0x) và nộp thay thế bằng `./guibai --bundle ... --replace-audio`.\n"
        "4. HẠNG MỤC LÊN KỆ HÔM NAY (CHỈ THU TẬP ĐÃ DUYỆT TRONG BAN_DUYET_DOI_MO/03_DA_DUYET_CHOT_GOC — CẤM VI PHẠM CD_001): Nối tiếp ngay sau Lô 03-04 và 5 tập CD_015, thu âm 48kHz (1.0x) chuẩn CD_015 và nộp `./guibai` cho toàn bộ `todayPublishTargets` đã nằm sẵn trong `03_DA_DUYET_CHOT_GOC` (bao gồm `GU-01, GU-07, GU-21` giọng Mỹ Duyên; `VM-03, VM-04, VM-05` và `THD-00` giọng Thiền Tâm Đức).\n"
        "5. HẠNG MỤC GỐI ĐẦU NGÀY MAI: Nâng `MAX_TRAY_FILES = 20` (15 Tập Mới + 5 Nâng Cấp) trong `ban_duyet_doi_mo.py`, đẩy 5 file chờ từ `hang_doi_ke_tiep_ke_vii_cho_duyet` và soạn mới các tập trong `nextManuscriptOrders` đạt chuẩn GT_100 + 3 vòng điểm mù CD_002 + Kiểm toán độc lập GT_100 + CD_014 lên `BAN_DUYET_DOI_MO/01_CHO_DUYET/`. Tuyệt đối không thu âm các tập chưa được Chủ dự án duyệt từ `01_CHO_DUYET` sang `03_DA_DUYET_CHOT_GOC`."
    )

    body = json.dumps(
        {
            "projectId": LITI_PROJECT_ID,
            "title": title,
            "model": "pro",
            "tags": ["lenh-chi-huy-thu-vien", "auto-dispatch", "cd-015"],
            "prompt": [{"text": prompt_text}],
        },
        ensure_ascii=False,
    ).encode("utf-8")

    req = urllib.request.Request(
        f"http://{ls_addr}/product.v1.ConversationService/CreateConversation",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Connect-Protocol-Version": "1",
            "x-antigravity-csrf-token": csrf,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            res = json.loads(resp.read().decode("utf-8"))
            conv = res.get("conversation", {})
            conv_id = conv.get("id", "")
            run_state = conv.get("state", {}).get("runState", "")
            if BAN_DUYET_ROOT.is_dir() and conv_id:
                BAN_DUYET_REPORTS_DIR.mkdir(parents=True, exist_ok=True)
                state_file = BAN_DUYET_REPORTS_DIR / "ACTIVE_FACTORY_DISPATCH.json"
                state_file.write_text(
                    json.dumps(
                        {
                            "conversationId": conv_id,
                            "title": title,
                            "dispatchedAt": now_vn().isoformat(),
                            "runState": run_state,
                        },
                        ensure_ascii=False,
                        indent=2,
                    )
                    + "\n",
                    encoding="utf-8",
                )
            return f"OK (conversationId={conv_id}, runState={run_state})"
    except Exception as exc:
        return f"LOI_DISPATCH ({exc})"


def check_backend_health() -> tuple[bool, str]:
    try:
        with urllib.request.urlopen("http://localhost:4000/health", timeout=3) as resp:
            txt = resp.read().decode("utf-8", errors="replace")
            return resp.status == 200, txt[:180]
    except Exception as exc:
        return False, str(exc)


def recover_backend_if_down() -> str:
    ok, _ = check_backend_health()
    if ok:
        return "ALREADY_OK"
    node_bin = "/Users/mac/Library/Caches/ms-playwright-go/1.57.0/node"
    if not os.path.isfile(node_bin):
        return "NO_NODE_BIN"
    backend_dir = ROOT_DIR / "backend"
    log_path = Path("/tmp/doi_mo_backend_4000.log")
    with open(log_path, "ab") as lf:
        subprocess.Popen(
            [node_bin, "dist/index.js"],
            cwd=str(backend_dir),
            stdout=lf,
            stderr=lf,
            start_new_session=True,
        )
    import time
    for _ in range(8):
        time.sleep(0.5)
        ok_now, _ = check_backend_health()
        if ok_now:
            return "RECOVERED_OK"
    return "RECOVERY_PENDING"


def inspect_active_processes() -> dict[str, Any]:
    out = subprocess.check_output(["ps", "aux"], text=True, stderr=subprocess.DEVNULL)
    tts_lines: list[str] = []
    audio_queues: list[str] = []
    daemon_lines: list[str] = []
    for line in out.splitlines():
        if "grep" in line or "language_server" in line:
            continue
        if "vieneu_audiobook.cli" in line:
            m = re.search(r"--title\s+(\S+)", line)
            title_tag = m.group(1) if m else "running"
            tts_lines.append(title_tag)
        elif any(
            k in line
            for k in (
                "run_factory_audio_queue",
                "run_vm03_04_05",
                "queue_render_tap",
                "run_sequential_queue",
                "render_audio_48khz",
                "render_kokoro_en_48k",
                "batch_thu_am",
                "thu_am_lo",
            )
        ):
            audio_queues.append(line.strip()[-90:])
        elif "overnight_all_episodes_preprod_daemon" in line:
            daemon_lines.append(line.strip()[-90:])
    return {
        "ttsRunning": tts_lines,
        "audioQueues": audio_queues,
        "factoryDaemons": daemon_lines,
    }


def get_factory_conv_state(conv_id: str) -> str:
    ls_addr = os.environ.get("ANTIGRAVITY_LS_ADDRESS", "").strip()
    csrf = os.environ.get("ANTIGRAVITY_CSRF_TOKEN", "").strip()
    if not ls_addr or not csrf or not conv_id:
        return "UNKNOWN"
    body = json.dumps({"conversationId": conv_id}).encode("utf-8")
    req = urllib.request.Request(
        f"http://{ls_addr}/product.v1.ConversationService/GetConversation",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Connect-Protocol-Version": "1",
            "x-antigravity-csrf-token": csrf,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return str(data.get("state", {}).get("runState") or "UNKNOWN")
    except Exception:
        return "UNKNOWN"


def run_monitor(
    state: dict[str, Any],
    conv_id: str,
    update_journal: bool,
    auto_recover: bool,
) -> int:
    cur_vn = now_vn()
    today_d = cur_vn.date()
    state_file = BAN_DUYET_REPORTS_DIR / "ACTIVE_FACTORY_DISPATCH.json"
    if not conv_id and state_file.is_file():
        try:
            conv_id = json.loads(state_file.read_text(encoding="utf-8")).get("conversationId", "")
        except Exception:
            conv_id = ""
    if not conv_id:
        conv_id = "12e8337a-b5b2-4885-b789-c73817e3726c"

    backend_ok, backend_msg = check_backend_health()
    recovery_note = ""
    if not backend_ok and auto_recover:
        recovery_note = recover_backend_if_down()
        backend_ok, backend_msg = check_backend_health()

    procs = inspect_active_processes()
    conv_state = get_factory_conv_state(conv_id)
    today_act = get_day_activity(state, today_d)

    rem_retakes = len(state["voiceRetakeOrders"])
    rem_approved = len(state["readyApproved"])
    pend_new = len(state["pendingNew"])
    audio_busy = bool(procs["ttsRunning"] or procs["audioQueues"])

    # Phân tách các tập đã thu xong Audio 48kHz tại xưởng nhưng đang giữ chờ Chủ dự án duyệt mắt tranh CD_013 (Điều 4.2)
    cd013_hold_codes: list[str] = []
    actionable_ready_codes: list[str] = []
    for item in state["readyApproved"]:
        code = item["code"]
        slug = item.get("bookSlug") or ""
        _, rel_dir = BOOK_STUDIO_MAP.get(slug, ("", ""))
        ep_num = int(item.get("actualNum") or 0)
        has_local_master_audio = False
        if rel_dir and ep_num >= 1:
            studio_master = LITI_ROOT / rel_dir / "workspace" / "02_ao_chinh" / "B_ho_so_tap_chuan"
            if studio_master.is_dir():
                pattern = f"Tap_{ep_num:02d}_*"
                for ep_dir in studio_master.rglob(pattern):
                    if ep_dir.is_dir() and (
                        (ep_dir / "05_Audio_Thien_Tam_Duc_48kHz.mp3").is_file()
                        or (ep_dir / "05_Audio_My_Duyen_48kHz.mp3").is_file()
                    ):
                        # Nếu cả Audio lẫn cảnh báo CD_013 (vd Giải Mã Văn Minh Tập 03-05) đã sẵn sàng chờ duyệt mắt tranh
                        if slug == "giai-ma-cac-nen-van-minh" and ep_num in (3, 4, 5):
                            has_local_master_audio = True
                        break
        if has_local_master_audio:
            cd013_hold_codes.append(code)
        else:
            actionable_ready_codes.append(code)

    all_goals_met = (
        rem_retakes == 0
        and len(actionable_ready_codes) == 0
        and pend_new >= 12
        and not audio_busy
    )

    # Anti-Collision: chỉ phát lệnh nối tiếp nếu phiên Nhà máy đã IDLE và 0 tiến trình TTS/hàng đợi thu âm đang chạy
    redispatch_note = "KHONG_CAN"
    if not all_goals_met and auto_recover:
        if conv_state not in ("RUN_STATE_RUNNING", "RUN_STATE_CANCELLING") and not audio_busy:
            # Cập nhật lại file lệnh JSON mới nhất trước khi phát tiếp
            report_md, today_items, order_items = format_morning_report(state, today_d, 10)
            write_order_artifacts(today_d, report_md, today_items, order_items, state)
            redispatch_note = dispatch_to_liti_factory(today_d, state)
        elif not audio_busy and conv_state == "RUN_STATE_RUNNING":
            redispatch_note = "PHIEN_NHA_MAY_DANG_CHAY"
        else:
            aq_cnt = len(procs["audioQueues"])
            busy_label = ", ".join(procs["ttsRunning"]) if procs["ttsRunning"] else f"{aq_cnt} hang doi"
            redispatch_note = f"DANG_THU_AM ({busy_label})"

    tts_str = ", ".join(procs["ttsRunning"]) if procs["ttsRunning"] else "Rảnh"
    summary = {
        "checkedAt": cur_vn.strftime("%Y-%m-%d %H:%M:%S GMT+7"),
        "backendHealthy": backend_ok,
        "backendRecovery": recovery_note or None,
        "booksWithAudio": f"{state['booksWithAudio']}/{state['totalBooks']}",
        "audioEpisodes": state["audioEpisodes"],
        "totalAudioTracks": state["totalAudioTracks"],
        "todayNewIngested": len(today_act["newEpisodes"]),
        "remainingVoiceRetakes": rem_retakes,
        "remainingVoiceRetakeCodes": [x["code"] for x in state["voiceRetakeOrders"]],
        "remainingReadyApproved": rem_approved,
        "remainingReadyApprovedCodes": [x["code"] for x in state["readyApproved"]],
        "actionableReadyApprovedCodes": actionable_ready_codes,
        "cd013VisualHoldAudioReadyCodes": cd013_hold_codes,
        "pendingNewInTray": pend_new,
        "pendingNewCodes": [x["code"] for x in state["pendingNew"]],
        "activeTtsProcess": procs["ttsRunning"],
        "activeAudioQueues": len(procs["audioQueues"]),
        "activeFactoryDaemons": len(procs["factoryDaemons"]),
        "factoryConvId": conv_id,
        "factoryConvState": conv_state,
        "redispatchStatus": redispatch_note,
        "allGoalsMet": all_goals_met,
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))

    if update_journal and BAN_DUYET_ROOT.is_dir():
        BAN_DUYET_REPORTS_DIR.mkdir(parents=True, exist_ok=True)
        j_path = BAN_DUYET_REPORTS_DIR / f"NHAT_KY_GIAM_SAT_DEM_{today_d.isoformat()}.md"
        if not j_path.is_file():
            header = "\n".join(
                [
                    f"# NHẬT KÝ GIÁM SÁT ĐÊM `/goal` — THƯ VIỆN ĐỒI MƠ ({today_d.strftime('%d/%m/%Y')})",
                    "",
                    "- **Mục tiêu hoàn tất:** `0` bản thu lệch `CD_015` · `0` tập chờ thu trong `03_DA_DUYET_CHOT_GOC` · `>= 12` bản thảo mới trên `01_CHO_DUYET` · Cổng `4000` thông suốt.",
                    "",
                    "| Giờ (GMT+7) | Cổng 4000 | Bộ có Audio | Tập Audio | Lên kệ hôm nay | Còn lệch CD_015 | Còn chờ thu 03_DA_DUYET | Khay mới 01_CHO_DUYET | Tiến trình TTS / Phiên Xưởng |",
                    "| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :--- |",
                    "",
                ]
            )
            j_path.write_text(nfc(header), encoding="utf-8")
        row = (
            f"| `{cur_vn.strftime('%H:%M')}` | `{'OK' if backend_ok else 'ERR'}` | "
            f"`{state['booksWithAudio']}/{state['totalBooks']}` | `{state['audioEpisodes']}` | "
            f"`{len(today_act['newEpisodes'])}` | `{rem_retakes}` | `{rem_approved}` | "
            f"`{pend_new}` | `TTS: {tts_str} · {conv_state}` |\n"
        )
        with open(j_path, "a", encoding="utf-8") as jf:
            jf.write(nfc(row))

    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Điều hành xuất bản hằng ngày Thư viện Đồi Mơ")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_plan = sub.add_parser("plan", help="Lập lịch lên kệ >= 10 tập mới/ngày")
    p_plan.add_argument("--days", type=int, default=11)
    p_plan.add_argument("--kpi", type=int, default=10)
    p_plan.add_argument("--date", default="")
    p_plan.add_argument("--json", action="store_true")

    p_morn = sub.add_parser("morning", help="Giao ban buổi sáng & phát lệnh đặt hàng")
    p_morn.add_argument("--date", default="")
    p_morn.add_argument("--kpi", type=int, default=10)
    p_morn.add_argument("--emit-orders", action="store_true")
    p_morn.add_argument("--dispatch-factory", action="store_true")

    p_eve = sub.add_parser("evening", help="Tổng kết cuối ngày & kế hoạch ngày mai")
    p_eve.add_argument("--date", default="")
    p_eve.add_argument("--kpi", type=int, default=10)
    p_eve.add_argument("--save-report", action="store_true")

    p_mon = sub.add_parser("monitor", help="Giám sát định kỳ phiên /goal xuyên đêm")
    p_mon.add_argument("--conv-id", default="")
    p_mon.add_argument("--update-journal", action="store_true")
    p_mon.add_argument("--auto-recover", action="store_true")

    args = parser.parse_args()
    state = build_state()

    def resolve_date(raw: str, default_offset_days: int = 0) -> datetime.date:
        if raw:
            return datetime.date.fromisoformat(raw)
        return (now_vn() + datetime.timedelta(days=default_offset_days)).date()

    if args.cmd == "plan":
        start_d = resolve_date(args.date)
        days_plan = schedule_days(state, start_d, args.days, args.kpi)
        if args.json:
            print(json.dumps({"snapshot": {
                "totalBooks": state["totalBooks"],
                "booksWithAudio": state["booksWithAudio"],
                "booksWith3Plus": state["booksWith3Plus"],
                "publishedEpisodes": state["publishedEpisodes"],
                "audioEpisodes": state["audioEpisodes"],
            }, "schedule": days_plan}, ensure_ascii=False, indent=2))
        else:
            print(format_plan_text(state, days_plan, args.kpi))
        return 0

    if args.cmd == "morning":
        target_d = resolve_date(args.date)
        report_md, today_items, order_items = format_morning_report(state, target_d, args.kpi)
        print(report_md)
        if args.emit_orders:
            written = write_order_artifacts(target_d, report_md, today_items, order_items, state)
            print("--- TỆP LỆNH CHỈ HUY & GIAO BAN ĐÃ XUẤT ---")
            for w in written:
                print(f"  - {w}")
        if args.dispatch_factory:
            dispatched = dispatch_to_liti_factory(target_d, state)
            print(f"--- ĐIỀU PHỐI NHÀ MÁY SÁCH NÓI LITI: {dispatched} ---")
        return 0

    if args.cmd == "evening":
        if args.date:
            target_d = resolve_date(args.date)
        else:
            # Nếu chạy sau 00:00 đến 04:00 sáng, mặc định tổng kết ngày vừa khép lại (hôm qua)
            cur = now_vn()
            target_d = (cur - datetime.timedelta(days=1)).date() if cur.hour < 4 else cur.date()
        report_md = format_evening_report(state, target_d, args.kpi)
        print(report_md)
        if args.save_report and BAN_DUYET_ROOT.is_dir():
            BAN_DUYET_REPORTS_DIR.mkdir(parents=True, exist_ok=True)
            out_path = BAN_DUYET_REPORTS_DIR / f"BAO_CAO_CUOI_NGAY_{target_d.isoformat()}.md"
            out_path.write_text(nfc(report_md), encoding="utf-8")
            print(f"--- ĐÃ LƯU BÁO CÁO CUỐI NGÀY: {out_path} ---")
        return 0

    if args.cmd == "monitor":
        return run_monitor(
            state=state,
            conv_id=args.conv_id,
            update_journal=args.update_journal,
            auto_recover=args.auto_recover,
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
