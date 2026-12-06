# NHẬT KÝ & SỔ TAY BÀN GIAO DỰ ÁN THƯ VIỆN ĐỒI MƠ (`PROJECT_JOURNAL.md`)

**Cập nhật lần cuối:** `2026-12-06 22:30 (GMT+7)`  
**Định danh chính thức:** **Thư viện Đồi Mơ** (*Thư viện nghe và đọc trước giờ đi ngủ · 8–18 tuổi, trọng tâm 9–15 tuổi · Copyright © Nancy & Liti*)  
**Ranh giới dự án:** Thư viện chỉ đảm nhận tuyển chọn, lưu trữ, trình diễn sách nói / sách đọc trước giờ đi ngủ và quản trị xuất bản qua `/admin` — **tách biệt hoàn toàn** với khâu sáng tác nội dung gốc hay vẽ tranh minh họa bên ngoài.

---

## 1. Tóm tắt Kiến trúc & Các Quyết định Cốt lõi Đã Khóa Cứng

### A. Hành trình Không gian 6 Lớp (`Audio-First & Bedtime-First`), Định vị 5 Nấc & Truy cập Mở
1. **Truy cập mở không rào cản đăng nhập:** Bạn đọc và phụ huynh bấm link là vào thẳng Thư viện; không mã mời, không ép trẻ em tạo tài khoản; gắn `noindex, nofollow, noarchive`; chỉ khóa đăng nhập riêng tại `/admin`.
2. **Hành trình Không gian 6 Lớp chuẩn v3.0:**
   - *Lớp 1 — Cổng Đồi Mơ (mở theo yêu cầu qua nút `CỔNG` / `Ra Cổng`):* Vòm tranh Ngày/Đêm + đom đóm/đèn lồng nhẹ + nút `Mời vào!`.
   - *Lớp 2 — Không gian chung (`/` vào thẳng ngay từ SSR):* **Thẻ Nghe Tối Nay 1 chạm** luôn mở sẵn ở màn hình đầu tiên + bộ lọc biên độ tuổi `Tất cả · Khởi mở (8–11) · Suy tưởng (12–18)` + Slide gạt ngang `Có thể bạn sẽ thích` (tối đa `5` tập **100% đã có Audio**) + Lưới **8 Kệ chủ đề cân đối (`2×4` Mobile / `4×2` Desktop) + Kệ `Mới lên kệ`** + Dải kệ gỗ sồi `Tủ sách Đồi Mơ` (ưu tiên xếp sách có Audio lên đầu).
   - *Lớp 3 — Hệ thống 9 Kệ sách (`Mới lên kệ` + 8 Kệ Toàn Diện · 30 Dòng nội dung):* `Mới lên kệ`, `Thiên nhiên & Vũ trụ`, `Dòng chảy Nhân loại`, `Thế giới Hôm nay`, `Hiểu mình & Trưởng thành`, `Đời sống & Thực hành`, `Tư duy & Triết học`, `Văn chương & Nghệ thuật`, `Giải trí & Kỳ thú`.
   - *Lớp 4 — Không gian Kệ gỗ sồi (`/halls/[slug]`):* Khung tranh Hero Stage 2/3 + Wash màu nước Preset + gờ kệ gỗ sồi nâng đỡ bìa `3:4` sạch (tự chuyển hướng tương thích ngược mọi slug kệ cũ).
   - *Lớp 5 — Bàn mở sách & Mục lục (`/books/[slug]`):* Thanh định vị `Wayfinder`, `CHUNK_SIZE = 25`, hai vùng chạm Đọc chữ / Nghe audio, `defaultAutoNext: false` trên toàn bộ bộ sách.
   - *Lớp 6 — Trang đọc văn học & Trình phát buổi tối (`/episodes/[id]` & `Sleep Player`):* Tuân thủ tuyệt đối Điều 1 `GEMINI.md`, vi điều khiển `[⏸]` `0px` trên thanh `Sticky 42px`, tự lưu vị trí cuộn đọc chữ, mặc định `Hết tập dừng êm` giảm âm lượng `8s` qua Web Audio `GainNode`.
3. **Hệ thống Định vị Không gian 5 Nấc (`LibraryWayfinder`):**
   - 5 nấc liên tục: `Cổng Đồi Mơ` ➔ `Sảnh sách` ➔ `Kệ sách` ➔ `Bộ sách` ➔ `Tập truyện`.
   - Tích hợp đồng bộ ở thanh dính 42px và bên trong Trình phát ru ngủ toàn màn hình (`FullScreenPlayerDrawer`), hỗ trợ khay chuyển đổi không gian thông minh (`Wayfinder Tray`).
4. **Kỷ luật Ngôn ngữ Không Khẩu Hiệu:** Chuẩn hóa thuật ngữ "Kệ sách", mộc mạc, tự nhiên, không đóng kịch hay hô khẩu hiệu.

