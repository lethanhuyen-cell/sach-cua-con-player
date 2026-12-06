# HƯỚNG DẪN ĐẤU NỐI & ĐỒNG BỘ CẬP NHẬT TỪ CÁC XƯỞNG SẢN XUẤT

Tài liệu này quy định kiến trúc **Cửa Kiểm Soát Biên Giới 1 Chiều & Quyền Sở Hữu Theo Từng Bộ Sách** giữa các dự án sản xuất bên ngoài và **Thư viện Đồi Mơ**.

---

## 1. Nguyên tắc Phân Quyền & Phạm Vi Sở Hữu

| Thành phần | Quyền hạn | Phạm vi bảo vệ |
| :--- | :--- | :--- |
| **Dự án / Thư mục ngoài** | **Gửi mới & Cập nhật thành phẩm của chính bộ sách mình** (chỉnh sửa cách đọc/Audio, thay/thêm tranh minh họa, sửa văn bản tập truyện). | Được cấp **Thẻ Dự Án riêng (`Studio Token`)** gắn chặt với `bookSlug`. Bị chặn `403` nếu gửi nhầm sang bộ sách khác hoặc gọi `/api/admin/*`. Không thể thay đổi `GEMINI.md`, Kệ gợi ý, `genreTag` hay cấu hình của Thư viện. |
| **Thư viện Đồi Mơ (Chủ thư viện)** | **Toàn quyền kiểm dịch, xét duyệt & điều hành**. | Trang `/admin`, lệnh `./xuatban` (duyệt tập mới, duyệt/hủy bản cập nhật chờ, cấp/đổi mã dự án, chuyển chế độ Demo ↔ Công khai, khóa cứng `GEMINI.md`). |

---

## 2. Quy Trình Đồng Bộ Khi Dự Án Ngoài Có Thay Đổi

```mermaid
flowchart LR
    EXT["Dự án ngoài<br/>(Sửa cách đọc / tranh / chữ của tập)"] -->|"./guibai hoặc _inbox/<br/>(Kèm x-studio-token)"| CHECK["Chốt 1: Kiểm tra chủ sở hữu<br/>Đúng bộ sách -> Cho qua<br/>Sai bộ sách / Gọi /api/admin -> Chặn 403"]
    CHECK --> SAN["Chốt 2: Buồng Khử Trùng 6 Tầng<br/>• Magic Bytes & Path Jail + SHA-8 phá cache CDN<br/>• Tẩy sạch OS Emoji, 'Kỷ vật túi da', caption<br/>• Bảo toàn thiết lập Kệ gợi ý & Bộ sách của Thư viện"]
    SAN -->|"Chế độ Demo (auto_publish)"| LIVE["Cập nhật trực tiếp đúng Tập trên web<br/>+ Tự động đẩy lên Vercel Cloud"]
    SAN -->|"Chế độ Công khai (review_draft)"| STAGE["Lưu vào Bản cập nhật chờ duyệt (/admin)<br/>(Tập đang phát ngoài web vẫn giữ nguyên)"]
    STAGE -->|"Bấm 'Duyệt cập nhật' 1 chạm"| LIVE
```

- **Thay đổi cách đọc (Audio):** Nếu dự án gửi lại file MP3/M4A mới cho cùng giọng đọc (`female_my_duyen`...), hệ thống tự thay thế bản thu cũ bằng bản mới (kèm hậu tố `SHA-8` để trình duyệt và CDN tải ngay bản mới, không bị kẹt cache; khi đã cấu hình `R2_*`, tệp đẩy thẳng lên Cloudflare R2 CDN). Nếu chỉ sửa chữ mà không gửi kèm thư mục `audio/`, bản thu cũ được bảo toàn nguyên vẹn.
- **Bảo toàn Ảnh gốc Chuẩn in tại Xưởng — Tự động Tối ưu Bản Web ở Cổng Vào:** Tại thư mục gốc của từng xưởng sản xuất sách, hình ảnh luôn giữ chất lượng gốc phục vụ in ấn (`300 DPI`, dung lượng nguồn `≤ 25 MB`/ảnh). Khi đẩy vào Thư viện qua `./guibai` hoặc `_inbox/`, Cửa Kiểm Soát tự động sinh một bản thu gọn tạm thời chuẩn Web (`≤ 1200×1600px` tỷ lệ `3:4`, `JPEG quality 84`, không sinh caption) mà **tuyệt đối không chỉnh sửa tệp ảnh gốc tại thư mục xưởng**.

