# SỔ NHẮC VIỆC & GHI NHỚ BỀN VỮNG — THƯ VIỆN ĐỒI MƠ

| Thuộc tính | Thông tin |
| :--- | :--- |
| **Mục đích** | Lưu lại mọi đầu việc, quyết định và chốt chặn quan trọng phát sinh khi trao đổi, để không bị trôi theo cuộc trò chuyện. Agent điều hành có trách nhiệm ghi sổ và nhắc lại theo **Điều 7** [GEMINI.md](../../GEMINI.md). |
| **Tra cứu nhanh** | `./xuatban nhac-viec` (bản điểm việc + đối soát dữ liệu thật) |
| **Thêm việc** | `./xuatban nhac-viec --add "Nội dung" --priority P0 --note "Ghi chú"` |
| **Đánh dấu xong** | `./xuatban nhac-viec --done NV-01` |
| **Tài liệu liên quan** | [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) · [KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md](../specs/KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md) · [DAU_NOI_CLOUDFLARE_R2_CDN.md](./DAU_NOI_CLOUDFLARE_R2_CDN.md) · [PROJECT_JOURNAL.md](./PROJECT_JOURNAL.md) |
| **Phạm vi** | Chỉ dành cho Chủ thư viện và Agent điều hành Thư viện. Xưởng sản xuất bên ngoài không đọc/sửa sổ này. |

---

## Phần 1. Việc Ưu tiên Cao — Bắt buộc trước khi Mở rộng Phát hành Công khai (P0)

| Mã | Mức độ | Trạng thái | Nội dung đầu việc & Hành động cụ thể | Ghi chú / Mốc nhắc |
| :--- | :--- | :--- | :--- | :--- |
| NV-01 | P0 | [Chờ xử lý] | **Đăng ký Nhãn hiệu tại Cục Sở hữu trí tuệ** cho "Thư viện Đồi Mơ", "Lim và Vacci", "Tiểu Hạt Dẻ" (Nhóm 09, 16, 41). Nguyên tắc nộp trước được ưu tiên (*First-to-File*). | Nhắc trước mọi hoạt động quảng bá công khai |
| NV-02 | P0 | [Chờ xử lý] | **Lập Hồ sơ Ánh xạ Bút danh về Tác giả Thể nhân & Đăng ký Quyền tác giả:** đã đổi `author` của 5 bộ khảo cứu sang bút danh chung `Nancy & Liti` trên dữ liệu gốc; cần hoàn thiện Phiếu ánh xạ `Nancy & Liti` và `Giáo sư Cú` về căn cước thể nhân thật trong Hồ sơ Pháp chế ngoại tuyến. | Bắt buộc trước khi gỡ `noindex` |
| NV-03 | P0 | [Chờ xử lý] | **Kiểm toán giấy phép TTS tại các xưởng:** chỉ dùng `VieNeu-TTS-v3-Turbo` (`Apache-2.0`), loại bỏ checkpoint `0.3B GGUF` (`CC BY-NC 4.0`); lưu văn bản đồng ý riêng cho mọi giọng thu mẫu từ người thật. | Bắt buộc trước phát hành rộng rãi |
| NV-04 | P0 | [Chờ xử lý] | **Ký Hợp đồng Liên kết Xuất bản Điện tử với Nhà xuất bản** có chức năng xuất bản điện tử để có Quyết định xuất bản & mã ISBN cho các bộ sách chủ lực (Giai đoạn A). | Lộ trình A — Cẩm nang Pháp chế Chương 3 |
| NV-05 | P0 | [Chờ xử lý] | **Bổ sung dòng Minh bạch AI, Tuyên bố Quyền riêng tư Trẻ em & email tiếp nhận khiếu nại 24h** lên chân trang / trang giới thiệu bộ sách (Luật AI 134/2025/QH15, Luật BVDLCN 91/2025/QH15). | Làm ngay trước khi mở `index` |

---

## Phần 2. Việc Quản trị, Nội dung & Lộ trình Dài hạn (P1)