### B. Thẩm mỹ *Ấn Bản Giấy Cotton* & Công thái học Đêm
- Hệ màu Phương án A: Ngày `#F8F5EE` (chữ `#222923`, nhấn `#354F3E`, viền/tiến độ `#9E7B43` & chữ Đồng Cổ chuẩn AA `--accent-warm-text: #7C5C2B`), Đêm `#111613` (chữ `#EFE9DC`, nhấn `#89A892` & `#D4AC6E`) — tự động kích hoạt chế độ Đêm trong khung **`19:30 – 05:30`**.
- `0` emoji hệ điều hành, `0` tem đè bìa `3:4`, `0` *"Kỷ vật trong túi da"*, `0` caption dưới tranh, `0` Bottom Tab Bar.
- Tiếng Việt `134/134` ký tự qua `Lora` + `Be Vietnam Pro` (`vietnamese` subset); cấm tuyệt đối `Iowan Old Style`, `Charter`, `Athelas`, `Hoefler Text`, `Palatino`.

### C. Kiến trúc Tách biệt Frontend – Backend (Cô lập Lỗi Tuyệt đối — Điều 4 `GEMINI.md`)
- Hệ thống chia thành **2 ứng dụng độc lập hoàn toàn**: `frontend/` (Next.js App Router chạy cổng `3000`, thuần giao diện, 0 SDK DB/R2, 0 route `/api/*`) và `backend/` (Node.js + Hono TypeScript chạy cổng `4000`, đảm nhận REST API `/api/*`, `/health`, xác thực Admin, Supabase/JSON local, Cloudflare R2 và phục vụ `/uploads/*` có HTTP Range Request).
- Mọi giao tiếp từ Frontend sang Backend đi qua `frontend/src/lib/apiClient.ts` có timeout `8s` và `try/catch` an toàn: nếu Backend tạm ngắt hoặc bảo trì, Frontend vẫn trả `HTTP 200` và không sập toàn hệ thống.

### D. Cửa Kiểm Soát Biên Giới 1 Chiều & Đồng bộ Cập nhật Theo Phạm vi Dự án (Điều 5 `GEMINI.md`)
- Các dự án sản xuất bên ngoài kết nối về Thư viện qua **Cửa 1 chiều `/api/submissions`** (`./guibai` hoặc `_inbox/`), bị chặn `403` trước mọi API điều hành `/api/admin/*` và gắn **Thẻ Dự Án riêng (`StudioBinding`)** theo đúng `bookSlug` (lưu `SHA-256`).
- Mọi thành phẩm (tạo mới hoặc cập nhật cách đọc, hình ảnh, văn bản của chính bộ sách đó) đi qua **Buồng Khử Trùng 6 Tầng** (`Magic Bytes`, kiểm tra toàn vẹn `GEMINI.md`, `Path Jail` + hậu tố `SHA-8` phá cache CDN, tẩy 100% OS Emoji, lọc hộp *"Kỷ vật trong túi da"* & `caption`), cập nhật tại chỗ (`in-place`) ở chế độ Demo (`auto_publish`) hoặc chờ duyệt không gián đoạn web (`PendingEpisodeRevision`) ở chế độ Công khai (`review_draft`).

---

## 2. Nhật ký Tiến hóa Dự án (*Project Changelog*)

