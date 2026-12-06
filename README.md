# Thư viện Đồi Mơ

Thư viện nghe và đọc trước giờ đi ngủ dành cho trẻ em và thanh thiếu niên (`8–18 tuổi`, trọng tâm `9–15 tuổi`) — **Copyright © Nancy & Liti**.

> **ĐỌC NGAY DÀNH CHO AGENT & DỰ ÁN BÊN NGOÀI:**
> Trước khi kết nối hoặc gửi sách nói/truyện/tranh minh họa vào Thư viện, bắt buộc đọc [BANG_QUY_DINH_THU_VIEN.md](./BANG_QUY_DINH_THU_VIEN.md) (hoặc chạy `./guibai rules` / `GET /api/submissions/rules`). Mọi xưởng bên ngoài chỉ có quyền nộp 1 chiều qua Cửa Kiểm Soát (`/api/submissions`), không có quyền điều hành Thư viện. Tại thư mục gốc của từng xưởng, hình ảnh luôn giữ chất lượng gốc chuẩn in ấn (`300 DPI`); khi đẩy qua Cửa Kiểm Soát, hệ thống Thư viện tự động tạo bản nén tối ưu cho Web/Mobile mà không làm thay đổi tệp gốc của xưởng.

Dự án này là nền tảng thư viện tuyển chọn, lưu trữ, trình diễn sách nói / sách đọc trước giờ đi ngủ theo triết lý **"Định vị hẹp, tri thức rộng, triết lý sâu"** (`Audio-First & Bedtime-First`) và quản trị xuất bản qua `/admin`. Mọi quy tắc giao diện, màu giấy cotton, chuẩn tiếng Việt `134/134` dấu, tách biệt kiến trúc, pháp chế và sổ nhắc việc đều tuân thủ tuyệt đối Hiến pháp [GEMINI.md](./GEMINI.md) (**Điều 1 – Điều 7**).

---

## Cấu trúc Thư mục Chuẩn (Kiến trúc v3.0 — Tinh gọn & Chống Quá tải)

```text
.
├── GEMINI.md                     # Hiến pháp bất khả xâm phạm (Điều 1–7)
├── BANG_QUY_DINH_THU_VIEN.md     # Quy tắc bắt buộc cho dự án & AI Agent bên ngoài
├── AGENTS.md                     # Rào chắn cho Agent ngoài & chỉ dẫn khung Next.js 16
├── README.md                     # Bản đồ tổng quan dự án (tài liệu này)
├── package.json                  # Scripts điều phối nhanh ở thư mục gốc
├── guibai                        # Công cụ 1 chiều cho xưởng ngoài nộp/cập nhật (/api/submissions)
├── xuatban                       # Công cụ điều hành của Chủ thư viện (audit, r2-migrate, nhac-viec...)
├── _inbox/                       # Hộp thư tiếp nhận gói thành phẩm 1 chiều + template manifest
│
├── frontend/                     # ỨNG DỤNG GIAO DIỆN ĐỘC LẬP (Next.js 16 · Cổng 3000)
│   ├── next.config.mjs           # Cấu hình Next.js, headers noindex & rewrites tương thích ngược
│   ├── src/
│   │   ├── app/                  # Các trang giao diện (/, /halls, /books, /episodes, /admin)
│   │   ├── components/           # 4 miền: admin/, layout/, library/, ui/
│   │   ├── context/              # LibraryPlayerContext (Web Audio GainNode & Hết tập dừng êm)
│   │   └── lib/                  # apiClient.ts (timeout + chịu lỗi), halls (8 Kệ), knowledge (30 Dòng)
│   └── public -> ../public       # Symlink tới kho tài sản tĩnh dùng chung
│
├── backend/                      # DỊCH VỤ API ĐỘC LẬP (Node.js + Hono TS · Cổng 4000)
│   ├── src/
│   │   ├── index.ts              # Server độc lập, /health, CORS, Range Request, onError
│   │   ├── cli/                  # localIngestBridge.ts & r2MigrateCli.ts (di trú Cloudflare R2)
│   │   ├── routes/               # library.ts, submissions.ts (/api/submissions), admin.ts (/api/admin)
│   │   └── lib/                  # repository.ts, r2.ts, imageOptimizer.ts, sanitizer.ts, cloudSync.ts
│   └── storage/uploads/          # Thư mục lưu tệp tải lên cục bộ tạm thời (gitignored)
│
├── public/                       # Tài sản tĩnh đang phát hành (tự chuyển sang R2 khi cấu hình R2_*)
│   ├── audio/                    # Các bản thu 48kHz phân ngăn theo [bookSlug]
│   ├── images/                   # Bìa sách (books/), tranh kệ (halls/), tranh tập (episodes/)
│   └── icons/                    # Biểu tượng ứng dụng & PWA
│
├── data/
│   ├── library_db.json           # Cơ sở dữ liệu thư viện cục bộ hiện hành (duy nhất 1 tệp chính)
│   └── backups/                  # Sao lưu xoay vòng tự động tối đa 5 bản (gitignored)
│
├── docs/
│   ├── handbook/                 # Sổ tay vận hành lõi, kiến trúc nội dung v3.0, pháp chế, R2 & sổ nhắc việc
│   └── specs/                    # Đặc tả sản phẩm & kỹ thuật của Nền tảng Thư viện (PRD, ARCHITECTURE, Demand-Driven)
│
├── scripts/                      # gui_thanh_pham.py, publish_to_library.py, watch_inbox.py,
│                                 # check_reminders.py, audit_library.py, web_image_optimizer.py
├── supabase/                     # Lược đồ PostgreSQL dự phòng cloud (schema.sql)
└── _archive/                     # Kho lưu trữ lịch sử cục bộ không đẩy Git (media cũ, spec v1, seed cũ)
```