| Mã | Mức độ | Trạng thái | Nội dung đầu việc & Hành động cụ thể | Ghi chú / Mốc nhắc |
| :--- | :--- | :--- | :--- | :--- |
| NV-06 | P1 | [Chờ xử lý] | **Lưu kho ngoại tuyến mã băm `SHA-256` & nhật ký biên tập 3 vòng** cho từng bộ sách (trường `illustrator` trên cả 41 bộ sách trong DB đã được điền đầy đủ). | Hồ sơ gốc bộ sách |
| NV-07 | P1 | [Chờ xử lý] | **Lưu danh mục tối thiểu 03 nguồn khoa học cấp 1 độc lập** cho các bộ sách lịch sử – khoa học, phòng rủi ro phái sinh sách dịch thương mại. | Các xưởng tri thức thực hiện |
| NV-08 | P1 | [Chờ xử lý] | **Đánh giá thời điểm sang Giai đoạn B (Đơn vị phát hành độc lập):** lập doanh nghiệp, tên miền `.vn`, máy chủ đặt tại Việt Nam + DRM, nộp đề án Cục Xuất bản, In và Phát hành. | Khi đủ quy mô thương mại |
| NV-09 | P1 | [Chờ xử lý] | Triển khai tính năng nút 'Quan tâm' cho mọi tập 'Đang biên tập' (ẩn số lượng phía bạn đọc, 'Đang biên tập' dưới tên tập + nút 'Quan tâm'/'Đã quan tâm' góc phải, toggle ẩn danh không lưu IP/PII, bảng xếp hạng 'Nhu cầu bạn đọc' trong /admin giữ lịch sử tập đã lên kệ + API read-only GET /api/submissions/interests theo Studio Token) | Thực hiện sau 20/12/2026 — Đã có sẵn 720 mục tập dự kiến trên 41 bộ sách để đo nhu cầu — Xem [KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md](../specs/KE_HOACH_DEMAND_DRIVEN_PUBLISHING_VA_THE_BAN_DOC.md) |
| NV-10 | P1 | [Chờ xử lý] | Triển khai **Thẻ Bạn đọc Gia đình Đồi Mơ** & **Hồ sơ riêng cho từng thành viên trong gia đình (`Family Profiles`)** theo mô hình Tài khoản Phụ huynh Tự nguyện (*Optional Parent-Owned Account* qua Supabase Auth Magic Link, không khóa cổng mở): tách lịch sử nghe tiếp & gợi ý cho nhà có nhiều con lệch tuổi (`8–18t`), cho phép phụ huynh chọn sẵn nội dung buổi tối, đồng bộ lượt `Quan tâm`, gửi thông báo tập mới. | Mở rộng công khai (sau NV-09 & song hành NV-01..NV-05) |
| NV-11 | P1 | [Chờ xử lý] | **Nghiệm thu Mốc 1 & Mốc 2 của Xưởng `GU.` (`/Users/mac/Desktop/SÁCH NÓI LITI/GU`, slug `gu-thoi-trang-va-phong-cach`):** Đề án và lệnh giao việc đã chuyển về thư mục riêng của Xưởng `GU.` (trên Web đã mở sẵn khung 8 Phần · 16 tập tiêu biểu). Chờ Xưởng trình duyệt **Mốc 1** (Đề cương 64 chương + 5 mẫu Artboard `3:4`) và **Mốc 2** (Pilot 3 chương mẫu + 01 Audio dẫn nhập `4–6 phút`) trước khi cấp `Studio Token`. | Theo dõi tại thư mục Xưởng `/Users/mac/Desktop/SÁCH NÓI LITI/GU` |
| NV-12 | P1 | [Chờ xử lý] | **Kích hoạt Bucket Cloudflare R2 & chạy `./xuatban r2-migrate --apply --archive-local`:** Đã xây xong toàn bộ hạ tầng R2 tự động + CLI di trú (`r2MigrateCli.ts`) + hướng dẫn [DAU_NOI_CLOUDFLARE_R2_CDN.md](./DAU_NOI_CLOUDFLARE_R2_CDN.md). Chỉ cần điền 5 biến `R2_*` vào `backend/.env` để rút `>412 MB` Audio `48kHz` khỏi Git/Vercel (`$0` phí băng thông egress). | Tạm hoãn tối 06/12 — Hẹn xử lý ngày 07/12/2026: bật gói R2 miễn phí ($0/10GB) tại dash.cloudflare.com -> lấy 5 biến R2_* -> chạy ./xuatban r2-migrate --apply --archive-local |
| NV-13 | P1 | [Chờ xử lý] | **Xây dựng "Kho Nền Tối Thiểu 60 Tập Audio (`9–15 tuổi`)" & Đặt hàng Bộ Tứ Mở Màn Đợt 1:** hoàn thiện Mùa 1 (`5–8` tập/bộ) cho các bộ hạt nhân đã mở (*1001 Chuyện Để Nghĩ*, *Mùa Cây Thay Lá Mới*, *Chiếc La Bàn*, *Giải Mã Văn Minh*, *Khúc Quanh Lịch Sử*, *Ngọn Đèn Bên Kia Bầu Trời*, *Đèn Lồng Đất Việt*) và ưu tiên đặt hàng Xưởng làm trước **Bộ Tứ Mở Màn** (*Câu Lạc Bộ Thám Tử Đêm Khuya*, *12 Chòm Sao & 12 Con Giáp*, *Tiếng Cười Dưới Tán Sồi*, *Chuyến Tàu Đêm*). | Theo quy hoạch [KIEN_TRUC_TRI_THUC_DOI_MO.md](./KIEN_TRUC_TRI_THUC_DOI_MO.md) (`v3.1` — 41 bộ sách) |
| NV-14 | P1 | [Chờ xử lý] | **Tuyển chọn & Mở xưởng dịch Toàn văn (`Unabridged`) 2–4 tác phẩm cho "Mùa I — Những Đêm Đọc Sách Cùng Đồi Mơ":** Khung 3 Ngăn trong Kệ VII (*Tác phẩm Nguyên bản Đồi Mơ · Kinh điển Văn chương Việt Nam · Kinh điển Văn chương Thế giới*) và dải tự bật sáng ngoài Sảnh chính đã thiết kế sẵn. Khi mở Mùa I, chọn tổ hợp cân bằng Việt – Đông – Tây (vd: *Thạch Lam / Nguyễn Huy Tưởng* + *Trăng non Tagore / Trang Tử* + *Gió qua rặng liễu / Oscar Wilde*), dịch mới 100% từ nguyên tác *Public Domain*, có `Tập 00` Mở quyển + lời khơi `20–30 giây` (`* * *`) của Người Thủ Thư, tạm gác sách vướng Trademark (*Hoàng tử bé*, *Thỏ Peter*). | Theo Phần 5 [KIEN_TRUC_TRI_THUC_DOI_MO.md](./KIEN_TRUC_TRI_THUC_DOI_MO.md) |

