# ARCHITECTURE — Thư viện Đồi Mơ (Phiên bản 3.0 — Tách biệt Frontend & Backend · Dual-Engine R2)

| Thuộc tính | Thông tin |
| :--- | :--- |
| **Tham chiếu sản phẩm** | [GEMINI.md](../../GEMINI.md) (Điều 1–7) · [PRD.md](./PRD.md) Release 2.0 · [DAU_NOI_CLOUDFLARE_R2_CDN.md](../handbook/DAU_NOI_CLOUDFLARE_R2_CDN.md) |
| **Mục tiêu kiến trúc** | Cô lập lỗi tuyệt đối giữa Frontend & Backend, tự động nén ảnh Web tại cổng nộp (bảo toàn ảnh gốc chuẩn in tại xưởng), tách kho Media sang Cloudflare R2 (`0 USD` egress), tương thích tốt iOS Safari/Android Chrome |
| **Trạng thái** | Đã đồng bộ theo Hiến pháp [GEMINI.md](../../GEMINI.md) Điều 4, Điều 5 & Kiến trúc v3.0 |

---

## 1. Tổng quan Kiến trúc Hệ thống (Tách biệt Frontend – Backend)

```text
┌────────────────────────────────────────────────────────────────────┐
│                    Người nghe (Mobile-first)                       │
│     PWA / Web App (iOS Safari, Android Chrome, Desktop)            │
│   • Mở thẳng Thư viện (không cổng mã mời / không bắt đăng nhập)   │
│   • Persistent Audio Player (Media Session API + Local Resume)     │
└───────────────────────────────┬────────────────────────────────────┘
                                │ HTTPS
┌───────────────────────────────▼────────────────────────────────────┐
│           FRONTEND ĐỘC LẬP (`frontend/` — Next.js App Router)      │
│             Cổng mặc định: 3000 · Deploy riêng (VD: Vercel)        │
│   • Chỉ lo giao diện: /, /halls/*, /books/*, /episodes/*, /admin/* │
│   • 0 kết nối trực tiếp DB / R2 · Gọi API qua `apiClient.ts`       │
│   • Graceful Degradation: Backend lỗi -> Frontend vẫn sống         │
└───────────────────────────────┬────────────────────────────────────┘
                                │ REST API (HTTPS + CORS + Cookie)
┌───────────────────────────────▼────────────────────────────────────┐
│           BACKEND API ĐỘC LẬP (`backend/` — Node.js + Hono TS)     │
│        Cổng mặc định: 4000 · Deploy riêng (Render/Fly/VPS/Docker)  │
│   • Health Check: GET /health                                      │
│   • Public API:   GET /api/library, GET /api/episodes/:id          │
│   • Admin API:    /api/admin/{login,session,books,episodes,...}    │
│   • Global Error Handler: bắt mọi ngoại lệ, không sập tiến trình   │
└──────────────┬──────────────────────────────────┬──────────────────┘
               │                                  │
               ▼                                  ▼
┌──────────────────────────────┐   ┌─────────────────────────────────┐
│   Cơ sở dữ liệu & Auth       │   │   Lưu trữ Media (Audio & Ảnh)   │
│   Supabase (PostgreSQL)      │   │   Cloudflare R2 (10GB · 0đ BW)  │
│   (hoặc data/library_db.json)│   │   (hoặc backend/storage/uploads)│
│ • books, parts, episodes     │   │ • Audio MP3/M4A (Range Request) │
│ • voice_profiles, audio      │   │ • Ảnh bìa 3:4 & Tranh xen kẽ    │
│ • illustrations              │   │ • Tải trực tiếp Presigned PUT   │
│ • Admin Session HMAC Cookie  │   │ • Không giới hạn băng thông nghe│
└──────────────────────────────┘   └─────────────────────────────────┘
```

### Lý do chọn ngăn xếp (Tech Stack Rationale)
1. **Frontend độc lập (`frontend/` — Next.js App Router + TypeScript + Tailwind CSS):**
   - Hỗ trợ Persistent Layout để **Mini-player không bao giờ bị ngắt âm thanh** khi người nghe chuyển trang giữa Trang chủ → Bộ sách → Tập.
   - Hoàn toàn sạch khỏi phụ thuộc DB/Storage; deploy, rollback và nâng cấp giao diện độc lập không động chạm Backend.
2. **Backend API độc lập (`backend/` — Node.js + Hono TypeScript):**
   - Siêu nhẹ, chạy trên chuẩn Web Fetch API, xử lý CORS + Cookie + Multipart Upload + Global Error Handling gọn gàng.
   - Triển khai trên tiến trình/dịch vụ riêng biệt (VPS, Docker, Render, Railway, Fly.io...); nếu Backend cần khởi động lại hoặc nâng cấp, Frontend không bị sập theo.