| Mốc thời gian | Chặng phát triển | Những thay đổi quan trọng đã hoàn thành |
| :--- | :--- | :--- |
| **24/11/2026** | **Chặng 1: Nền móng & Hiến pháp** | Thiết lập [GEMINI.md](../../GEMINI.md), chốt Phương án A *Ấn Bản Giấy Cotton*, khởi tạo Next.js App Router + Dual-Engine DB (`data/library_db.json` + Supabase/Cloudflare R2) và khu vực quản trị Xưởng sách `/admin`. |
| **25/11/2026** | **Chặng 2: Lên kệ 2 Bộ sách Đầu tiên** | Đưa lên kho xuất bản 2 bộ sách: *Lim và Mẹ Vacci* (`11` tập có 3 giọng đọc & tranh minh họa) và *Tiểu Hạt Dẻ Thích Ăn Vụng* (`21` tập đọc chữ), hoàn thiện bộ bìa màu nước `3:4` sạch. |
| **25/11 – Sáng 26/11** | **Chặng 3: Tối ưu Công thái học Phòng ngủ (Gói A & B)** | Rà soát UX qua `/grill-me`: gỡ bỏ thanh 3 tab đáy lặp nội dung, gom Tìm kiếm & Đã lưu thành `SearchAndSavedSheet`, bổ sung đồng bộ tiến độ cuộn đọc cho sách chữ (`litibook_reading_progress_v1`), tự bật Đêm ấm `19:30–05:30`, gắn nút dừng `[⏸]` `0px` khi cuộn sâu trang đọc, nâng cấp thanh Hẹn giờ 1 chạm *Hết tập dừng êm* (`fade-out 8s`), sinh bộ mockup Stitch Project `10062734016695037708`. |
| **Trưa 26/11/2026** | **Chặng 4: Kiến trúc Không gian 6 Lớp & Ngôn ngữ Tự nhiên** | Tái cấu trúc trải nghiệm dành cho bạn đọc nhỏ tuổi theo trình tự *Cổng Đồi Mơ → Sảnh sách → 6 Gian sách → Kệ gỗ sồi → Bàn mở sách → Trang đọc*; tích hợp bộ chọn 6 Gian vào `/admin/books/[id]`; sinh bộ mockup Stitch Project `12208283992779232055`; tinh lọc toàn bộ văn bản sang ngôn ngữ mộc mạc không khẩu hiệu; đóng gói trọn bộ Quy trình – Cẩm nang – Nhật ký. |
| **Chiều 26/11/2026** | **Chặng 5: Hoàn thiện Mobile-First Cổng Đồi Mơ, Đồng nhất Tranh & PWA Xuất bản Vercel** | Đồng nhất 100% khung cảnh **Thư viện Cây Sồi trên Đỉnh Đồi Mơ** xuyên suốt Ngày – Đêm (`896x1200`) – OpenGraph `16:9` (`1280x714`) – Icon vuông `public/icons/` (`512`, `192`, `180`, `32`): vòm sồi đại thụ liền mạch sum suê, vầng trăng ngoài tán lá ở góc trời trên trái, cột biển gỗ **`Thư viện Đồi Mơ`** chuẩn dấu kèm đèn lồng nhỏ, mẹ con nhà cáo ngủ bên sách mở, sóc ôm hạt dẻ, đôi chim nhỏ & giỏ sách mây bên thềm. Tối ưu giao diện điện thoại `100dvh` (`viewportFit: 'cover'`, `safe-area-inset-bottom`), khung tranh `3:4` bo góc `18px` hiển thị trọn vẹn không cắt góc trời + nút Sáng/Đêm nổi gọn góc trên phải, hoàn thiện `manifest.ts` + `appleWebApp` iOS Standalone và đẩy lên Vercel. |
| **Chiều 26/11/2026** | **Giai đoạn 6: Rà soát & Vá 9 Điểm Mù Thực Tế** | Sửa lỗi React Rules of Hooks tại `page.tsx`; thống nhất suy luận tập đọc chữ `isEpisodeReadingOnly` / `getEpisodeDurationLabel`; gỡ bẫy văng Cổng khi mở deep-link và ẩn `Mini-player` ở Cổng; hỗ trợ tối đa `2` bộ đang đọc/nghe dở trên Sảnh; khóa nhấn vào gian chưa có sách; hỗ trợ **Gian giao thoa (`+`)** để *Lim và Mẹ Vacci* + *Tiểu Hạt Dẻ* đồng thời sáng đèn **Gian Văn học** (`3/6` gian); bổ sung Web Audio `GainNode` giảm âm `8s` cho iOS Safari; đồng bộ mốc Đêm `19:30–05:30` & `<meta name="theme-color">` động; hoàn tất kiểm chứng `npm run typecheck && npm run build`. |
| **Chiều muộn 26/11/2026** | **Chặng 7: Khung Tranh 2/3 Màn Hình Đầu Tiên (`StorybookHeroStage`) & Bộ 14 Tranh Nội Thất Đồi Mơ** | Chốt qua `/grill-me` và triển khai `StorybookHeroStage` (`~2/3` chiều cao màn hình đầu tiên, giữ nguyên tỷ lệ `3:4` sạch 100% không đè chữ, chạm mở Lightbox toàn màn hình, `1/3` dưới hiện tiêu đề + nút chính + hé lộ mạch cuộn) trên toàn bộ Sảnh sách, 6 Gian sách, Tủ sách, Trang Bộ sách và các Tập truyện có tranh riêng; sáng tạo đồng bộ bộ `14` tranh màu nước bút sắt Ngày/Đêm cho Sảnh sách (`foyer-day/night.jpg`) và 6 Gian sách (`public/images/halls/*-day/night.jpg`) có các bạn thú rừng sinh hoạt yên bình. |
| **Tối 26/11/2026** | **Chặng 8: Đồng bộ Bản văn Mới & 7 Track Audio 48kHz Chặng 1 Tiểu Hạt Dẻ** | Cập nhật bản văn đã biên tập khử lỗi AI và gắn đủ `7` file MP3 `48kHz` giọng `Nam · Thiền Tâm Đức` (`01..07_THD_001..007_Thien_Tam_Duc_48kHz.mp3`, tổng `1h 24m 05s`) cho `ep-thd-01` → `ep-thd-07` trong `data/library_db.json`, dọn bỏ 2 file thu nháp cũ lệch bản văn và đẩy lên GitHub/Vercel (`commit 312e642`). |
| **Tối 26/11/2026** | **Chặng 9: Đồng bộ Trọn Bộ Bìa & 72 Tranh Minh Họa Dọc `3:4` *Miền Dâu Dại* (`v3.0`) Cho *Lim và Vacci*** | Cập nhật bìa đại diện bộ sách `lim-vacci-cover.jpg` (nhà hốc sồi ấm cúng `v3.0`), toàn bộ `11` bìa tập (`00`–`10`) và **`72` tranh minh họa cuộn dọc `3:4`** (`scene_01..08.jpg`, điểm nhìn nhân vật `30–50 cm` đan nét bút sắt màu nước không ám vàng, bỏ giỏ mây & bỏ đom đóm) neo chuẩn theo đoạn văn vào `data/library_db.json` (tự động mở khóa chế độ `[Đọc truyện | Xem tranh]` & Lightbox cho cả 10 tập `01`–`10`, bảo toàn nguyên vẹn 21 tập *Tiểu Hạt Dẻ* và 29 bản thu 48kHz). |
| **Đêm 26/11/2026** | **Chặng 10: Hoàn thiện Định vị 5 Nấc (`LibraryWayfinder`), Chuẩn hóa Kệ Sách & Đóng Gói Bộ Quy Trình Chuẩn Cuối** | Phát triển và tích hợp toàn diện thành phần `LibraryWayfinder` 5 nấc (`Cổng` ➔ `Sảnh` ➔ `Kệ` ➔ `Bộ` ➔ `Tập`) kèm khay chuyển đổi không gian thông minh trên toàn bộ các trang và bên trong Trình phát ru ngủ; chuẩn hóa thống nhất thuật ngữ "Kệ sách" (`Kệ Khoa học & Tự nhiên`, `Kệ Ẩm thực & Nếp nhà`, v.v.); cập nhật hàm điều hướng mượt mà `navigateToGate` / `navigateToFoyer` không gián đoạn âm thanh; lưu trữ và đóng gói toàn diện Cẩm nang & Quy trình vận hành chuẩn cuối. |
| **Tối 27/11/2026** | **Chặng 11: Chuẩn hóa 5 Kệ Sách Mới, Kiến trúc Tri thức v2.0 (11–15 tuổi) & Metadata Liên ngành** | Tinh gọn hệ thống Kệ giao diện thành `5` Kệ chủ đạo kèm `10` tranh Ngày/Đêm đồng bộ (`Thiên nhiên kỳ thú`, `Chuyện xưa và thế giới`, `Thế giới hôm nay`, `Lớn lên mỗi ngày`, `Vườn trí tuệ`); ban hành [KIEN_TRUC_TRI_THUC_DOI_MO.md](./KIEN_TRUC_TRI_THUC_DOI_MO.md) (`6` Trụ cột, `18` Dòng sách + `V.3` dự phòng Toán học, Danh mục ưu tiên Lớp 6); nâng cấp `data/library_db.json` lên `schemaVersion: "2.0"`, gắn nhãn tri thức liên ngành & mạch kết nối (`curiosityTrails`) cho `2` bộ / `32` tập (chuyển *Tiểu Hạt Dẻ* sang `7–13 tuổi`), bổ sung bộ lọc độ tuổi, tìm kiếm khái niệm xuyên ngành và trình gắn nhãn CMS v2.0. |
| **Đêm 27/11/2026** | **Chặng 12: Mở rộng Lưới 6 Kệ Cân đối & Kệ Gợi ý Tự thích ứng *"Có thể bạn sẽ thích"*** | Chốt qua `/grill-me` và thiết kế thử nghiệm Stitch MCP (Project `3092093985773902605`): nâng mục *"Các kệ sách"* từ `5` lên `6` kệ (`2×3` Mobile, `3×2` Tablet/Desktop) bằng cách giữ nguyên `5` kệ chủ đề (`THEMATIC_HALLS`) và bổ sung kệ tuyển chọn **`Có thể bạn sẽ thích`** (`CURATED_HALL`, dùng cặp tranh Ngày/Đêm `van-hoc-dong-thoai-day/night.jpg` và sắc nhấn Đồng Cổ); xây dựng động cơ chấm điểm Hybrid (`src/lib/recommendations.ts`) kết hợp hành vi đọc/nghe trên thiết bị với đề cử từ Admin; nâng cấp `/halls/co-the-ban-se-thich` dạng 2 tầng (*Bộ sách gợi ý trên kệ gỗ sồi* + *Tập truyện gợi ý tiếp nối* 1 chạm); bổ sung Tab 4 **`Kệ gợi ý`** tại `/admin` (`src/app/api/admin/recommendations/route.ts`) và đồng bộ `data/library_db.json` (`2` bộ, `33` tập). |
| **Sáng 28/11/2026** | **Chặng 13: Chuẩn hoá Cấu trúc Thư mục Dự án** | Tạo [README.md](../../README.md) làm bản đồ gốc; gom tài liệu và mockup vào `docs/` (`handbook/`, `specs/`, `mockups/`); gom dữ liệu nguồn vào `data/seeds/`; chuẩn hoá `public/audio/lim-va-me-vacci/` và `public/images/episodes/lim-va-me-vacci/` theo `[slug]` đồng nhất với `tieu-hat-de` kèm `rewrites()` tương thích ngược trong `next.config.mjs`; phân nhóm `src/components/` thành 4 miền (`admin/`, `layout/`, `library/`, `ui/`); xoá các bản sao media trùng lặp (~310 MB) và đưa ảnh tham chiếu nháp, ảnh kệ v1, bản sao lưu tĩnh cũ vào `_archive/` (gitignored). |
| **Tối 03/12/2026** | **Chặng 14: Tách biệt Độc lập Frontend & Backend (Cô lập Lỗi Tuyệt đối)** | Bổ sung **Điều 4** vào [GEMINI.md](../../GEMINI.md) và nâng cấp [ARCHITECTURE.md](../specs/ARCHITECTURE.md) lên **v2.0 (Decoupled)**. Tách nguyên khối Next.js cũ thành 2 dịch vụ độc lập hoàn toàn: **`backend/`** (Node.js + Hono TypeScript cổng `4000`, `Dockerfile`, `/health`, CORS, xác thực song song Cookie + `Bearer` token chống chặn cookie chéo miền trên iOS Safari, Range Request `/uploads/*` và `app.onError`) và **`frontend/`** (Next.js App Router cổng `3000`, gỡ sạch `@supabase/supabase-js`, `@aws-sdk/*`, `src/app/api/*`, giao tiếp duy nhất qua `frontend/src/lib/apiClient.ts` có timeout `8s` & Graceful Degradation, nối `frontend/public -> ../public` để tương thích 100% với các script xuất sách tự động bên ngoài). Đã kiểm thử E2E toàn diện 3 bộ sách, luồng `/admin` và cô lập lỗi thực tế. |
| **Đêm 03/12/2026** | **Chặng 15: Kiểm toán & Tối ưu Giao diện Theo Chuẩn UI/UX Pro Max (3 Gói)** | **Gói 1 (Hiến pháp & Ban đêm):** Thêm `--accent-warm-text: #7C5C2B` (WCAG AA `> 5.2:1`), `variant="reader"` trên `LibraryWayfinder` (`← [Tên bộ sách] / Trang chủ / Tập XX`), giới hạn tranh xen mạch đọc `max-h-[68dvh] object-contain`, nới vùng chạm nút Header (`38×38px`), tách `A-/A+` khỏi nút Sáng/Đêm và nâng thanh tua `.bedtime-range` lên `32px`. **Gói 2 (Accessibility & Mobile):** Chống iOS Safari auto-zoom (`text-base sm:text-xs`), chuyển Mini-player sang `<button>` ngữ nghĩa, hoàn thiện focus-trap + `Escape` + khóa cuộn nền + mở khóa trẻ em bằng phím `Space`/`Enter`, `:focus-visible`, `scroll-padding-top/bottom` và `prefers-reduced-motion`. **Gói 3 (SSR & Quản trị):** Mở thẳng Sảnh từ SSR (`hasPassedGate = true`, bỏ chờ hydrate trắng trang), `fetchPriority="high"`/`decoding="async"`, đồng bộ nhãn `/saved` (`Đang đọc & nghe`), mở rộng `/admin` lên `920px` trên desktop kèm nút Hiện/Ẩn mật khẩu. Đã xác minh sạch lỗi bằng `tsc --noEmit` và `next build --webpack`. |
| **Chiều 04/12/2026** | **Chặng 16: Cửa Kiểm Soát Đấu Nối Xưởng Ngoài, Khử Trùng 6 Tầng & Đồng Bộ Cập Nhật Theo Từng Bộ Sách** | Ban hành **Điều 5** vào [GEMINI.md](../../GEMINI.md) và lập hướng dẫn [DAU_NOI_XUONG_SAN_XUAT.md](./DAU_NOI_XUONG_SAN_XUAT.md). Triển khai **Cửa Kiểm Soát Biên Giới 1 Chiều**: tách `SUBMIT_API_KEY` + `/api/submissions` (`./guibai`, `scripts/gui_thanh_pham.py`, `_inbox/` + `scripts/watch_inbox.py`) khỏi cổng quản trị `/api/admin/*` (`./xuatban`, khóa `403` mọi leo thang quyền); xây dựng **Buồng Khử Trùng 6 Tầng** (`backend/src/lib/sanitizer.ts`: `verifyConstitutionIntegrity`, `verifyMediaMagicBytes`, `Path Jail` + hậu tố `SHA-8`, tẩy 100% OS Emoji, lọc hộp *"Kỷ vật túi da"* & `caption` & câu kết MC, đan tranh `3:4` tự động); bổ sung **Thẻ Dự Án theo Bộ sách (`StudioBinding`)** khóa chặt quyền cập nhật theo `bookSlug`; hỗ trợ **Cập nhật Thành phẩm tại chỗ (`in-place`)** ở chế độ Demo (`auto_publish`) và **Bản cập nhật chờ duyệt (`PendingEpisodeRevision`)** không gián đoạn web ở chế độ Công khai (`review_draft`); nâng cấp `/admin` với Hàng đợi Xét duyệt hợp nhất (Duyệt/Hủy cập nhật, Duyệt/Từ chối tập mới, Cấp/Đổi mã dự án), tự động đẩy Git an toàn lên Vercel Cloud (`cloudSync.ts`) và thêm lệnh khóa bất biến Hiến pháp `chflags uchg GEMINI.md` (`./xuatban lock-constitution`). |
| **Tối 04/12/2026** | **Chặng 17: Tái cấu trúc Không gian chung 3 Tầng, Kệ số 1 *"Mới lên kệ"* & Slide Gợi ý Nội dung Tương tự** | Đổi kệ *"Có thể bạn sẽ thích"* cũ thành **`Mới lên kệ`** (`/halls/moi-len-ke`, redirect tương thích ngược từ `/halls/co-the-ban-se-thich` & `/halls/sach-moi-len-ke`) và đưa lên vị trí đầu tiên trong `LIBRARY_HALLS` (`frontend/src/lib/halls.ts` & `backend/src/lib/halls.ts`), bên trong trưng bày `6` bộ sách mới/vừa cập nhật trên kệ gỗ sồi + `12` tập mới đẩy gần nhất theo `publishedAt`/`createdAt` (không bị rỗng sau 14 ngày). Thay lưới xếp chồng *"Tủ sách nổi bật"* đầu trang chủ bằng Slide gạt ngang **`Có thể bạn sẽ thích`** (tối đa `5` tập truyện, `scroll-snap`, nút `<` `>` trên desktop, chấm vị trí & hé mép thẻ kế tiếp trên di động) vận hành bởi động cơ gợi ý tương đồng đa tầng (`curiosityTrails`, `topicKeywords`, `crossCuttingConcepts`, cụm từ khóa ngữ nghĩa tiếng Việt `extractContentTokens`, `primaryLine` & kệ chủ đề, tối đa `2` tập/bộ, Cold-Start chọn `5` tập từ `5` bộ khác nhau). Thay khối cuối trang chủ bằng dải kệ gỗ sồi gạt ngang 1 hàng **`Tủ sách Đồi Mơ`** kèm liên kết `Tất cả (N)` (`8` bộ sách, `53` tập hiện hành). Đã vượt qua `tsc --noEmit` cả 2 bên, `next build --webpack` và kiểm thử trình duyệt Sáng/Đêm trên Desktop (`1280×800`) & Mobile (`390×844`). |