---

## Phần 3. Nguyên tắc Chốt chặn Phải Luôn Nhớ

1. Không gỡ `robots: noindex` tại `frontend/src/app/layout.tsx` khi chưa hoàn tất đủ `NV-01` đến `NV-05`.
2. Không sản xuất audio khi bản thảo gốc chưa qua tối thiểu 03 vòng rà soát điểm mù và chưa được Chủ dự án duyệt tường minh.
3. Khi chuyển sang vận hành công khai, chạy `./xuatban mode public` để mọi gói nộp mới vào Hàng đợi xét duyệt `/admin` thay vì tự lên kệ.

---

## Phần 4. Nhật ký Việc Đã Hoàn Tất

| Mã | Ngày hoàn tất | Nội dung |
| :--- | :--- | :--- |
| NV-00 | 2026-12-04 | Xây dựng Cẩm nang Pháp chế 6 chương; hiến định hóa **Điều 6** vào `GEMINI.md` và **Bảng 6** vào `BANG_QUY_DINH_THU_VIEN.md`. |
| NV-00b | 2026-12-04 | Thiết lập Sổ Nhắc Việc, lệnh `./xuatban nhac-viec` và **Điều 7** `GEMINI.md` về cơ chế ghi sổ & nhắc việc. |
| NV-00c | 2026-12-06 | Tái định vị chiến lược toàn diện **Thư viện Đồi Mơ v3.0** (*Audio-First & Bedtime-First · Giáo dục Khai phóng, Đời sống Thực hành & Giải trí Lành mạnh `8–18 tuổi`, trọng tâm `9–15 tuổi`*): nâng cấp **8 Kệ Toàn Diện · 30 Dòng Nội dung · 38 Ý tưởng Bộ sách**, mở *Thẻ Nghe Tối Nay 1 chạm*, khóa `defaultAutoNext: false` toàn bộ 13 bộ sách, chuẩn hóa tác giả `Nancy & Liti`, tách `Dual-Track` mỹ thuật và phát chỉ đạo liên xưởng lên Phòng Họp. |
| NV-00d | 2026-12-07 | Đối chiếu quốc tế & nâng cấp **Quy hoạch Danh mục Thư viện Đồi Mơ `v3.1`** qua `/grill-me`: hoàn thiện **8 Kệ · 30 Dòng · 41 Bộ sách** (thêm *Trạm Không Gian Số 9* & *Chuyến Tàu Đêm*, tích hợp *Tiểu sử vật nhỏ quanh giường* vào `#12` & `#39`, gọt sắc gọn tên nhóm `#14`–`#39`, phân tách thuần Dòng cho `#06, #07, #09`, khóa tỷ lệ `40–50% Việt Nam` và điền đủ `148` Phần · `720` Tập đề cương Mùa 1 trên Web). |
| NV-00e | 2026-12-07 | Thiết kế & triển khai khung **3 Ngăn Kệ Văn chương & Nghệ thuật** (*Tác phẩm Nguyên bản Đồi Mơ · Kinh điển Văn chương Việt Nam · Kinh điển Văn chương Thế giới*) + cơ chế tự bật sáng chuyên mục xuyên kệ **“Những Đêm Đọc Sách Cùng Đồi Mơ”** trên Sảnh chính + cụm điều khiển `/admin` & Hiến chương Ấn bản Toàn văn (`Unabridged 100%`, `Tập 00` + lời khơi Thủ thư `20–30 giây` ngăn `* * *`, `0` lời bình cuối tập). |