2. **Supabase (PostgreSQL + Auth):**
   - Lưu trữ cấu trúc quan hệ sạch (`books → parts → episodes → audio_tracks / illustrations`, kèm `voice_profiles`).
   - Xác thực tài khoản Chủ thư viện (`ADM-001`) sẵn sàng, an toàn, có Row Level Security (RLS).
   - Cho phép xuất dữ liệu chuẩn SQL/JSON bất cứ lúc nào (`BKP-001`, `NFR-012`).
3. **Cloudflare R2 cho Audio & Hình ảnh:**
   - Tệp audiobook 48kHz có dung lượng lớn (~10–20MB/tập). R2 miễn phí 10GB lưu trữ và **0 đồng phí băng thông tải ra (Zero Egress)** — tránh phát sinh chi phí bất ngờ khi cả nhà nghe lại mỗi tối.
   - Hỗ trợ chuẩn **HTTP Range Requests (`206 Partial Content`)** bắt buộc để tua mượt và phát nền ổn định trên iOS Safari (`NFR-005`).
   - Upload trực tiếp từ trình duyệt bằng **Presigned PUT URL** (không bị giới hạn kích thước 4.5MB của Vercel Serverless Function khi chủ thư viện tải file audio 20MB).
   - *(Phương án thay thế gọn 1 nhà cung cấp: dùng **Supabase Storage** nếu muốn chỉ quản lý 1 tài khoản duy nhất; tuy nhiên gói miễn phí Supabase giới hạn 1GB storage và 2GB egress/tháng, dễ chạm trần khi thư viện có >30 tập audio 48kHz).*

---

## 2. Mô hình Dữ liệu (PostgreSQL Schema)

```text
voice_profiles (1) ──< audio_tracks
books (1) ──< parts (0..N) ──< episodes (1..N) ──< audio_tracks (0..N)
   │                                │
   └────────< episodes (khi không   └──< illustrations (0..N)
              chia phần)
```

### Bảng chính
1. **`books`** (Bộ sách)
   - `id` (UUID, PK), `slug` (text, unique), `title` (text, not null)
   - `description` (text), `author` (text), `illustrator` (text), `age_range` (text)
   - `rights_confirmed` (boolean, default false — xác nhận quyền sử dụng hợp lệ, `DEC-02`)
   - `cover_url` (text — tỷ lệ chuẩn `3:4`), `cover_focal_point` (`top` | `center` | `bottom`)
   - `theme_preset` (`moss` | `ochre` | `rosewood` | `lavender` — 4 preset chuẩn WCAG AA)
   - `default_auto_next` (boolean, default false), `show_episode_numbers` (boolean, default true)
   - `sort_order` (int, default 0)
   - `status` (`draft` | `published`)
   - `created_at`, `updated_at`, `deleted_at` (Thùng rác / soft delete, `DEC-05`)

2. **`parts`** (Phần / Mùa — tùy chọn trong bộ sách)
   - `id` (UUID, PK), `book_id` (UUID, FK → `books.id`)
   - `title` (text, not null), `description` (text), `cover_url` (text)
   - `sort_order` (int, default 0)

3. **`episodes`** (Tập)
   - `id` (UUID, PK), `book_id` (UUID, FK → `books.id`), `part_id` (UUID, nullable, FK → `parts.id`)
   - `episode_code` (text — VD: `00`, `01`), `title` (text, not null), `summary` (text)
   - `category_tag` (text)
   - `cover_url` (text, nullable — rỗng sẽ kế thừa từ `part` → `book`)
   - `content_markdown` (text — bản chữ chuẩn Markdown, tối đa `30.000` từ)
   - `word_count` (int, tự tính khi lưu)
   - `is_text_only` (boolean, default false — hỗ trợ `OPD-03`)
   - `sort_order` (int, default 0)
   - `status` (`draft` | `published`)
   - `published_at`, `created_at`, `updated_at`, `deleted_at` (Thùng rác)

4. **`voice_profiles`** (Danh mục Hồ sơ Giọng đọc dùng chung toàn thư viện — `MAJ-05`)
   - `id` (UUID, PK), `voice_key` (text, unique — VD: `female_my_duyen`, `male_thien_tam_duc`)
   - `display_name` (text, not null — VD: `Giọng Nữ · Mỹ Duyên`)
   - `narrator_name` (text), `notes` (text), `created_at`

