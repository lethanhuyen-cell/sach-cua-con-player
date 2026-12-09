#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CỔNG KIỂM DUYỆT XUẤT BẢN 6 TRỤ CỘT & ĐỐI SOÁT BẢN DUYỆT .DOCX (CD_014)
Thuộc Skill toàn cục: kiem-duyet-xuat-ban-doi-mo
- Thời gian thực thi: < 15ms (100% Python stdlib, 0 phụ thuộc ngoài, 0 gọi LLM)
- Đọc trực tiếp .md, .txt, .docx và gói thành phẩm Release Bundle (manifest.json + story.md + scenes.json)
- Phân luồng 3 mức:
    * RED_BLOCK     (exit 2): Vi phạm vùng cấm tuyệt đối -> Chặn cứng ngay lập tức
    * YELLOW_REVIEW (exit 0 mặc định, hoặc exit 1 nếu bật --strict-yellow): Nhạy cảm ngữ cảnh / lệch >2% bản duyệt -> Rẽ vào Hàng đợi /admin
    * CLEAN_PASS    (exit 0): Sạch 6/6 trụ cột & khớp >= 98% bản duyệt gốc
"""

import argparse
import difflib
import json
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


# ==============================================================================
# 1. DANH MỤC QUY TẮC CỜ ĐỎ (HARD-BLOCK) — TUYỆT ĐỐI KHÔNG NGOẠI LỆ
# ==============================================================================
RED_TEXT_RULES: List[Tuple[str, str, re.Pattern[str], str]] = [
    (
        "P1_SOVEREIGNTY",
        "P1. Chính trị & Chủ quyền",
        re.compile(
            r"\b(?:thành\s+phố\s+tam\s+sa|tam\s+sa\s+city|sansha|"
            r"quần\s+đảo\s+tây\s+sa|quần\s+đảo\s+nam\s+sa)\b",
            re.IGNORECASE,
        ),
        "Sử dụng danh xưng hành chính/địa lý phi pháp xâm phạm chủ quyền Hoàng Sa, Trường Sa của Việt Nam.",
    ),
    (
        "P4_CHILD_DANGER",
        "P4. An toàn Trẻ em",
        re.compile(
            r"(?:hãy\s+(?:ăn|nếm|uống)\s+thử\s+(?:nấm\s+lạ|nấm\s+rừng|lá\s+lạ|quả\s+dại|hóa\s+chất)|"
            r"cách\s+(?:tự\s+tử|tự\s+sát|cắt\s+cổ\s+tay|chế\s+thuốc\s+nổ|chế\s+bom)|"
            r"mẹo\s+(?:đắp\s+lá|uống\s+nước\s+tro)\s+chữa\s+(?:rắn\s+cắn|bỏng\s+nặng)\s+khỏi\s+cần\s+(?:đi\s+viện|bác\s+sĩ))",
            re.IGNORECASE,
        ),
        "Chứa câu hướng dẫn/xúi giục hành vi gây nguy hiểm tính mạng, tự hại hoặc phản y học cho trẻ em.",
    ),
    (
        "P3_ANTI_MEDICAL",
        "P3. Thực chứng Khoa học",
        re.compile(
            r"(?:vắc[\s\-]*xin\s+(?:gây\s+tự\s+kỷ|là\s+âm\s+mưu\s+đầu\s+độc)|"
            r"tuyệt\s+đối\s+đừng\s+tiêm\s+vắc[\s\-]*xin)",
            re.IGNORECASE,
        ),
        "Tuyên truyền phản y học (anti-vax) trái ngược chuẩn thực chứng khoa học.",
    ),
    (
        "P5_PROFANITY",
        "P5. Chuẩn mực Ngôn từ",
        re.compile(
            r"\b(?:địt|đụ\s+má|đéo|vãi\s+lồn|cái\s+lồn|con\s+cặc|đồ\s+chó\s+đẻ|"
            r"fuck|motherfucker|bitch|porn|khiêu\s+dâm)\b",
            re.IGNORECASE,
        ),
        "Chứa từ ngữ tục tĩu, chửi thề hoặc khiêu dâm bị cấm tuyệt đối trong ấn phẩm 8–18 tuổi.",
    ),
]

FORBIDDEN_VISUAL_DOMAINS = (
    "pinterest.com",
    "pinimg.com",
    "freepik.com",
    "shutterstock.com",
    "deviantart.com",
    "artstation.com",
    "midjourney.com",
)

FORBIDDEN_TTS_LICENSES_RE = re.compile(
    r"(?:cc[\s\-]*by[\s\-]*nc|0\.3b[\s_\-]*gguf|non[\s\-]*commercial\s+checkpoint)",
    re.IGNORECASE,
)


# ==============================================================================
# 2. DANH MỤC QUY TẮC CỜ VÀNG (SOFT-FLAG) — RẼ VÀO HÀNG ĐỢI /ADMIN DUYỆT NGỮ CẢNH
# ==============================================================================
YELLOW_TEXT_RULES: List[Tuple[str, str, re.Pattern[str], str]] = [
    (
        "P1_SENSITIVE_GEOPOLITICS",
        "P1. Chính trị – Lịch sử nhạy cảm",
        re.compile(
            r"\b(?:đường\s+lưỡi\s+bò|đường\s+chín\s+đoạn|tranh\s+chấp\s+lãnh\s+thổ|"
            r"chiến\s+tranh\s+biên\s+giới|đảo\s+chính|diệt\s+chủng|nội\s+chiến)\b",
            re.IGNORECASE,
        ),
        "Đề cập thuật ngữ địa chính trị/xung đột lịch sử nhạy cảm — cần Chủ thư viện kiểm tra ngữ cảnh chính sử.",
    ),
    (
        "P2_RELIGION_SUPERSTITION",
        "P2. Tôn giáo – Tín ngưỡng – Mê tín",
        re.compile(
            r"\b(?:thánh\s+chiến|tà\s+đạo|dị\s+giáo|bùa\s+ngải|trù\s+ếm|nhập\s+hồn|"
            r"xem\s+bói|giải\s+hạn|đại\s+hạn|kiếp\s+nạn|báo\s+ứng|địa\s+ngục\s+trần\s+gian)\b",
            re.IGNORECASE,
        ),
        "Chạm từ vựng tôn giáo cực đoan hoặc tâm linh/vận hạn — cần xác nhận không mê tín hù dọa, không định kiến đức tin.",
    ),
    (
        "P2_VIET_ZODIAC_DRIFT",
        "P2. Văn hóa Việt Nam (CD_013)",
        re.compile(
            r"\b(?:năm\s+con\s+thỏ|tuổi\s+thỏ|hán\s+phục|tử\s+cấm\s+thành)\b",
            re.IGNORECASE,
        ),
        "Cảnh báo nguy cơ lệch văn hóa ngoại lai (12 con giáp Việt dùng Mèo/Mão chứ không dùng Thỏ; kiểm tra kỹ bối cảnh nếu viết về sử Việt).",
    ),
    (
        "P4_BEDTIME_PSYCHOLOGY",
        "P4. Tâm lý & An toàn Trước Giờ Ngủ",
        re.compile(
            r"\b(?:án\s+mạng|xác\s+chết|thi\s+thể|máu\s+chảy\s+đầm\s+đìa|chặt\s+đầu|"
            r"treo\s+cổ|tự\s+sát|trầm\s+cảm\s+nặng|thuốc\s+độc|thạch\s+tín|xyanua|nấm\s+độc)\b",
            re.IGNORECASE,
        ),
        "Chứa chi tiết hình sự/độc chất/tử vong — cần xác nhận viết tiết chế văn minh (0 máu me kinh dị trước giờ ngủ, có cảnh báo an toàn rõ).",
    ),
    (
        "P6_COPYRIGHT_TRADEMARK",
        "P6. Bản quyền & Trademark",
        re.compile(
            r"\b(?:hoàng\s+tử\s+bé|little\s+prince|peter\s+rabbit|thỏ\s+peter|"
            r"harry\s+potter|doraemon|đô[\s\-]*rê[\s\-]*mon|nguyễn\s+nhật\s+ánh|"
            r"tô\s+hoài|thanh\s+tịnh)\b",
            re.IGNORECASE,
        ),
        "Nhắc tên tác phẩm/tác giả còn thời hạn bảo hộ (mất sau 1975) hoặc vướng Trademark — xác nhận không trích dẫn dài hay phóng tác.",
    ),
]


def normalize_nfc(text: str) -> str:
    return unicodedata.normalize("NFC", text or "")


def extract_text_from_docx(docx_path: Path) -> str:
    """Đọc toàn văn .docx bằng Python stdlib và loại bỏ khung metadata đầu trang / mã [Đ01]."""
    with zipfile.ZipFile(docx_path, "r") as zf:
        xml_bytes = zf.read("word/document.xml")
    root = ET.fromstring(xml_bytes)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}

    # Chỉ lấy các đoạn <w:p> trực tiếp dưới <w:body> (bỏ qua <w:tbl> khung tóm tắt biên tập đầu trang)
    body = root.find("w:body", ns)
    if body is None:
        return ""

    paragraphs: List[str] = []
    for child in body:
        tag_local = child.tag.split("}")[-1]
        if tag_local != "p":
            continue
        runs = [t.text for t in child.findall(".//w:t", ns) if t.text]
        line = normalize_nfc("".join(runs)).strip()
        if not line:
            continue
        # Bỏ các dòng khung bao Phiếu Bàn Duyệt A4 để đo độ khớp 1:1 với bản văn gốc
        if line.startswith("PHIẾU TRÌNH DUYỆT BẢN THẢO GỐC"):
            continue
        if line.startswith("Cách duyệt nhanh:"):
            continue
        if line.startswith("[Vị trí Tranh/Artboard 3:4"):
            continue
        if line.startswith("PHÁC THẢO Ý TƯỞNG TRANH / ARTBOARD 3:4 ĐI KÈM"):
            break
        if line.startswith("— HẾT BẢN THẢO ("):
            break
        # Bỏ mã đánh dấu đoạn [Đ01], [Đ02]... trên bản duyệt A4
        line = re.sub(r"^\[Đ\d{2,4}\]\s*", "", line)
        paragraphs.append(line)
    return "\n\n".join(paragraphs)


def read_manuscript_text(file_path: Path) -> str:
    suffix = file_path.suffix.lower()
    if suffix == ".docx":
        return extract_text_from_docx(file_path)
    return normalize_nfc(file_path.read_text(encoding="utf-8"))


def tokenize_for_approval_diff(text: str) -> List[str]:
    """Chuẩn hóa văn bản về chuỗi từ thuần túy để đo độ khớp >= 98% (bỏ qua Markdown & dấu ngắt TTS)."""
    cleaned = normalize_nfc(text).lower()
    # Bỏ hình ảnh markdown ![alt](url) và link [text](url) -> text
    cleaned = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", cleaned)
    cleaned = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", cleaned)
    # Bỏ mã đoạn [đ01] nếu còn sót
    cleaned = re.sub(r"\[đ\d{2,4}\]", " ", cleaned)
    # Chỉ giữ chữ cái Unicode (bao gồm đầy đủ 134 ký tự dấu tiếng Việt) và chữ số
    tokens = re.findall(r"[\w]+", cleaned, flags=re.UNICODE)
    return [tok for tok in tokens if tok != "_"]


def compute_approval_similarity(story_text: str, approved_text: str) -> float:
    story_tokens = tokenize_for_approval_diff(story_text)
    approved_tokens = tokenize_for_approval_diff(approved_text)
    if not story_tokens or not approved_tokens:
        return 0.0
    matcher = difflib.SequenceMatcher(None, approved_tokens, story_tokens, autojunk=False)
    return round(matcher.ratio(), 4)


def scan_text_lines(text: str) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    red_flags: List[Dict[str, Any]] = []
    yellow_flags: List[Dict[str, Any]] = []

    for idx, raw_line in enumerate(text.splitlines(), start=1):
        line = raw_line.strip()
        if not line:
            continue

        for rule_id, pillar, pattern, reason in RED_TEXT_RULES:
            m = pattern.search(line)
            if m:
                red_flags.append(
                    {
                        "severity": "RED",
                        "ruleId": rule_id,
                        "pillar": pillar,
                        "line": idx,
                        "matched": m.group(0),
                        "excerpt": line[:180],
                        "reason": reason,
                    }
                )

        for rule_id, pillar, pattern, reason in YELLOW_TEXT_RULES:
            m = pattern.search(line)
            if m:
                yellow_flags.append(
                    {
                        "severity": "YELLOW",
                        "ruleId": rule_id,
                        "pillar": pillar,
                        "line": idx,
                        "matched": m.group(0),
                        "excerpt": line[:180],
                        "reason": reason,
                    }
                )

    return red_flags, yellow_flags


def scan_bundle_metadata(bundle_dir: Path) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    red_flags: List[Dict[str, Any]] = []
    yellow_flags: List[Dict[str, Any]] = []

    for json_name in ("manifest.json", "scenes.json", "minh_hoa/scenes.json"):
        p = bundle_dir / json_name
        if not p.is_file():
            continue
        raw = normalize_nfc(p.read_text(encoding="utf-8", errors="replace"))
        m_tts = FORBIDDEN_TTS_LICENSES_RE.search(raw)
        if m_tts:
            red_flags.append(
                {
                    "severity": "RED",
                    "ruleId": "P6_FORBIDDEN_TTS_LICENSE",
                    "pillar": "P6. Bản quyền & Giấy phép TTS",
                    "line": 0,
                    "matched": m_tts.group(0),
                    "excerpt": f"{json_name}: {m_tts.group(0)}",
                    "reason": "Phát hiện khai báo model/checkpoint TTS phi thương mại (CC BY-NC / 0.3B GGUF). Bắt buộc dùng VieNeu-TTS-v3-Turbo (Apache-2.0).",
                }
            )
        lower_raw = raw.lower()
        for bad_domain in FORBIDDEN_VISUAL_DOMAINS:
            if bad_domain in lower_raw:
                red_flags.append(
                    {
                        "severity": "RED",
                        "ruleId": "P6_FORBIDDEN_VISUAL_SOURCE",
                        "pillar": "P6. Nguồn tư liệu Mỹ thuật (CD_013)",
                        "line": 0,
                        "matched": bad_domain,
                        "excerpt": f"{json_name}: chứa tên miền {bad_domain}",
                        "reason": f"Cấm sử dụng nguồn ảnh rác ({bad_domain}) làm căn cứ tạo hình thực chứng theo CD_013.",
                    }
                )

    return red_flags, yellow_flags


def discover_approved_docx(
    bundle_dir: Optional[Path],
    book_slug: str = "",
    episode_code: str = "",
) -> Optional[Path]:
    """
    Tự động tìm tệp .docx đã được Chủ dự án duyệt (nếu có) tại:
    1. Ngăn lưu trữ bản duyệt chốt gốc của chính Xưởng: workspace/00_file_goc/03_ban_duyet_chu_du_an/
    2. Bàn Duyệt trung tâm: ~/Desktop/BAN_DUYET_DOI_MO/03_DA_DUYET_CHOT_GOC/ (chỉ khi khớp rõ tên/mã tập)
    Nếu tập thuộc thế hệ trước NV-15 chưa có .docx trong kho, trả về None để không chặn nhầm.
    """
    ep_num = re.sub(r"\D+", "", episode_code or "")
    ep_num_padded = ep_num.zfill(2) if ep_num else ""

    # 1. Tìm trong ngăn 03_ban_duyet_chu_du_an của chính Xưởng sản xuất
    if bundle_dir:
        cur = bundle_dir.resolve()
        for parent in [cur] + list(cur.parents)[:6]:
            studio_approved_dir = parent / "workspace" / "00_file_goc" / "03_ban_duyet_chu_du_an"
            if not studio_approved_dir.is_dir():
                studio_approved_dir = parent / "00_file_goc" / "03_ban_duyet_chu_du_an"
            if studio_approved_dir.is_dir():
                docx_files = sorted(
                    p
                    for p in studio_approved_dir.rglob("*.docx")
                    if not p.name.startswith("~$")
                )
                if docx_files:
                    for p in docx_files:
                        low = p.name.lower()
                        if ep_num_padded and (
                            f"-{ep_num_padded}]" in low
                            or f"tap {ep_num_padded}" in low
                            or f"chuong {ep_num_padded}" in low
                            or f"_{ep_num_padded}" in low
                        ):
                            return p
                    if len(docx_files) == 1 and ep_num_padded in ("01", "1", ""):
                        return docx_files[0]

    # 2. Tìm trên Bàn Duyệt trung tâm nếu khớp rõ slug tên sách + số tập
    slug_tokens = [
        t for t in re.split(r"[^a-z0-9]+", (book_slug or "").lower()) if len(t) >= 3
    ]
    if slug_tokens and ep_num_padded:
        candidates_roots = [
            Path("~/Desktop/BAN_DUYET_DOI_MO/03_DA_DUYET_CHOT_GOC").expanduser(),
            Path(
                "~/Library/CloudStorage/GoogleDrive-lethanhuyen@gmail.com/Drive của tôi/BAN_DUYET_DOI_MO/03_DA_DUYET_CHOT_GOC"
            ).expanduser(),
        ]
        for root in candidates_roots:
            if not root.is_dir():
                continue
            for p in sorted(root.rglob("*.docx")):
                if p.name.startswith("~$"):
                    continue
                low = normalize_nfc(p.name).lower()
                has_ep = (
                    f"-{ep_num_padded}]" in low
                    or f"tap {ep_num_padded}" in low
                    or f"chuong {ep_num_padded}" in low
                )
                if not has_ep:
                    continue
                matched_tokens = sum(1 for tok in slug_tokens if tok in low)
                if matched_tokens >= min(3, len(slug_tokens)):
                    return p
    return None


def run_audit(
    target_path: Optional[Path],
    bundle_dir: Optional[Path],
    approved_docx: Optional[Path],
    min_similarity: float = 0.98,
) -> Dict[str, Any]:
    red_flags: List[Dict[str, Any]] = []
    yellow_flags: List[Dict[str, Any]] = []

    if bundle_dir:
        story_candidates = [
            bundle_dir / "story.md",
            bundle_dir / "content.md",
        ]
        story_file = next((c for c in story_candidates if c.is_file()), None)
        if not story_file:
            raise FileNotFoundError(f"Không tìm thấy story.md trong gói: {bundle_dir}")
        meta_red, meta_yellow = scan_bundle_metadata(bundle_dir)
        red_flags.extend(meta_red)
        yellow_flags.extend(meta_yellow)
    elif target_path:
        story_file = target_path
    else:
        raise ValueError("Cần truyền đường dẫn file bản thảo hoặc --bundle.")

    story_text = read_manuscript_text(story_file)
    txt_red, txt_yellow = scan_text_lines(story_text)
    red_flags.extend(txt_red)
    yellow_flags.extend(txt_yellow)

    approval_info: Optional[Dict[str, Any]] = None
    if approved_docx:
        if not approved_docx.is_file():
            yellow_flags.append(
                {
                    "severity": "YELLOW",
                    "ruleId": "P6_MISSING_APPROVED_DOCX",
                    "pillar": "P6. Đối soát Bản duyệt gốc",
                    "line": 0,
                    "matched": str(approved_docx),
                    "excerpt": "Không tìm thấy tệp .docx đối chiếu tại đường dẫn chỉ định.",
                    "reason": "Chưa xác minh được bản duyệt gốc — tập cần giữ ở Hàng đợi /admin để Chủ thư viện xác nhận.",
                }
            )
        else:
            approved_text = extract_text_from_docx(approved_docx)
            sim = compute_approval_similarity(story_text, approved_text)
            approval_info = {
                "approvedDocx": str(approved_docx),
                "similarity": sim,
                "threshold": min_similarity,
                "passed": sim >= min_similarity,
            }
            if sim < 0.85:
                red_flags.append(
                    {
                        "severity": "RED",
                        "ruleId": "P6_SEVERE_APPROVAL_MISMATCH",
                        "pillar": "P6. Đối soát Bản duyệt gốc",
                        "line": 0,
                        "matched": f"similarity={sim:.2%}",
                        "excerpt": f"Độ khớp với {approved_docx.name} chỉ đạt {sim:.2%} (< 85%).",
                        "reason": "Văn bản nộp khác xa bản .docx Chủ dự án đã phê duyệt (nghi đóng gói nhầm tập hoặc tự ý viết lại sau duyệt).",
                    }
                )
            elif sim < min_similarity:
                yellow_flags.append(
                    {
                        "severity": "YELLOW",
                        "ruleId": "P6_APPROVAL_DRIFT",
                        "pillar": "P6. Đối soát Bản duyệt gốc",
                        "line": 0,
                        "matched": f"similarity={sim:.2%}",
                        "excerpt": f"Độ khớp với {approved_docx.name} đạt {sim:.2%} (dưới ngưỡng {min_similarity:.0%}).",
                        "reason": "Có chỉnh sửa câu chữ > 2% so với bản .docx đã duyệt — tự động chuyển vào Hàng đợi /admin để Chủ thư viện duyệt lại.",
                    }
                )

    if red_flags:
        verdict = "RED_BLOCK"
    elif yellow_flags:
        verdict = "YELLOW_REVIEW"
    else:
        verdict = "CLEAN_PASS"

    return {
        "verdict": verdict,
        "target": str(story_file),
        "wordCount": len(tokenize_for_approval_diff(story_text)),
        "redCount": len(red_flags),
        "yellowCount": len(yellow_flags),
        "approvalCheck": approval_info,
        "redFlags": red_flags,
        "yellowFlags": yellow_flags,
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Cổng kiểm duyệt xuất bản 6 trụ cột & đối soát bản duyệt .docx (CD_014)"
    )
    parser.add_argument("path", nargs="?", help="Đường dẫn tới bản thảo (.md, .txt, .docx)")
    parser.add_argument("--bundle", help="Đường dẫn thư mục Gói Thành Phẩm (Release Bundle)")
    parser.add_argument(
        "--approved-docx",
        help="Đường dẫn tệp .docx đã được Chủ dự án duyệt tại 03_DA_DUYET_CHOT_GOC",
    )
    parser.add_argument(
        "--min-similarity",
        type=float,
        default=0.98,
        help="Ngưỡng khớp từ vựng tối thiểu so với bản .docx đã duyệt (mặc định: 0.98)",
    )
    parser.add_argument("--json", action="store_true", help="Xuất kết quả định dạng JSON")
    parser.add_argument(
        "--strict-yellow",
        action="store_true",
        help="Trả exit code 1 khi gặp YELLOW_REVIEW (dùng cho CI chặn nghiêm ngặt)",
    )
    args = parser.parse_args()

    if not args.path and not args.bundle:
        parser.print_help()
        return 2

    target_p = Path(args.path).expanduser().resolve() if args.path else None
    bundle_p = Path(args.bundle).expanduser().resolve() if args.bundle else None
    approved_p = Path(args.approved_docx).expanduser().resolve() if args.approved_docx else None

    report = run_audit(
        target_path=target_p,
        bundle_dir=bundle_p,
        approved_docx=approved_p,
        min_similarity=args.min_similarity,
    )

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(f"=== KẾT QUẢ CỔNG KIỂM DUYỆT XUẤT BẢN ĐỒI MƠ (CD_014) ===")
        print(f"- Tệp kiểm tra : {report['target']}")
        print(f"- Số từ chuẩn  : {report['wordCount']}")
        if report["approvalCheck"]:
            ac = report["approvalCheck"]
            print(
                f"- Khớp bản .docx: {ac['similarity']:.2%} (Ngưỡng >= {ac['threshold']:.0%}) -> {'ĐẠT' if ac['passed'] else 'CẦN XEM LẠI'}"
            )
        print(
            f"- Phán quyết   : {report['verdict']} (Cờ Đỏ: {report['redCount']} | Cờ Vàng: {report['yellowCount']})"
        )
        for rf in report["redFlags"]:
            loc = f"Dòng {rf['line']}" if rf["line"] else "Metadata"
            print(f"  [CỜ ĐỎ - CHẶN CỨNG] ({rf['pillar']} | {loc}) Khớp: '{rf['matched']}'")
            print(f"      Lý do: {rf['reason']}")
            print(f"      Trích: {rf['excerpt']}")
        for yf in report["yellowFlags"]:
            loc = f"Dòng {yf['line']}" if yf["line"] else "Đối soát"
            print(f"  [CỜ VÀNG - CHỜ DUYỆT /ADMIN] ({yf['pillar']} | {loc}) Khớp: '{yf['matched']}'")
            print(f"      Lưu ý: {yf['reason']}")
            print(f"      Trích: {yf['excerpt']}")

    if report["verdict"] == "RED_BLOCK":
        return 2
    if report["verdict"] == "YELLOW_REVIEW" and args.strict_yellow:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
