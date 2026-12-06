# KẾ HOẠCH & NGHIÊN CỨU: MÔ HÌNH DEMAND-DRIVEN PUBLISHING & THẺ BẠN ĐỌC ĐỒI MƠ

> **Ngày lập:** 06/12/2026 · **Trạng thái:** Đã chốt định hướng · **Mốc bắt đầu Pha 1:** Sau 20/12/2026  
> **Phạm vi:** Cấp độ Thư viện (độc lập hoàn toàn với các xưởng sáng tác bên ngoài)  
> **Căn cứ & Liên kết:** [GEMINI.md](../../GEMINI.md) (Điều 1–7) · [SO_NHAC_VIEC_DOI_MO.md](../handbook/SO_NHAC_VIEC_DOI_MO.md) (`NV-09`, `NV-10`) · [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](../handbook/CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) · [PROJECT_JOURNAL.md](../handbook/PROJECT_JOURNAL.md)

---

## 1. Tóm tắt Điều hành (BLUF)

**Định hướng chiến lược:** Phát triển **Thư viện Đồi Mơ** theo mô hình **Demand-driven Publishing (Phát triển nội dung dựa trên nhu cầu độc giả)** ở cấp độ Thư viện, kết hợp lộ trình xây dựng **Thẻ Bạn đọc Đồi Mơ / Bạn đọc VIP** để sở hữu tệp độc giả trung thành lâu dài:

- **Không xáo trộn xưởng sản xuất:** Mọi tương tác diễn ra ở tầng Thư viện; Chủ thư viện giữ toàn quyền phê duyệt thứ tự ưu tiên (*Human-in-the-Loop*), tuyệt đối không để yêu cầu của độc giả tự động trở thành mệnh lệnh giao việc cho các xưởng/agent sản xuất.
- **Tái sử dụng ~70% hạ tầng sẵn có:** Hệ thống đã có sẵn `Part.plannedEpisodes` ([types.ts](../../backend/src/lib/types.ts)), mục lục quy hoạch ([BookPlannedOutline.tsx](../../frontend/src/components/library/BookPlannedOutline.tsx)), cơ chế phân quyền xưởng `StudioBinding` và nền tảng **Supabase**.

**05 nguyên tắc thiết kế bắt buộc (đã đối chiếu Hiến pháp `GEMINI.md` & `Luật BVDLCN 91/2025/QH15`):**
1. **Ẩn hoàn toàn con số lượt quan tâm phía bạn đọc** (`NV-09`) — chỉ hiện `Quan tâm` ↔ `Đã quan tâm` để tránh biến thư viện thành cuộc thi độ nổi tiếng; con số xếp hạng chỉ hiện trong `/admin` (và bản read-only cho xưởng theo đúng `bookSlug`).
2. **Thông báo & Tài khoản theo 2 giai đoạn:**
   - *Pha 1–2 (sau 20/12/2026):* Mở cửa hoàn toàn + **Thông báo cục bộ Zero-PII** (`localStorage`).
   - *Pha 3 (mở rộng công khai, `NV-10`):* **Thẻ Bạn đọc Đồi Mơ / Bạn đọc VIP** theo mô hình **Tài khoản Phụ huynh Tự nguyện (*Optional Parent-Owned Account*)** qua Supabase Auth (*Magic Link*, không khóa cổng đọc) để gửi thông báo đẩy / Email *"Thư Đồi Mơ"*, đồng bộ vị trí nghe dở và mở quyền lợi VIP.
3. **Chuẩn hóa ngôn ngữ pháp lý:** Dùng **`Quan tâm` · `Gửi câu hỏi` · `Đề xuất chủ đề`** (không dùng từ *"Đặt hàng"* trên giao diện công khai để tránh hiểu nhầm thành giao dịch thương mại trước khi hoàn tất giấy phép xuất bản điện tử tại Điều 6.5).
4. **Bọc giáp 4 lớp cho "Hộp thư Đồi Mơ":** Nhắc không điền PII + tự động che SĐT/email phía Backend + Honeypot/Rate-limit chống spam + giữ kín 100% trong `/admin` (không hiển thị công khai) + cờ *"Cần lưu tâm"* cho tín hiệu tâm lý nhạy cảm ở trẻ.
5. **Cô lập dữ liệu tương tác:** Tách riêng hoàn toàn khỏi `data/library_db.json` để tránh mất dữ liệu khi đồng bộ Cloud hoặc khi xưởng nộp thành phẩm.