5. **`audio_tracks`** (Bản thu âm / Đa giọng đọc)
   - `id` (UUID, PK), `episode_id` (UUID, FK → `episodes.id`), `voice_profile_id` (UUID, FK → `voice_profiles.id`)
   - `audio_key` (text — đường dẫn object trong R2, VD: `books/{book_id}/ep-{id}/{random-id}.mp3`)
   - `duration_seconds` (int — tự trích xuất trên trình duyệt khi tải lên)
   - `file_size_bytes` (bigint — trần `≤ 60MB`), `mime_type` (text)
   - `is_default` (boolean, default false), `sort_order` (int), `updated_at` (phát hiện bản thu thay thế cho `PUB-003`)

6. **`illustrations`** (Tranh minh họa gắn với tập — tối đa `20` tranh/tập, nguồn ảnh gốc chuẩn in tại xưởng `≤ 25 MB`/ảnh, Thư viện tự thu gọn bản Web `≤ 1200×1600px` JPEG 84%)
   - `id` (UUID, PK), `episode_id` (UUID, FK → `episodes.id`)
   - `image_url` (text), `alt_text` (text — phục vụ trợ năng; trên trang đọc, ảnh `![alt](url)` hiển thị gọn theo chiều dọc trang, giới hạn chiều cao hợp lý mà không cắt xén hình và **0 hộp chú thích**)
   - `sort_order` (int, default 0)

---

## 3. Truy cập Trực tiếp, Chặn Lập chỉ mục & Xác thực Quản trị

1. **Mở thẳng cho Người nghe & Chặn máy tìm kiếm (`PRV-001`, `NFR-007`):**
   - Người nghe mở đường dẫn là vào thẳng Trang chủ Thư viện (không cổng mã mời, không bắt đăng nhập).
   - `robots.txt` chặn toàn bộ bot (`Disallow: /`), header HTTP `X-Robots-Tag: noindex, nofollow, noarchive` trên mọi route.
2. **Luồng xác thực Quản trị tách biệt (`ADM-001`):**
   - Đường dẫn riêng `/admin/login` dùng Supabase Auth (Email + Mật khẩu của Chủ thư viện), khóa tạm 15 phút sau 5 lần nhập sai liên tiếp, hỗ trợ đặt lại mật khẩu qua email và nút **"Đăng xuất tất cả thiết bị quản trị"**.
   - Row Level Security (RLS) & API phía server chỉ cho phép đọc các bản ghi `status = 'published' AND deleted_at IS NULL` với người nghe và khóa toàn bộ thao tác ghi (`POST/PUT/DELETE` sách, tập, voice profiles, upload media) cho phiên Admin hợp lệ.

---

## 4. Chiến lược Kỹ thuật Trình phát Audio & Di động

1. **Persistent Player Architecture:**
   - `<audio>` element đặt ở tầng Root Layout (Context/Store dùng chung), đảm bảo chuyển trang không làm tải lại hay ngắt tiếng.
2. **Media Session API (`PLY-003`):**
   - Cập nhật `navigator.mediaSession.metadata` (tên tập, tên bộ sách, ảnh bìa) và gắn handler `play`, `pause`, `seekbackward (-15s)`, `seekforward (+15s)`, `previoustrack`, `nexttrack`.
3. **Sleep Timer Fade-out trên iOS Safari (`PLY-006`, `CRIT-06`):**
   - *Lưu ý kỹ thuật quan trọng:* Trên iOS Safari, thuộc tính `audio.volume` là chỉ đọc (read-only) theo chính sách của Apple khi phát nền.
   - *Giải pháp:* Trên Desktop/Android giảm dần `audio.volume` từ `100% -> 0%` trong `8 ± 2 giây` cuối trước khi `Paused`; trên iOS Safari khóa màn hình đảm bảo dừng chính xác tại mốc hẹn giờ (`±2 giây`), lưu nguyên vị trí và không chuyển sang tập sau.
4. **Lưu tiến độ cục bộ (`OPD-02`, `PLY-004`, `DEC-04`):**
   - Lưu vào `localStorage` (throttle 5 giây/lần và ngay khi `pause` / `pagehide`): `{ episodeId, voiceKey, trackUpdatedAt, positionSeconds, durationSeconds, completed, updatedAt }`.
   - Tập đang dở (< 95%) phát tiếp lùi lại `2–3 giây`; tập đã xong (`completed = true` hoặc `≥ 95%`) bấm Phát lại tự về `00:00`. Nếu `trackUpdatedAt` thay đổi và vị trí cũ vượt quá thời lượng bản thu mới (hoặc lệch `> 10%`), tự đặt lại `00:00`.
