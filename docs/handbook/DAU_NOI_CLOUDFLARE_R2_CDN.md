# HƯỚNG DẪN ĐẤU NỐI & DI TRÚ KHO MEDIA SANG CLOUDFLARE R2 CDN (`0 USD` EGRESS)

| Thuộc tính | Thông tin |
| :--- | :--- |
| **Mục tiêu** | Giải phóng kho mã nguồn Git và gói triển khai Vercel khỏi hàng trăm MB tệp âm thanh `48kHz` & hình ảnh, đảm bảo thư viện mở rộng lên hàng trăm tập mà vẫn nhẹ dưới `150 MB` và không phát sinh phí băng thông tải nghe mỗi tối (`$0` egress fee). |
| **Công cụ tích hợp sẵn** | `./xuatban r2-status` · `./xuatban r2-migrate --dry-run` · `./xuatban r2-migrate --apply` |
| **Mã nguồn điều khiển** | [r2.ts](../../backend/src/lib/r2.ts) · [r2MigrateCli.ts](../../backend/src/cli/r2MigrateCli.ts) · [imageOptimizer.ts](../../backend/src/lib/imageOptimizer.ts) |

---

## 1. Cơ chế Tự động Hóa Đã Trang bị Sẵn trong Hệ thống

1. **Chế độ Kép Tự động (`Auto Dual-Mode`):**
   - Khi `backend/.env` **chưa điền** các biến `R2_*`: Hệ thống hoạt động bình thường với kho cục bộ `public/audio/` và `public/images/`.
   - Ngay khi điền đủ 5 biến `R2_*` vào `backend/.env`: Mọi gói thành phẩm mới đẩy từ `./guibai`, `./xuatban push`, `_inbox/` hoặc tải lên từ trang `/admin` sẽ **tự động đẩy thẳng lên Cloudflare R2 CDN** (kèm `Cache-Control: public, max-age=31536000, immutable` và mã băm `SHA-8`), **không ghi thêm tệp nặng vào `public/` hay Git**.
2. **Bảo toàn 100% Ảnh Gốc Chuẩn In tại Các Xưởng:**
   - Tại thư mục gốc của từng xưởng sản xuất sách, hình ảnh luôn giữ nguyên độ phân giải và dung lượng chuẩn in ấn (`300 DPI`, nguồn đầu vào tối đa `25 MB/ảnh`).
   - Khi đẩy qua Cửa Kiểm Soát vào Thư viện, bộ tối ưu của Thư viện (`scripts/web_image_optimizer.py` & `backend/src/lib/imageOptimizer.ts`) tự động sinh một bản sao tạm chuẩn Web (`<= 1200×1600px`, `JPEG quality 84`, ~`280–420 KB`) để tải lên Thư viện/R2 mà **tuyệt đối không chạm vào tệp gốc của xưởng**.

---

## 2. Quy trình 5 Bước Kích hoạt & Di trú Kho Audio Hiện có (5 Phút)

### Bước 1 — Tạo Bucket trên Cloudflare R2
1. Đăng nhập bảng điều khiển Cloudflare -> mục **R2 Object Storage** -> **Create bucket**.
2. Đặt tên bucket: `doi-mo-media` (hoặc `litibook-media`), chọn vị trí **Asia-Pacific (APAC)**.
3. Trong tab **Settings** của bucket:
   - Gắn tên miền con công khai (khuyên dùng, ví dụ `https://media.doimo.vn`) hoặc bật `r2.dev` subdomain để lấy `R2_PUBLIC_URL`.
   - Tại mục **CORS Policy**, thêm quy tắc cho phép `AllowedOrigins: ["*"]` (hoặc tên miền Frontend của bạn), `AllowedMethods: ["GET", "PUT", "HEAD"]`, `AllowedHeaders: ["*"]`.
4. Vào **Manage R2 API Tokens** -> tạo khóa có quyền **Object Read & Write** trên riêng bucket `doi-mo-media` để lấy `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`.

### Bước 2 — Khai báo vào `backend/.env`
Sao chép `backend/.env.example` thành `backend/.env` (tệp này đã được `gitignore` bảo mật tuyệt đối) và điền 5 dòng cuối:

```env
R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=doi-mo-media
R2_PUBLIC_URL=https://media.doimo.vn
```

### Bước 3 — Kiểm tra Kết nối & Thống kê Kho
Chạy lệnh kiểm tra trực tiếp từ thư mục gốc dự án:

```bash
./xuatban r2-status
```
Hệ thống sẽ xác nhận `THÀNH CÔNG (HTTP 200)` và báo cáo chính xác số lượng tệp Audio/Ảnh đang nằm ở `public/`.

### Bước 4 — Xem trước Kế hoạch Di trú (`Dry-Run` 100% chỉ đọc)
```bash
# Mặc định di trú toàn bộ kho Audio 48kHz (>412 MB) — nguồn gây nặng lớn nhất:
./xuatban r2-migrate --dry-run

# Nếu muốn xem trước phương án di trú cả Audio lẫn Tranh:
./xuatban r2-migrate --dry-run --include-images
```

### Bước 5 — Thực thi Di trú An toàn & Rút tệp khỏi `public/`
```bash
# Tải toàn bộ Audio lên R2, tự động sao lưu DB vào data/backups/,
# cập nhật URL trong data/library_db.json và cất tệp MP3 cũ vào _archive/migrated-to-r2/:
./xuatban r2-migrate --apply --archive-local
```

> **Cơ chế an toàn kép:** Lệnh `--apply` luôn tự động chụp một bản sao lưu `data/backups/library_db_backup_pre_r2_*.json` trước khi đổi URL, kiểm tra chống tải trùng (`HeadObject` khớp dung lượng thì bỏ qua), và cờ `--archive-local` chỉ chuyển tệp sang ngăn `_archive/migrated-to-r2/` trên máy của bạn chứ không xóa mất bản lưu cục bộ.
