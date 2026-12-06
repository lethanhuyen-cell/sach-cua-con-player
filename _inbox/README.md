# HỘP THƯ THÀNH PHẨM (`_inbox/`) — CỬA TIẾP NHẬN 1 CHIỀU

> **QUY ĐỊNH BẮT BUỘC:** Mọi dữ liệu hoặc agent bên ngoài thả gói vào thư mục này **PHẢI ĐỌC NGAY** [../BANG_QUY_DINH_THU_VIEN.md](../BANG_QUY_DINH_THU_VIEN.md) (hoặc chạy `./guibai rules`) để nắm rõ chuẩn `manifest.json`, giới hạn dung lượng, vùng cấm và quy tắc `Studio Token`.

Thư mục này là **cửa tiếp nhận 1 chiều** dành cho các dự án sản xuất bên ngoài gửi thành phẩm về **Thư viện Đồi Mơ**. Mọi gói thả vào đây đều đi qua **Buồng Khử Trùng 6 Tầng (`/api/submissions`)** và chịu sự xét duyệt của Thư viện.

## Cách thả gói thành phẩm

### Cách A: Thả thư mục tập có `manifest.json`
```text
_inbox/
└── Tap_016_Bac_Cu_Ke_Chuyen/
    ├── manifest.json          # Copy & sửa từ _TEMPLATE_GOI_THANH_PHAM/manifest.example.json
    ├── story.md               # Bản thảo Markdown (Unicode NFC, 0 emoji, 0 hộp phụ cuối tập)
    ├── cover.jpg              # Bìa tập 3:4 (giữ chất lượng gốc chuẩn in tại xưởng <= 25MB; Thư viện tự nén bản Web)
    ├── illustrations/         # Tranh dọc 3:4 (scene_01.jpg...; Thư viện tự thu gọn bản Web khi tiếp nhận)
    └── audio/                 # Bản thu 48kHz (1 hoặc nhiều giọng đọc)
        ├── female_my_duyen.mp3
        └── male_thien_tam_duc.mp3
```

### Cách B: Thả nhanh không cần `manifest.json`
Tạo thư mục mang đúng tên `slug` của bộ sách (ví dụ `lim-va-me-vacci/`) rồi thả thư mục tập vào trong đó:
```text
_inbox/
└── lim-va-me-vacci/
    └── Tap_016_Chu_Nhim_Nho/
        ├── story.md
        ├── illustrations/
        └── audio/
```

## Kích hoạt quét (Chủ thư viện chạy)
- Quét tự động liên tục: `./xuatban watch`
- Quét 1 lượt ngay lập tức: `./xuatban inbox-once`

Sau khi qua Buồng Khử Trùng, gói sẽ tự được chuyển vào `_published/` (đã lên kệ trong chế độ Demo), `_drafts/` (chờ duyệt trong `/admin`), hoặc `_failed/` (kèm `ERROR_LOG.txt` nếu tệp giả mạo hoặc không đạt chuẩn).