---

## 3. Bản đồ Chỉ mục Tài liệu & Tài sản Dự án

### Tài liệu Cốt lõi (`docs/handbook/`)
1. [GEMINI.md](../../GEMINI.md) — **Hiến pháp bất khả xâm phạm** (Điều 1–7).
2. [SO_NHAC_VIEC_DOI_MO.md](./SO_NHAC_VIEC_DOI_MO.md) — **Sổ Nhắc Việc & Ghi Nhớ Bền Vững** (`./xuatban nhac-viec`).
3. [KIEN_TRUC_TRI_THUC_DOI_MO.md](./KIEN_TRUC_TRI_THUC_DOI_MO.md) — **Kiến trúc Nội dung v3.0 (8 Kệ · 30 Dòng · 38 Ý tưởng Bộ sách · 8–18 tuổi)**.
4. [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) — **Cẩm nang Pháp chế, Bản quyền, Sách nói AI & Lộ trình Xuất bản**.
5. [QUY_TRINH_THU_VIEN_DOI_MO.md](./QUY_TRINH_THU_VIEN_DOI_MO.md) — **Bộ Quy trình Vận hành Chuẩn cuối**.
6. [CAM_NANG_THU_VIEN_DOI_MO.md](./CAM_NANG_THU_VIEN_DOI_MO.md) — **Cẩm nang Thiết kế & Vận hành Chuẩn cuối**.
7. [DAU_NOI_XUONG_SAN_XUAT.md](./DAU_NOI_XUONG_SAN_XUAT.md) · [DAU_NOI_CLOUDFLARE_R2_CDN.md](./DAU_NOI_CLOUDFLARE_R2_CDN.md) — **Đấu nối Xưởng ngoài 1 chiều & Hạ tầng CDN Cloudflare R2**.
8. [PROJECT_JOURNAL.md](./PROJECT_JOURNAL.md) — **Nhật ký & Sổ tay Bàn giao Toàn diện**.

