#!/usr/bin/env python3
"""
THƯ VIỆN ĐỒI MƠ — TRỢ LÝ NHẮC VIỆC (./xuatban nhac-viec)

Đọc Sổ Nhắc Việc (docs/handbook/SO_NHAC_VIEC_DOI_MO.md), đối soát nhanh dữ liệu
thật (chỉ đọc) và in bản điểm việc. Hỗ trợ thêm việc mới và đánh dấu hoàn tất.

Cách dùng:
  python3 scripts/check_reminders.py                  Bản điểm việc
  python3 scripts/check_reminders.py --json           Xuất JSON
  python3 scripts/check_reminders.py --add "Nội dung" [--priority P0|P1] [--note "Ghi chú"]
  python3 scripts/check_reminders.py --done NV-03
"""
import argparse
import datetime
import json
import os
import re
import sys
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER = os.path.join(ROOT, "docs", "handbook", "SO_NHAC_VIEC_DOI_MO.md")
DB_PATH = os.path.join(ROOT, "data", "library_db.json")
LAYOUT = os.path.join(ROOT, "frontend", "src", "app", "layout.tsx")

ROW_RE = re.compile(r"^\|\s*(NV-\d+[a-z]?)\s*\|\s*(P\d)\s*\|\s*(\[[^\]]+\])\s*\|\s*(.+?)\s*\|\s*(.*?)\s*\|\s*$")
OPEN_STATES = ("[Chờ xử lý]", "[Đang thực hiện]", "[Đang vận hành]", "[Đang triển khai]")


def nfc(s):
    return unicodedata.normalize("NFC", s)


def read_ledger():
    with open(LEDGER, encoding="utf-8") as f:
        return nfc(f.read())


def write_ledger(text):
    with open(LEDGER, "w", encoding="utf-8") as f:
        f.write(nfc(text))


def strip_md(s):
    return re.sub(r"\*\*|`", "", s).strip()


def parse_tasks(text):
    tasks = []
    for line in text.splitlines():
        m = ROW_RE.match(line)
        if m:
            code, prio, state, content, note = m.groups()
            tasks.append({
                "code": code, "priority": prio, "state": state,
                "content": strip_md(content), "note": strip_md(note),
            })
    return tasks


def system_checks():
    checks = {}
    try:
        layout = open(LAYOUT, encoding="utf-8").read()
        checks["noindexOn"] = bool(re.search(r"robots\s*:\s*\{[^}]*index\s*:\s*false", layout, re.S))
    except OSError:
        checks["noindexOn"] = None
    try:
        db = json.load(open(DB_PATH, encoding="utf-8"))
        books = [b for b in db.get("books", []) if not b.get("deletedAt")]
        eps = [e for e in db.get("episodes", []) if not e.get("deletedAt")]
        checks["draftEpisodes"] = sum(1 for e in eps if e.get("status") == "draft")
        checks["pendingRevisions"] = sum(
            1 for e in eps if e.get("pendingRevision") or e.get("pendingRevisions")
        ) + len(db.get("pendingRevisions", []) or [])
        checks["booksAuthorIsLibrary"] = [
            b.get("slug") for b in books if (b.get("author") or "").strip() == "Thư viện Đồi Mơ"
        ]
        checks["booksMissingIllustrator"] = [
            b.get("slug") for b in books if not (b.get("illustrator") or "").strip()
        ]
        checks["publishedBooks"] = sum(1 for b in books if b.get("status") == "published")
    except (OSError, ValueError) as exc:
        checks["dbError"] = str(exc)
    return checks


def next_code(tasks):
    nums = [int(re.match(r"NV-(\d+)", t["code"]).group(1)) for t in tasks]
    return "NV-%02d" % (max(nums + [0]) + 1)