5. **Tải tệp bền bỉ, Tự động Tối ưu Ảnh Web & Đồng bộ R2 (`ADM-006`, `ADM-007`, `DEC-06`):**
   - Kiểm tra sớm giới hạn tệp: Audio `≤ 60MB` (`MP3/M4A`), Hình ảnh nguồn `≤ 25MB` (`JPG/PNG/WebP` — giữ nguyên bản gốc chuẩn in tại xưởng, Cửa Kiểm Soát Thư viện tự sinh bản nén chuẩn Web `≤ 1200×1600px` JPEG 84%), tối đa `5` giọng/tập, `20` tranh/tập, `30.000` từ/tập.
   - Tải trực tiếp lên Cloudflare R2 bằng Presigned URL hoặc Server-side `PutObject` (`r2.ts`, kèm `Cache-Control: immutable` và hậu tố `SHA-8`); tự động lưu nháp form soạn thảo vào `localStorage` mỗi 3 giây (`draft:{episodeId}`).
   - Thay Crop canvas phức tạp bằng **khung xem trước `3:4` chọn điểm căn (`top` | `center` | `bottom`)** (`MAJ-08`).
   - Tệp media không còn tham chiếu được phát hiện tức thì qua `./xuatban audit` và lưu trữ an toàn vào `_archive/`.

---

## 5. Công cụ Di trú Cloudflare R2 (`r2MigrateCli.ts`) & Sao lưu Xoay Vòng (`BKP-001`)

- **Di trú kho Media sang Cloudflare R2 (`./xuatban r2-status` & `./xuatban r2-migrate`):**
  - Thực thi qua `backend/src/cli/r2MigrateCli.ts`: kiểm tra kết nối trực tiếp tới R2, đẩy toàn bộ bản thu `48kHz` (và tùy chọn tranh minh họa) từ `public/` lên R2 CDN với chống tải trùng (`HeadObject`), tự tạo bản backup an toàn trước khi cập nhật URL trong `data/library_db.json` và hỗ trợ rút tệp cũ vào `_archive/migrated-to-r2/`.
- **Sao lưu 1 chạm & Van chống phình (`BKP-001`):**
  - Nút **"Sao lưu JSON"** trong `/admin` xuất file JSON toàn bộ thư viện; khi chạy cục bộ, `repository.ts` tự động xoay vòng tối đa **5 bản sao lưu** trong `data/backups/` (gitignored) để thư mục `data/` luôn gọn sạch.

---

## 6. Lộ trình Triển khai (4 Milestones)

| Giai đoạn | Phạm vi chính | Kết quả kiểm chứng |
| :--- | :--- | :--- |
| **M1 — Nền tảng & Xác thực Quản trị** | Khởi tạo Next.js + Tailwind (Phương án A) + Supabase Schema (`6` bảng: `books`, `parts`, `episodes`, `voice_profiles`, `audio_tracks`, `illustrations`) + Kho lưu trữ Media + Đăng nhập Admin tách biệt (`/admin/login`, khóa 15p/5 lần sai) + Header `noindex` | Người nghe mở thẳng `/` không rào cản; `/admin` bảo mật chặt chẽ; đạt `AC-07`, `AC-12`. |
| **M2 — Trải nghiệm Người nghe, Giao diện Đọc & Audio Player** | Trang chủ, Tủ sách đa dự án, Chi tiết Bộ/Phần/Mục lục Tập, **Giao diện Đọc nhiều chữ chuẩn Hiến pháp** (0 hộp phụ, 1 thanh chọn giọng `36px`, tranh gọn không chú thích), Persistent Mini/Full Player, Đổi giọng tuyến tính, Sleep Timer, Sáng/Đêm ấm, Kid Lock | Đạt `AC-01` → `AC-04`, `AC-09`, `AC-10`, `AC-11` trên iOS Safari & Android Chrome. |
| **M3 — Giao diện Quản trị & Xuất bản** | CRUD Bộ/Phần/Tập, Voice Profiles, Upload audio/ảnh có `%` & giới hạn dung lượng, Khung bìa `3:4` chọn điểm căn, Trình soạn thảo lưu nháp, Xem trước `390px`, Vòng đời `Nháp/Đang ẩn ↔ Đã xuất bản` + `Thùng rác` | Đạt `AC-05`, `AC-06` — tự đăng tập mới 100% không chạm code. |
| **M4 — Chuẩn hóa dữ liệu, Backup & Tinh chỉnh** | Nhập & làm sạch bộ *Lim & Mẹ Vacci* (`OPD-05`: bỏ `relic`/`icon`/`caption`, chuẩn hóa tiêu đề & Markdown), Xuất Backup JSON (`BKP-001`), PWA Manifest, kiểm thử hiệu năng 4G & toàn bộ `AC-01..12` | Đạt `AC-08` và toàn bộ tiêu chí nghiệm thu Release 1.0 + Hiến pháp `GEMINI.md`. |