### Đặc tả Sản phẩm & Kỹ thuật Nền tảng Thư viện (`docs/specs/`)
- [PRD.md](../specs/PRD.md) — Hồ sơ Đặc tả Sản phẩm Release 2.0 (*Audio-First & Bedtime-First*).
- [ARCHITECTURE.md](../specs/ARCHITECTURE.md) — Kiến trúc v3.0 tách biệt độc lập Frontend (`frontend/`) & Backend (`backend/`), Dual-Engine Supabase + Cloudflare R2.
- [KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md](../specs/KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md) — Đặc tả tính năng cấp Thư viện (`NV-09` nút `Quan tâm` & `NV-10` Thẻ Bạn đọc Gia đình Đồi Mơ).
- *(Các tài liệu lịch sử Phase 1–2, Stitch Mockups và đề án riêng của từng xưởng sáng tác không lưu trong `docs/` của Thư viện).*

### Giai đoạn 06/12/2026 — Hoạch định Mô hình Demand-driven Publishing, Thẻ Bạn đọc Đồi Mơ & Bàn giao Đề án Sách `GU.` về Xưởng
- **Phỏng vấn chốt đặc tả Pha 1 (`NV-09`, thực hiện sau 20/12/2026):** Thêm nút `Quan tâm` / `Đã quan tâm` cho mọi tập *"Đang biên tập"* (ẩn số lượng phía bạn đọc, bố cục 2 dòng gọn trên di động, toggle ẩn danh không lưu IP/PII), bảng xếp hạng *"Nhu cầu bạn đọc"* trong `/admin` (giữ lịch sử tập đã lên kệ) và `GET /api/submissions/interests` (read-only theo `Studio Token`).
- **Hoạch định Pha 2 & Pha 3 (`NV-10`):** Lưu trữ đặc tả cấp Thư viện tại [KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md](../specs/KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md) — gồm *Hộp thư Đồi Mơ* (Gửi câu hỏi & Đề xuất chủ đề bọc giáp 4 lớp chống PII/spam) và lộ trình **Thẻ Bạn đọc Gia đình Đồi Mơ** theo mô hình **Tài khoản Phụ huynh Tự nguyện** (*Optional Parent-Owned Account* qua Supabase Auth Magic Link, không khóa cổng mở).
- **Bàn giao Đề án Sản xuất `GU.` về Xưởng riêng (`NV-11`):** Hoàn thiện quy chuẩn kỹ thuật tương thích lõi Reader cho cuốn **GU. — Thời trang, màu sắc và nghệ thuật tạo nên phong cách riêng** (`8 Phần · 64 Chương`, 11–18 tuổi, Kệ `van-chuong-nghe-thuat` + `doi-song-thuc-hanh`, dòng `VII.5`) và bàn giao toàn bộ hồ sơ đề án về thư mục riêng của Xưởng (`/Users/mac/Desktop/SÁCH NÓI LITI/GU`), giữ kho tài liệu Thư viện tinh gọn đúng ranh giới nền tảng.