def add_task(content, priority, note):
    text = read_ledger()
    code = next_code(parse_tasks(text))
    row = "| %s | %s | [Chờ xử lý] | %s | %s |" % (code, priority, nfc(content), nfc(note or ""))
    header = "## Phần 1." if priority == "P0" else "## Phần 2."
    lines = text.splitlines()
    try:
        start = next(i for i, l in enumerate(lines) if l.startswith(header))
    except StopIteration:
        sys.exit("Không tìm thấy mục %s trong Sổ Nhắc Việc." % header)
    insert_at = start + 1
    for i in range(start + 1, len(lines)):
        if lines[i].startswith("## "):
            break
        if lines[i].startswith("|"):
            insert_at = i + 1
    lines.insert(insert_at, row)
    write_ledger("\n".join(lines) + "\n")
    print("Đã ghi sổ %s (%s): %s" % (code, priority, content))


def done_task(code):
    text = read_ledger()
    today = datetime.date.today().isoformat()
    pattern = re.compile(r"^(\|\s*%s\s*\|\s*P\d\s*\|\s*)\[[^\]]+\]" % re.escape(code), re.M)
    new, n = pattern.subn(r"\1[Hoàn tất %s]" % today, text)
    if n == 0:
        sys.exit("Không tìm thấy mã %s trong Sổ Nhắc Việc." % code)
    write_ledger(new)
    print("Đã đánh dấu %s là [Hoàn tất %s]." % (code, today))


def report(as_json):
    tasks = parse_tasks(read_ledger())
    open_tasks = [t for t in tasks if t["state"] in OPEN_STATES]
    checks = system_checks()
    if as_json:
        print(json.dumps({"openTasks": open_tasks, "systemChecks": checks}, ensure_ascii=False, indent=2))
        return

    today = datetime.date.today().strftime("%d/%m/%Y")
    print("NHẮC VIỆC THƯ VIỆN ĐỒI MƠ — %s" % today)
    print("=" * 60)
    print("A. Trạng thái thực tế trên hệ thống")
    ni = checks.get("noindexOn")
    print("  - Chế độ lưu hành: %s" % (
        "Gia đình khép kín (noindex đang bật)" if ni else
        "CẢNH BÁO: noindex đã tắt — kiểm tra Cổng Pháp lý Điều 6" if ni is False else
        "Không đọc được layout.tsx"))
    if "dbError" in checks:
        print("  - Lỗi đọc dữ liệu: %s" % checks["dbError"])
    else:
        print("  - Bộ sách đang xuất bản: %d" % checks["publishedBooks"])
        print("  - Tập nháp chờ duyệt: %d · Bản sửa chờ duyệt: %d" % (
            checks["draftEpisodes"], checks["pendingRevisions"]))
        if checks["booksAuthorIsLibrary"]:
            print("  - Bộ ghi tác giả 'Thư viện Đồi Mơ' (cần ánh xạ thể nhân): %d" % len(checks["booksAuthorIsLibrary"]))
        if checks["booksMissingIllustrator"]:
            print("  - Bộ thiếu thông tin minh họa: %s" % ", ".join(checks["booksMissingIllustrator"]))
    print()
    for prio, label in (("P0", "B. Việc ưu tiên cao (P0)"), ("P1", "C. Việc quản trị & dài hạn (P1)")):
        group = [t for t in open_tasks if t["priority"] == prio]
        print("%s — còn %d việc" % (label, len(group)))
        for t in group:
            content = t["content"]
            if len(content) > 140:
                content = content[:137].rstrip() + "..."
            print("  %s %s %s" % (t["code"], t["state"], content))
            if t["note"]:
                print("        Mốc nhắc: %s" % t["note"])
        print()
    print("Sổ đầy đủ: docs/handbook/SO_NHAC_VIEC_DOI_MO.md")


def main():
    ap = argparse.ArgumentParser(description="Trợ lý Nhắc việc Thư viện Đồi Mơ")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--add")
    ap.add_argument("--priority", default="P1", choices=["P0", "P1"])
    ap.add_argument("--note", default="")
    ap.add_argument("--done")
    args = ap.parse_args()
    if args.add:
        add_task(args.add, args.priority, args.note)
    elif args.done:
        done_task(args.done)
    else:
        report(args.json)


if __name__ == "__main__":
    main()