---

## 2. Đặc tả Chốt Pha 1 — Nút "Quan tâm" (`NV-09`, thực hiện sau 20/12/2026)

Các quyết định đã thống nhất qua phiên `/grill-me` ngày 06/12/2026:

1. **Phạm vi áp dụng:** Mọi tập *"Đang biên tập"* (chưa lên kệ) ở **tất cả các bộ sách** (kể cả bộ 0 tập lẫn bộ đã lên kệ một phần).
2. **Hiển thị phía bạn đọc:** **Ẩn hoàn toàn con số**; chỉ hiện trạng thái của chính bạn đọc (`Quan tâm` ↔ `Đã quan tâm`).
3. **Bố cục trên di động ([BookPlannedOutline.tsx](../../frontend/src/components/library/BookPlannedOutline.tsx)):**
   - Giữ gọn chuẩn *Ấn Bản Giấy Cotton* (Điều 3): chữ mảnh `Đang biên tập` (hoặc `Đang sản xuất` / `Dự kiến` nếu bật 3 mức) đặt ngay dưới tên tập; góc phải là nút mảnh `Quan tâm` / `Đã quan tâm` (dùng màu nhấn `accentColor` và icon SVG nét mảnh, 0 emoji).
4. **Cơ chế ghi nhận & Quyền riêng tư:**
   - **Bật/tắt (Toggle)** 1 lần mỗi trình duyệt (lưu trạng thái trong `localStorage`) + chống spam ẩn danh phía Backend bằng mã phiên ngẫu nhiên băm một chiều, **không lưu IP thật hay dữ liệu cá nhân**.
5. **Khai thác số liệu (`/admin` & Cổng Xưởng):**
   - Trong `/admin` ([AdminDashboardClient.tsx](../../frontend/src/components/admin/AdminDashboardClient.tsx)): Thêm mục **Nhu cầu bạn đọc** xếp hạng các tập theo số lượt quan tâm cao nhất (lọc theo bộ sách).
   - Cho xưởng ngoài: Mở `GET /api/submissions/interests` (read-only), xác thực bằng `X-Studio-Token` hiện có theo đúng ranh giới `StudioBinding` (mỗi xưởng chỉ xem được bộ sách mình phụ trách).
6. **Vòng đời số liệu khi tập lên kệ:**
   - Khi tập xuất bản chính thức, trên web tự chuyển sang nút `Đọc`; trong `/admin` bảng ưu tiên mặc định chỉ hiện tập *chưa lên kệ*, nhưng **giữ lại lịch sử** lượt quan tâm của tập *đã lên kệ* (có bộ lọc đối chiếu).

---

## 3. Khung Cân bằng Sản xuất & Quy trình Vận hành

```mermaid
flowchart LR
    Reader["Bạn đọc\n(Đọc tự do / Thẻ Phụ huynh tự nguyện)"] -->|"1. Quan tâm (Toggle)"| API1["POST /api/library/interests/toggle"]
    Reader -->|"2. Gửi câu hỏi / Đề xuất chủ đề"| API2["POST /api/library/mailbox"]
    Reader -.->|"Pha 2: LocalStorage | Pha 3: Email/Push"| Notif["Thông báo tập mới lên kệ"]

    API1 --> Store["Kho Dữ liệu Tương tác Độc lập\n(Supabase + data/reader_demand.json)"]
    API2 -->|"Lọc PII + Honeypot + Rate-limit"| Store

    Store --> Admin["/admin — Báo cáo Nhu cầu\n(Chủ thư viện duyệt & cân đối 60/40)"]
    Store -->|"Read-only theo bookSlug"| StudioAPI["GET /api/submissions/interests\n(X-Studio-Token)"]
    Admin -->|"Quyết định ưu tiên (Thủ công)"| Studio["Các Xưởng Sản Xuất"]
    Studio -->|"Nộp thành phẩm 1 chiều"| SubmitGate["/api/submissions (Cửa Kiểm Soát)"]
```