### Giai đoạn Tối 06/12/2026 — Chuyển đổi Định hướng Chiến lược Toàn diện `v3.0` (`Audio-First & Bedtime-First` · 8 Kệ · 30 Dòng · 38 Đề án Bộ sách)
- **Định vị & Hiến pháp mới ([GEMINI.md](../../GEMINI.md), [PRD.md](../specs/PRD.md), [KIEN_TRUC_TRI_THUC_DOI_MO.md](./KIEN_TRUC_TRI_THUC_DOI_MO.md) `v3.0`):** Khóa công thức *"Định vị hẹp, tri thức rộng, triết lý sâu"* — thư viện nghe trước giờ đi ngủ (`Audio-First & Bedtime-First`, phân biệt rạch ròi với nội dung ru ngủ công thức) cho độ tuổi `8–18` (trọng tâm nguồn lực `9–15 tuổi`, liên độ tuổi).
- **Kiến trúc 8 Kệ Toàn Diện · 30 Dòng Nội dung · 38 Ý tưởng Bộ sách:** Mở rộng thành 8 Kệ cân đối `2×4` / `4×2` (*Thiên nhiên & Vũ trụ · Dòng chảy Nhân loại · Thế giới Hôm nay · Hiểu mình & Trưởng thành · Đời sống & Thực hành · Tư duy & Triết học · Văn chương & Nghệ thuật · Giải trí & Kỳ thú*), bao phủ trọn vẹn cả tri thức khai phóng, đời sống thực hành và giải trí lành mạnh (hài hước, trinh thám suy luận, chòm sao/con giáp văn hóa, chuyện lạ có thật).
- **Nâng cấp Giao diện & Dữ liệu (`v3.0`):** Mở sẵn *Thẻ Nghe Tối Nay 1 chạm* ngay màn hình đầu tiên của Sảnh; khóa cứng `defaultAutoNext: false` (`Hết tập dừng êm`) trên toàn bộ 13 bộ sách; đổi thanh lọc sang `Tất cả · Khởi mở (8–11) · Suy tưởng (12–18)`; xếp sách có Audio lên đầu, gắn dòng mảnh `Đang biên tập` dưới tên sách chưa có bản thu và khóa gợi ý buổi tối 100% có Audio; chuẩn hóa `author: "Nancy & Liti"` cho 5 bộ khảo cứu, nâng *Đèn Lồng Đất Việt* lên `8–14 tuổi`, đổi *Mật Mã Hành Tinh Sống*.
- **Hệ thống AI Agent Liên Xưởng (`CD_008`):** Tách `Dual-Track` mỹ thuật `3:4` (Track A cho đồng thoại thú nhỏ; Track B khắc bút sắt & màu nước nhân văn cho sách `9–18t`, bỏ ép vẽ 6–8 tranh cơ học), ban hành gói kỹ năng `bien-tap-khai-phong-doi-mo` và phát chỉ đạo `[CD_008]` tới toàn bộ các xưởng qua Phòng Họp `./hop`.