---

## 3. Lệnh Dùng Cho Các Dự Án Bên Ngoài (`./guibai`)

1. **Gửi mới hoặc gửi bản cập nhật thành phẩm:**
   ```bash
   "/Users/mac/Desktop/THƯ VIỆN DƯỚI GỐC CÂY SỒI/guibai" \
     --bundle "/duong/dan/toi/Tap_016_Thanh_Pham"
   ```
   *Lưu ý:* Ở lần nộp đầu tiên của một bộ sách mới, `./guibai` tự động lưu thẻ `.doimo-studio-<bookSlug>.token` vào thư mục cha của gói thành phẩm; từ các lần sửa/cập nhật sau, `./guibai` tự đọc thẻ này để chứng minh quyền sở hữu. Với các bộ sách đã có sẵn trong Thư viện, Chủ thư viện bấm **`Cấp mã dự án`** trong `/admin` (hoặc chạy `./xuatban grant-studio <book-slug>`) rồi lưu mã đó vào tệp `.doimo-studio-<bookSlug>.token` tại dự án ngoài.

2. **Hoặc thả vào `_inbox/`:**
   - Thả vào `_inbox/<bookSlug>/<Tap_XX>/` (hoặc kèm `manifest.json`), rồi chạy `./xuatban watch` / `./xuatban inbox-once`.

---

## 4. Lệnh Điều Hành Dành Riêng Cho Chủ Thư Viện (`./xuatban`)

```bash
# Chuyển chế độ Demo (tự đồng bộ lên web) <-> Công khai (chờ duyệt bản cập nhật)
./xuatban mode demo
./xuatban mode public

# Cấp hoặc thu hồi thẻ dự án riêng cho một Bộ sách có sẵn
./xuatban grant-studio lim-va-me-vacci "Xưởng Sách Của Con"
./xuatban revoke-studio lim-va-me-vacci

# Khóa cứng tệp Hiến pháp GEMINI.md ở mức hệ điều hành macOS
./xuatban lock-constitution
./xuatban unlock-constitution

# Kiểm toán chống quá tải, điểm việc & di trú kho Audio lên Cloudflare R2 CDN
./xuatban audit
./xuatban nhac-viec
./xuatban r2-status
./xuatban r2-migrate --dry-run
```

---

## 5. Chỉ Thị "Cấm Xâm Phạm" Để Dán Vào Các Dự Án / AI Agent Bên Ngoài

> **QUY TẮC ĐẨY THÀNH PHẨM & CẬP NHẬT VỀ THƯ VIỆN ĐỒI MƠ (BẮT BUỘC):**
> 1. **TUYỆT ĐỐI KHÔNG** mở, chỉnh sửa hay ghi đè bất kỳ tệp mã nguồn, `GEMINI.md`, `data/library_db.json`, `frontend/` hay `backend/` nào trong `THƯ VIỆN DƯỚI GỐC CÂY SỒI`.
> 2. Dự án này chỉ được phép gửi mới hoặc cập nhật thành phẩm (âm thanh, tranh minh họa, văn bản) thuộc **đúng bộ sách của mình** bằng lệnh:
>    `"/Users/mac/Desktop/THƯ VIỆN DƯỚI GỐC CÂY SỒI/guibai" --bundle "<thư_mục_thành_phẩm>"`
>    (hoặc chép vào `_inbox/`).
> 3. Mọi thay đổi sẽ tự động qua Buồng Khử Trùng của Thư viện trước khi đồng bộ lên web (tự động ở giai đoạn Demo, hoặc chờ Chủ thư viện bấm *Duyệt cập nhật* khi Công khai).