- **Nguyên tắc phân bổ 60/40:** Lượt quan tâm không phải tiêu chí duy nhất. Chủ thư viện cân đối khoảng **60% năng lực** cho tập có nhu cầu/câu hỏi cao nhất và **40% năng lực** cho các tập nền tảng giáo dục – giá trị cốt lõi mà trẻ chưa biết để yêu cầu.

---

## 4. Thiết kế Kỹ thuật Cô lập Dữ liệu

1. **Mở rộng tương thích ngược `PlannedEpisode` tại [backend/src/lib/types.ts](../../backend/src/lib/types.ts):**
   ```ts
   export type PlannedEpisodeStage = 'planned' | 'in_production';

   export interface PlannedEpisode {
     code: string;
     title: string;
     summary?: string;
     stage?: PlannedEpisodeStage; // Mặc định 'planned' (Dự kiến); 'in_production' (Đang sản xuất)
   }
   ```
2. **Lưu trữ độc lập (không chạm `data/library_db.json`):**
   - **Supabase (`supabase/schema.sql`) & Local (`data/reader_demand.json`):**
     - `reader_episode_interests`: `(book_slug, episode_code, client_token_hash, user_id_nullable, created_at)` — khóa duy nhất chống đếm trùng.
     - `reader_mailbox_entries`: `(id, entry_type ['question' | 'topic_proposal'], book_slug_nullable, content_sanitized, status ['new' | 'grouped' | 'approved' | 'archived' | 'safeguarding_flag'], cluster_tag, admin_note, created_at)`.
     - *(Pha 3 — `NV-10`)* `reader_profiles`: gắn với `auth.users` (Supabase Auth — chỉ lưu `display_name`, `tier ['free' | 'vip']`, `notify_email`, `notify_push`, `parent_confirmed_at`; tuyệt đối không lưu dữ liệu định danh của trẻ).

---

## 5. Lộ trình Triển khai 3 Giai đoạn

| Giai đoạn | Mã Sổ Nhắc Việc | Thời điểm dự kiến | Phạm vi chính |
| :--- | :--- | :--- | :--- |
| **Pha 1 — Tín hiệu Quan tâm** | **`NV-09`** | **Sau 20/12/2026** | Nút `Quan tâm`/`Đã quan tâm` ẩn số lượng trên mọi tập chưa lên kệ; kho dữ liệu cô lập; tab *"Nhu cầu bạn đọc"* trong `/admin` (giữ lịch sử tập đã lên kệ); `GET /api/submissions/interests` read-only cho xưởng. |
| **Pha 2 — Hộp thư Đồi Mơ & Thông báo Zero-PII** | *(Chờ chốt lịch sau Pha 1)* | **Cuối T12/2026 – T01/2027** | Trang/khối *Hộp thư Đồi Mơ* (*Gửi câu hỏi* & *Đề xuất chủ đề*) bọc giáp 4 lớp chống PII/spam; quản trị hộp thư trong `/admin`; thanh *Thông báo cục bộ Zero-PII* khi tập từng quan tâm vừa lên kệ. |
| **Pha 3 — Thẻ Bạn đọc Đồi Mơ / Bạn đọc VIP** | **`NV-10`** | **Giai đoạn mở rộng công khai (song hành `NV-01`..`NV-05`)** | **Tài khoản Phụ huynh Tự nguyện** (*Supabase Auth Magic Link*, không khóa cổng đọc); gộp dữ liệu *Quan tâm* từ `localStorage` lên tài khoản; thông báo tập mới (Email *"Thư Đồi Mơ"* / Web Push); đồng bộ vị trí nghe dở xuyên thiết bị; quyền lợi VIP; **cập nhật Điều 2 `GEMINI.md`**; gom nhóm câu hỏi trùng lặp trong `/admin`. |

---

## 6. Điểm Mở Sẽ Chốt Ngay Trước Khi Code Pha 1–2

1. **Nhãn trạng thái mục lục (Pha 1):** Giữ 2 mức (`Đọc` · `Đang biên tập`) hay nâng lên 3 mức (`Đọc` · `Đang sản xuất` · `Dự kiến`)?
2. **Vị trí *Hộp thư Đồi Mơ* (Pha 2):** Trang riêng `/hop-thu` (kèm liên kết mảnh cuối Trang chủ & cuối trang Bộ sách) hay khối nhập trực tiếp ở cuối Trang chủ?