### Giai đoạn Đêm 06/12/2026 — Kiểm toán Dung lượng, Tinh gọn Thư mục, Nén Ảnh Cổng Vào & Sẵn sàng Hóa Cloudflare R2 (`Chặng 18`)
- **Kiểm toán & Dọn sạch Media mồ côi (`Gói 1`):** Tách `48,62 MB` tệp trùng lặp/mồ côi ra khỏi `public/` (`0` tệp mồ côi, `0` `.DS_Store`), lưu trữ các tệp tĩnh thời GitHub Pages cũ vào `_archive/`, đồng thời **bảo toàn nguyên vẹn 100% chất lượng mọi bức tranh đang dùng**.
- **Tinh gọn `data/`, `scripts/` & Bộ Tự Nén Ảnh Web tại Cửa Kiểm Soát (`Gói 2`):** Đưa sao lưu tự động vào `data/backups/` (xoay vòng tối đa `5` bản), lưu trữ script/seed v1 vào `_archive/`, bổ sung `./xuatban audit` ([audit_library.py](../../scripts/audit_library.py)). Luật hóa và tự động hóa quy tắc: **tại thư mục gốc của các xưởng sách, ảnh giữ chuẩn in ấn (`300 DPI`, `≤ 25 MB`); chỉ khi đẩy qua cổng vào Thư viện, hệ thống mới tự sinh bản thu gọn chuẩn Web (`≤ 1200×1600px`, `JPEG quality 84`) mà không sửa tệp gốc của xưởng** ([web_image_optimizer.py](../../scripts/web_image_optimizer.py) & [imageOptimizer.ts](../../backend/src/lib/imageOptimizer.ts)).
- **Tái cấu trúc Tài liệu 3 Ngăn & Sẵn sàng Hóa Cloudflare R2 CDN (`Gói 3 & Gói 5`):** Phân tách `docs/` thành `handbook/`, `specs/` (3 đặc tả sống), `plans/` (cất đặc tả/mockup Phase 1–2 cũ sang `_archive/`); hoàn thiện `r2MigrateCli.ts`, lệnh `./xuatban r2-status` & `./xuatban r2-migrate` và cẩm nang [DAU_NOI_CLOUDFLARE_R2_CDN.md](./DAU_NOI_CLOUDFLARE_R2_CDN.md) để sẵn sàng rút `59` bản thu Audio (`412,79 MB`) lên R2 ngay khi điền khóa `R2_*`.