---

## Bản đồ Tài liệu

### 1. Hiến pháp & Sổ tay Vận hành (`docs/handbook/`)
- [GEMINI.md](./GEMINI.md) — Hiến pháp Thư viện Đồi Mơ (Điều 1–7).
- [BANG_QUY_DINH_THU_VIEN.md](./BANG_QUY_DINH_THU_VIEN.md) — Bảng quy định 1 chiều dành cho các xưởng sản xuất bên ngoài.
- [SO_NHAC_VIEC_DOI_MO.md](./docs/handbook/SO_NHAC_VIEC_DOI_MO.md) — Sổ nhắc việc & ghi nhớ bền vững (`./xuatban nhac-viec`).
- [KIEN_TRUC_TRI_THUC_DOI_MO.md](./docs/handbook/KIEN_TRUC_TRI_THUC_DOI_MO.md) — Kiến trúc nội dung v3.0 (**8 Kệ Toàn Diện · 30 Dòng Nội dung · 38 Ý tưởng Bộ sách**).
- [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./docs/handbook/CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) — Cẩm nang pháp chế, bản quyền, sách nói AI và lộ trình xuất bản.
- [CAM_NANG_THU_VIEN_DOI_MO.md](./docs/handbook/CAM_NANG_THU_VIEN_DOI_MO.md) — Cẩm nang thiết kế *Ấn Bản Giấy Cotton*, chuẩn tiếng Việt và thông số media.
- [QUY_TRINH_THU_VIEN_DOI_MO.md](./docs/handbook/QUY_TRINH_THU_VIEN_DOI_MO.md) — Quy trình vận hành Không gian 6 Lớp và xét duyệt xuất bản `/admin`.
- [DAU_NOI_XUONG_SAN_XUAT.md](./docs/handbook/DAU_NOI_XUONG_SAN_XUAT.md) — Hướng dẫn đấu nối 1 chiều (`./guibai`, `_inbox/`) và cấp `Studio Token`.
- [DAU_NOI_CLOUDFLARE_R2_CDN.md](./docs/handbook/DAU_NOI_CLOUDFLARE_R2_CDN.md) — Hướng dẫn tách kho Audio/Media sang Cloudflare R2 (`0 USD` phí băng thông egress).
- [PROJECT_JOURNAL.md](./docs/handbook/PROJECT_JOURNAL.md) — Nhật ký tiến hóa dự án qua các chặng.

### 2. Đặc tả Sản phẩm & Kỹ thuật Nền tảng (`docs/specs/`)
- [PRD.md](./docs/specs/PRD.md) — Đặc tả sản phẩm Release 2.0 (*Audio-First & Bedtime-First*).
- [ARCHITECTURE.md](./docs/specs/ARCHITECTURE.md) — Kiến trúc v3.0 tách biệt Frontend/Backend, tự nén ảnh cổng vào & Dual-Engine (JSON cục bộ / Supabase + Cloudflare R2).
- [DESIGN_SYSTEM.md](./docs/specs/DESIGN_SYSTEM.md) — Hệ thống token thị giác *Ấn Bản Giấy Cotton*.
- [KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md](./docs/specs/KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md) — Đặc tả tính năng cấp Thư viện (`NV-09` nút `Quan tâm` & `NV-10` Thẻ Bạn đọc Gia đình Đồi Mơ).

---

## Lệnh Điều hành & Kiểm tra Nhanh

```bash
# 1. Khởi chạy cục bộ 2 dịch vụ độc lập
cd backend && pnpm run dev      # Backend API tại http://localhost:4000
cd frontend && pnpm run dev     # Frontend Web tại http://localhost:3000

# 2. Kiểm toán dung lượng, phát hiện tệp mồ côi & rà soát liên kết tài liệu
./xuatban audit

# 3. Điểm việc cần nhớ & kiểm tra trạng thái Cloudflare R2 CDN
./xuatban nhac-viec
./xuatban r2-status
./xuatban r2-migrate --dry-run
```
