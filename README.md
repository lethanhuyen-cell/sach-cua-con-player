# Thư viện Đồi Mơ

Sách đọc và nghe trước giờ ngủ — **Copyright © Nancy & Liti**.

Dự án này là nền tảng thư viện giới thiệu, lưu trữ, trình bày sách đọc / sách nói gia đình và quản trị xuất bản qua `/admin`. Mọi quy tắc giao diện, màu sắc giấy cotton, typography tiếng Việt và trải nghiệm đọc đều tuân thủ tuyệt đối Hiến pháp [GEMINI.md](./GEMINI.md) (*tách biệt hoàn toàn với khâu sáng tác nội dung gốc và vẽ tranh minh họa bên ngoài*).

---

## Cấu trúc Thư mục Chuẩn (Kiến trúc v2.0 — Tách biệt Frontend & Backend)

```text
.
├── GEMINI.md                     # Hiến pháp bất khả xâm phạm (Điều 1–4)
├── AGENTS.md                     # Chỉ dẫn khung Next.js App Router
├── README.md                     # Bản đồ tổng quan dự án
├── package.json                  # Scripts điều phối tiện lợi ở thư mục gốc
│
├── frontend/                     # ỨNG DỤNG GIAO DIỆN ĐỘC LẬP (Next.js 16 · Cổng 3000)
│   ├── package.json              # Thuần UI (Next.js, React 19, Tailwind — 0 SDK DB/R2)
│   ├── next.config.mjs           # Cấu hình Next.js, headers & rewrites tương thích ngược
│   ├── src/
│   │   ├── app/                  # Các trang giao diện (/, /halls, /books, /episodes, /admin)
│   │   ├── components/           # 4 miền: admin/, layout/, library/, ui/
│   │   ├── context/              # LibraryPlayerContext (Web Audio GainNode & tiến độ đọc/nghe)
│   │   └── lib/                  # apiClient.ts (timeout + chịu lỗi), halls, knowledge, presets
│   └── public/                   # Tài sản tĩnh: audio/, icons/, images/, sw.js
│
├── backend/                      # DỊCH VỤ API ĐỘC LẬP (Node.js + Hono TS · Cổng 4000)
│   ├── package.json              # Hono, Supabase SDK, AWS S3/R2 Presigner
│   ├── src/
│   │   ├── index.ts              # Server độc lập, /health, CORS, Range Request /uploads/*, onError
│   │   ├── routes/               # library.ts (/api/library, /api/episodes/:id) & admin.ts
│   │   └── lib/                  # repository.ts (JSON/Supabase), auth.ts, r2.ts, knowledge.ts
│   └── storage/uploads/          # Thư mục lưu tệp tải lên cục bộ (gitignored)
│
├── data/
│   ├── library_db.json           # Cơ sở dữ liệu thư viện cục bộ hiện hành
│   └── seeds/                    # Dữ liệu nguồn đồng bộ ban đầu
│
├── docs/
│   ├── handbook/                 # Sổ tay vận hành, nhật ký bàn giao & kiến trúc tri thức
│   ├── specs/                    # Hồ sơ đặc tả PRD, UX Flows, Design System, Architecture v2.0
│   └── mockups/                  # Bộ mockup đối chiếu 390px (package-a, spatial-v2)
│
├── scripts/                      # Công cụ Python đồng bộ và dựng dữ liệu sạch
├── supabase/                     # Lược đồ PostgreSQL dự phòng cloud (schema.sql)
└── _archive/                     # Lưu trữ cục bộ không đẩy Git (ảnh tham chiếu, kệ v1, backup cũ)
```

---

## Bản đồ Tài liệu

### Nền tảng & Sổ tay Vận hành (`docs/handbook/`)
- [GEMINI.md](./GEMINI.md) — Hiến pháp quy chuẩn Giao diện Đọc, truy cập mở và thẩm mỹ *Ấn Bản Giấy Cotton*.
- [PROJECT_JOURNAL.md](./docs/handbook/PROJECT_JOURNAL.md) — Nhật ký tiến hóa qua các chặng và trạng thái bàn giao dự án.
- [CAM_NANG_THU_VIEN_DOI_MO.md](./docs/handbook/CAM_NANG_THU_VIEN_DOI_MO.md) — Cẩm nang thiết kế, bảng màu, chuẩn tiếng Việt 134/134 dấu và thông số media.
- [QUY_TRINH_THU_VIEN_DOI_MO.md](./docs/handbook/QUY_TRINH_THU_VIEN_DOI_MO.md) — Quy trình vận hành Không gian 6 Lớp, xuất bản `/admin` và kiểm duyệt nâng cấp.
- [KIEN_TRUC_TRI_THUC_DOI_MO.md](./docs/handbook/KIEN_TRUC_TRI_THUC_DOI_MO.md) — Kiến trúc Tri thức v2.0 và danh mục xuất bản khai phóng (11–15 tuổi).

### Đặc tả Kỹ thuật & Mockup (`docs/specs/`, `docs/mockups/`)
- [ARCHITECTURE.md](./docs/specs/ARCHITECTURE.md) — Kiến trúc Dual-Engine (JSON cục bộ & Supabase + Cloudflare R2).
- [DESIGN_SYSTEM.md](./docs/specs/DESIGN_SYSTEM.md) — Hệ thống token thị giác *Ấn Bản Giấy Cotton*.
- [OPTIMAL_UX_DESIGN_BRIEF.md](./docs/specs/OPTIMAL_UX_DESIGN_BRIEF.md) — Đặc tả trải nghiệm Không gian 6 Lớp.
- [PRD.md](./docs/specs/PRD.md) · [PRD_REVIEW.md](./docs/specs/PRD_REVIEW.md) · [UX_FLOWS.md](./docs/specs/UX_FLOWS.md) · [SCREEN_SPECIFICATIONS.md](./docs/specs/SCREEN_SPECIFICATIONS.md) — Bộ hồ sơ đặc tả ban đầu.
- [Mockup Spatial v2](./docs/mockups/spatial-v2/README.md) · [Mockup Package A](./docs/mockups/package-a/README.md) — Bộ màn hình đối chiếu `390px`.

---

## Khởi chạy & Kiểm tra Cục bộ (2 Dịch vụ Độc lập)

```bash
# Terminal 1 — Chạy Backend API độc lập tại http://localhost:4000
cd backend && pnpm run dev

# Terminal 2 — Chạy Frontend Web độc lập tại http://localhost:3000
cd frontend && pnpm run dev

# Kiểm tra TypeScript & đóng gói riêng từng bên
cd backend && pnpm run typecheck && pnpm run build
cd frontend && pnpm run typecheck && pnpm run build
```