---

## 4. Trạng thái Dự án Hiện tại & Bàn giao Đóng máy (Handover Status)

- **Kiến trúc Hệ thống (`v3.0`):** Tách rời hoàn toàn 2 dịch vụ độc lập **`frontend/`** (cổng `3000`) và **`backend/`** (cổng `4000`), cả 2 đều vượt qua `tsc --noEmit`, `build` và `./xuatban audit` với `0` lỗi, `0` tệp mồ côi, `0` liên kết đứt.
- **Cổng Tiếp Nhận, Tự Nén Ảnh Web & Cloudflare R2:** Hoàn thiện Cửa Kiểm Soát 1 chiều (`./guibai`, `_inbox/`, `/api/submissions`), `StudioBinding`, Buồng Khử Trùng 6 Tầng, tự động nén ảnh Web không chạm ảnh gốc in ấn của xưởng, và tích hợp sẵn đầu nối trực tiếp + công cụ di trú **Cloudflare R2 CDN** (`./xuatban r2-status`, `./xuatban r2-migrate`).
- **Kho Sách & Giao Diện Hiện Hành (Đêm 06/12/2026):** Kho đang phục vụ **`13` bộ sách xuất bản, `9` kệ sách (`Mới lên kệ` + `8` kệ chủ đề cân đối · `30` dòng nội dung), `54` tập đã xuất bản và `59` bản thu `48kHz`**; toàn bộ 13 bộ sách đã khóa `defaultAutoNext: false` (`Hết tập dừng êm`) và mở sẵn *Thẻ Nghe Tối Nay 1 chạm* ngay màn hình đầu tiên của Sảnh.
- **Trạng thái Đóng máy An toàn:** Toàn bộ tiến trình máy chủ dev/test cục bộ đều dừng sạch, sẵn sàng vận hành ổn định lâu dài.

---

## 5. Chỉ dẫn Vận hành Nhanh (`Quick Start`)

1. **Khởi chạy 2 dịch vụ độc lập (nếu phát triển giao diện cục bộ):**
   ```bash
   cd backend && pnpm run dev   # http://localhost:4000
   cd frontend && pnpm run dev  # http://localhost:3000
   ```
2. **Đấu nối dự án ngoài, Kiểm toán & Điều hành Thư viện:**
   ```bash
   # Dự án ngoài gửi mới hoặc cập nhật thành phẩm của đúng bộ sách mình:
   ./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham"

   # Chủ thư viện kiểm toán dung lượng, nhắc việc, điều hành & di trú R2:
   ./xuatban audit
   ./xuatban nhac-viec
   ./xuatban r2-status
   ./xuatban r2-migrate --dry-run
   ./xuatban mode demo          # hoặc ./xuatban mode public
   ./xuatban watch
   ./xuatban lock-constitution
   ```
