# BỘ QUY TRÌNH VẬN HÀNH CHUẨN CUỐI — THƯ VIỆN ĐỒI MƠ

| Thuộc tính | Thông tin định chuẩn |
| :--- | :--- |
| **Sản phẩm** | **Thư viện Đồi Mơ** (*Thư viện nghe và đọc trước giờ đi ngủ · Copyright © Nancy & Liti*) |
| **Hiến pháp bất biến** | [GEMINI.md](../../GEMINI.md) (Điều 1–7) |
| **Tài liệu song hành** | [KIEN_TRUC_TRI_THUC_DOI_MO.md](./KIEN_TRUC_TRI_THUC_DOI_MO.md) · [CAM_NANG_THU_VIEN_DOI_MO.md](./CAM_NANG_THU_VIEN_DOI_MO.md) · [CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md](./CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md) (`CD_005`) · [CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md](./CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md) (`CD_014`) · [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) · [DAU_NOI_CLOUDFLARE_R2_CDN.md](./DAU_NOI_CLOUDFLARE_R2_CDN.md) · [SO_NHAC_VIEC_DOI_MO.md](./SO_NHAC_VIEC_DOI_MO.md) |
| **Mục đích** | Đóng gói trọn bộ 4 quy trình chuẩn mực, khép kín từ khâu tiếp nhận bản thảo, quản trị xuất bản `/admin`, điều hướng không gian 5 nấc đến quy chuẩn nâng cấp kỹ thuật cùng AI Agent. |

---

## TỔNG QUAN 4 QUY TRÌNH CỐT LÕI

1. **QUY TRÌNH 1:** Hành trình trải nghiệm bạn đọc qua 6 lớp không gian & Định vị 5 nấc (`LibraryWayfinder`).
2. **QUY TRÌNH 2:** Đưa sách mới và âm thanh 48kHz lên Thư viện qua Xưởng sách (`/admin`).
3. **QUY TRÌNH 3:** Chuẩn hóa media (Ảnh bìa 3:4, Tranh minh họa Brambly Hedge, Bản thu Studio 48kHz).
4. **QUY TRÌNH 4:** Đặt hàng thiết kế, nâng cấp giao diện & kiểm thử cùng AI Agent.

---

## QUY TRÌNH 1: HÀNH TRÌNH BẠN ĐỌC QUA 6 LỚP KHÔNG GIAN & ĐỊNH VỊ 5 NẤC

Quy trình này định hình toàn bộ trải nghiệm của bạn đọc thiếu nhi và gia đình vào mỗi tối trước giờ ngủ: từ tốn, ấm cúng, không áp lực tài khoản hay thông báo làm phiền.

```mermaid
flowchart TD
    OPEN(["Mở đường dẫn Thư viện Đồi Mơ"]) --> SENSE["Nhận diện Nhịp Sinh học<br/>19:30 - 05:30: Tự bật Đêm ấm #111613"]
    SENSE --> L2["Lớp 2: Sảnh sách vào thẳng SSR (/)<br/>Thẻ Nghe Tối Nay 1 chạm • Mới lên kệ + 8 Kệ chủ đề cân đối"]
    L2 <-->|"Chạm CỔNG / 'Mời vào!'"| L1["Lớp 1: Cổng Đồi Mơ<br/>Vòm sồi đại thụ • Đèn lồng ấm"]
    L2 -->|"Chạm thẻ Đang đọc/nghe"| L6["Lớp 6: Trang đọc & Trình phát (/episodes/[id])"]

    L2 -->|"Chạm 1 Cửa vòm"| L3_L4["Lớp 3 & 4: Kệ sách gỗ sồi (/halls/[slug])<br/>Wash màu nước dịu • Kệ gỗ sồi nâng đỡ bìa 3:4"]
    L3_L4 -->|"Chạm bìa sách trên kệ"| L5["Lớp 5: Bàn mở sách & Mục lục (/books/[slug])<br/>Mục lục 25 tập/trang • Chọn Giọng đọc • Nút Đọc/Nghe"]

    L5 -->|"Chạm đọc chữ hoặc nút ▶"| L6

    subgraph WAYFINDER["HỆ THỐNG ĐỊNH VỊ KHÔNG GIAN 5 NẤC (LIBRARY WAYFINDER)"]
        direction LR
        WF1["1. Cổng Đồi Mơ"] --- WF2["2. Sảnh sách"] --- WF3["3. Kệ sách"] --- WF4["4. Bộ sách"] --- WF5["5. Tập truyện"]
    end
```

### 1.1. Chi tiết 6 Lớp Không Gian Vận Hành

1. **Lớp 1 — Cổng Đồi Mơ (mở theo yêu cầu qua nút `CỔNG` / `Ra Cổng`):**
   - Mặc định khi mở đường dẫn `/`, người đọc **vào thẳng Không gian chung (Lớp 2)** ngay từ SSR (0ms chờ trắng, đúng Điều 2.1 `GEMINI.md`), không bị chặn bởi cổng chờ hay tự đóng cổng sau 45 phút.
   - Tranh nền Ngày/Đêm chuẩn Folio–Đồi Mơ (`doi-mo-day.jpg` / `doi-mo-night.jpg` · `CD_005` + `CD_016`): ngọn đồi thảo nguyên cao rộng nhìn xuống thung lũng sâu mờ sương và núi xa, đại thụ sồi cổ thụ gốc cực to vững chãi với vòm cành lá sum suê thế bất đối xứng, sảnh thư viện Tầng 1 và hai gian đọc sách trên cây 100% bằng gỗ sồi ấm cổ điển tinh tế (cửa gỗ vòm mở hé lộ kệ sách sáng đèn, 0 đá gạch), quy tụ ấm áp mẹ con nhà cáo, đôi thỏ nâu trên triền cỏ hoa, sóc ôm hạt dẻ, chim cổ đỏ, cú nhỏ trên chạc cây, đàn én bay xa và cột biển gỗ *"Thư viện Đồi Mơ"* bên lối lát đá dẫn lên đỉnh đồi.
   - Bất kỳ lúc nào ở bên trong, người đọc có thể chạm biểu tượng `CỔNG` / `Ra Cổng` trên Wayfinder để ngắm Cổng Đồi Mơ, rồi nhấn **`Mời vào!`** quay lại Sảnh sách (`480ms`).
2. **Lớp 2 — Sảnh sách (`/` mặc định — `Audio-First & Bedtime-First` · `37` Bộ sách 2 Tuyến):**
   - **Viên thuốc `Đang nghe` / Thẻ Nghe Tối Nay (1 chạm):** Luôn mở sẵn ngay màn hình đầu tiên — tự động khôi phục tập đang nghe/đọc dở hoặc chọn sẵn `01` tập có Audio phù hợp buổi tối cho khách mới vào lần đầu.
   - **Bộ lọc biên độ tuổi đồng bộ theo phiên (`sessionStorage`):** `Tất cả · Khởi mở (8–11) · Suy tưởng (12–18)` (mở phiên mới luôn mặc định ở `Tất cả`, đồng bộ xuyên suốt `/`, `/cabinets`, `/halls/[slug]`, `/books`).
   - **Kiến trúc 2 Tuyến Xuất bản:** Phân tách rõ **`36` bộ *Sách Đồi Mơ*** (tác phẩm nguyên bản Đồi Mơ) và **`01` bộ *Đồi Mơ Giới thiệu*** (kinh điển *Public Domain* dịch/tuyển chọn mới).
   - **Slide Gợi ý Buổi tối (*Có thể bạn sẽ thích*):** Tối đa `5` tập **100% đã có bản thu Audio**, đa dạng hóa xuyên các bộ sách.
   - **Lưới Kệ sách (`Mới lên kệ` + 8 Kệ chủ đề cân đối `2×4` Mobile / `4×2` Desktop), Trang `Tủ sách` (`/cabinets`) & Trang `Tất cả bộ sách` (`/books`):** Trang `Tủ sách` (`/cabinets`) bày 8 dải Kệ thoáng trên nền giấy cotton ngăn bằng kẻ chỉ `1px` kèm thanh lọc mảnh (`Tất cả · Đã có tập · Đang biên tập`), tách rõ danh xưng với danh mục phẳng `Tất cả bộ sách` (`/books`).
3. **Lớp 3 & 4 — Kệ sách gỗ sồi (`/halls/[slug]`):**
   - Khung tranh `StorybookHeroStage` 2/3 màn hình đầu tiên đặc trưng cho từng Kệ.
   - Sắc màu nước Preset (`Moss`, `Ochre`, `Rosewood`, `Lavender`) phủ dịu dàng.
   - Gờ kệ gỗ sồi nâng đỡ bìa sách `3:4` phẳng sạch chuẩn Quốc tế Folio (`CD_005`), không tem mác cơ học.
4. **Lớp 5 — Bàn mở sách, Mục lục & Giỏ sách tối nay (`/books/[slug]` & `TonightBasketSheet`):**
   - Khung tranh bìa `3:4` lớn kèm thông tin tác giả, họa sĩ, bộ chọn giọng đọc, nút lưu Bộ sách và nút nhặt tập vào **Giỏ sách tối nay** (mở riêng từ icon Giỏ sách trên Header, tối đa `5` tập phát liền mạch xuyên bộ sách, tự làm mới ngầm sau `05:30` sáng).
   - Danh sách tập hiển thị mạch lạc: chạm tiêu đề để Đọc chữ, chạm nút tròn `▶` để Nghe ngay.
5. **Lớp 6 — Trang đọc văn học, Kế thừa Ảnh Đầu Trang & Trình phát ru ngủ (`/episodes/[id]` & `Sleep Player`):**
   - **Kế thừa ảnh đầu trang tự động:** Khi tập chưa có ảnh bìa riêng, đầu trang tự động lấy theo thứ tự: *bìa riêng tập → tranh minh họa đầu tiên → bìa phần/quyển → bìa mặc định của bộ sách (`book.coverUrl`)*.
   - **Thanh đỉnh dính `44px–50px`:** Tích hợp `LibraryWayfinder` chế độ `reader` (`← [Tên bộ sách] / Trang chủ / Tập XX`), bộ vi điều khiển audio `[⏸ / ▶]` `0px`, nút chỉnh cỡ chữ `A- / A+` tách khoảng cách an toàn khỏi nút đổi Sáng/Đêm.
   - **Mạch đọc chữ:** Tranh minh họa cuộn dọc giới hạn `max-h-[68dvh]` gọn trong khung nhìn, không chú thích vụn, không hộp bài học cuối tập.
   - **Nhạc hiệu Đồi Mơ & Trình phát ru ngủ:** Mở màn phiên nghe bằng **Nhạc hiệu Đồi Mơ** (`7.50s · 48kHz Stereo · -22.50 dBFS` thuần nhạc cụ không lời); tính năng *Hết tập dừng êm* hạ dần âm lượng trong `8 giây` cuối, thanh tua `.bedtime-range` cao `32px`, khóa chạm trẻ em (`Kid Lock` giữ 2s bằng cảm ứng hoặc phím `Space`/`Enter`), hỗ trợ đầy đủ `Escape` và giữ tiêu điểm trong hộp thoại.

---

## QUY TRÌNH 2: ĐƯA SÁCH VÀ ÂM THANH LÊN KỆ QUA XƯỞNG SÁCH (`/admin`)

> **Ranh giới cốt lõi:** Dự án Thư viện chỉ đảm nhận lưu trữ và trình bày sách. Các khâu sáng tác, biên tập chữ và vẽ tranh minh họa được thực hiện tại các xưởng sáng tác độc lập bên ngoài.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Chủ Thư Viện
    participant Studio as Xưởng Bên Ngoài
    participant CMS as Xưởng Sách (/admin)
    participant Cloud as Storage & DB
    participant Reader as Thư Viện Đồi Mơ

    Studio->>Admin: Bàn giao Bìa 3:4, Markdown sạch, Tranh dọc, Audio 48kHz
    Admin->>CMS: 1. Tạo/chọn Hồ sơ Giọng đọc (VoiceProfile)
    Admin->>CMS: 2. Tạo Bộ sách mới, gắn Dòng tri thức & Kệ sách (1 trong 8 Kệ chủ đề), tải Bìa 3:4
    Admin->>CMS: 3. Thêm Tập: Dán Markdown, gắn Audio, tải Tranh minh họa
    Admin->>CMS: 4. Bật chế độ "Xem trước 390px" & Đối soát Checklist
    CMS->>Cloud: 5. Nhấn Xuất bản (Lưu DB & Đồng bộ Cloudflare R2)
    Cloud-->>Reader: 6. Sách mới tự động lên đúng Kệ & mục Mới lên kệ tại Sảnh
```

### Bảng Kiểm Tra Xuất Bản (Pre-Publish Checklist)

| STT | Hạng mục kiểm tra | Tiêu chuẩn bắt buộc | Đạt / Không đạt |
| :-: | :--- | :--- | :-: |
| 1 | **Tỷ lệ ảnh bìa** | Chuẩn khổ dọc `3:4`, không có chữ hay nút phát đè góc | [ ] |
| 2 | **Kệ & Dòng tri thức** | Gắn đúng Dòng nội dung (`I.1`–`VIII.4`) và 1 trong 8 Kệ chủ đề (`defaultAutoNext: false`) | [ ] |
| 3 | **Bản văn Markdown** | Lọc sạch 100% hộp "Kỷ vật túi da", lời chào MC hay bài học | [ ] |
| 4 | **Dấu tiếng Việt** | Đầy đủ 134/134 ký tự có dấu, không biến dạng dấu mũ | [ ] |
| 5 | **Tệp âm thanh** | Chuẩn MP3 48kHz, gán đúng Giọng đọc, không rè xước | [ ] |
| 6 | **Tranh minh họa** | Tranh dọc 3:4 xen kẽ, không chèn chú thích caption dưới ảnh | [ ] |

### 2.2. Bàn Duyệt Bản Thảo `.docx` (`BAN_DUYET_DOI_MO`) & Đấu Nối Xưởng Ngoài (`./guibai` / `_inbox/`)

- **Cổng Duyệt Bản Thảo Gốc Trước Khi Thu Âm (`NV-15`):** Mọi bản thảo tại xưởng sau khi qua tối thiểu `03` vòng điểm mù (`CD_002`) và thẩm định 6 trụ cột NXB (`CD_014`) bắt buộc xuất ra `01` file `.docx` chuẩn A4 đẩy lên `Drive của tôi/BAN_DUYET_DOI_MO/01_CHO_DUYET/` (trần tối đa `12` file chờ). Chỉ sau khi Chủ dự án duyệt OK bản `.docx` và chuyển sang `03_DA_DUYET_CHOT_GOC/`, xưởng mới được khóa `SHA-256`, vẽ tranh minh họa tập và thu âm `48kHz` `VieNeu-TTS-v3-Turbo`.
- **Cửa Kiểm Soát 1 Chiều (`./guibai` & `_inbox/`):** Xưởng gửi mới hoặc cập nhật thành phẩm bằng `./guibai --bundle "<thư_mục_tập>"` kèm `Studio Token` riêng của bộ sách mình.
- **Buồng Khử Trùng Đa Tầng (`CD_005` + `CD_013` + `CD_014`):** Gói nộp tự động qua kiểm tra `Magic Bytes`, cổng chặn cứng bìa Quốc tế Folio `CD_005` ([folio_cover_gate.py](../../scripts/folio_cover_gate.py)), kiểm chứng nguồn ảnh gốc `CD_013`, tẩy 100% OS emoji, bóc hộp phụ & `caption`, chuẩn hóa `NFC`, và chốt chặn kiểm duyệt xuất bản `CD_014` (phân luồng Cờ Đỏ `400` / Cờ Vàng Hàng đợi `/admin` + đối soát `.docx` `>= 98%`). Chi tiết xem [DAU_NOI_XUONG_SAN_XUAT.md](./DAU_NOI_XUONG_SAN_XUAT.md).

---

## QUY TRÌNH 3: TIÊU CHUẨN MEDIA & ĐỒNG BỘ DỮ LIỆU

### 3.1. Tiêu Chuẩn Tranh Bìa & Minh Họa (`Dual-Track` & Tự động Nén Cổng Vào)
- **Bảo toàn bản gốc chuẩn in tại Xưởng:** Tại thư mục gốc của từng dự án sách, hình ảnh luôn giữ chất lượng chuẩn in sách (`300 DPI`, nguồn đầu vào `≤ 25 MB/ảnh`). Khi đẩy vào Thư viện qua Cửa Kiểm Soát, hệ thống tự động tạo bản nén nhẹ chuẩn Web (`≤ 1200×1600px`, `JPEG quality 84`) mà không chạm vào tệp gốc của xưởng.
- **Hai chế độ mỹ thuật (`Dual-Track`):** *Track A* (Đồng thoại nhỏ tuổi: `1` bìa + `6–8` tranh góc nhìn nhân vật `30–50 cm`) và *Track B* (Sách nghe Khai phóng & Giải trí `9–18t`: bắt buộc `01` bìa `3:4` xuất sắc + tùy chọn `1–3` tranh khắc bút sắt & màu nước nhân văn, không ép vẽ thú rừng cơ học).

### 3.2. Tiêu Chuẩn Âm Thanh 48kHz & Phân Phối R2
- **Định dạng file:** `MP3` hoặc `M4A` tần số mẫu `48,000 Hz` (`48kHz`), bitrate `128 kbps – 192 kbps`, âm lượng êm `-16 LUFS` đến `-18 LUFS`, trần `≤ 60 MB`/tệp.
- **Đặt tên file chuẩn hóa:** `[Số tập]_[Mã bộ]_[Số thứ tự tập]_[Tên giọng đọc]_48kHz.mp3` *(Ví dụ: `01_THD_001_Thien_Tam_Duc_48kHz.mp3`)*.
- **Hạ tầng phân phối:** Hỗ trợ `public/audio/[slug]/` và tự động đẩy thẳng lên **Cloudflare R2 CDN** (`0 USD` phí băng thông egress, hỗ trợ `HTTP 206 Range Requests`) ngay khi cấu hình `R2_*` trong `backend/.env` (`./xuatban r2-status`, `./xuatban r2-migrate`).

### 3.3. Cơ Chế Sao Lưu Xoay Vòng & Kiểm Toán Chống Quá Tải
- Hệ thống vận hành chế độ kép (Dual-Engine): đọc/ghi `data/library_db.json` khi chạy cục bộ (kèm van sao lưu tự động tối đa **5 bản xoay vòng** trong `data/backups/` để chống phình thư mục), hoặc kết nối Supabase PostgreSQL + Cloudflare R2 trên đám mây.
- Chủ thư viện có thể xuất sao lưu JSON 1 chạm trên `/admin` và chạy `./xuatban audit` bất cứ lúc nào để kiểm tra dung lượng, phát hiện media mồ côi và rà soát liên kết tài liệu.

---

## QUY TRÌNH 4: ĐẶT HÀNG NÂNG CẤP & KIỂM THỬ CÙNG AI AGENT

Khi cần bổ sung tính năng mới hoặc điều chỉnh giao diện, mọi yêu cầu đối với AI Agent phải đi qua 4 Cổng kiểm soát nghiêm ngặt:

1. **Cổng 1 — Đối soát Hiến pháp (`GEMINI.md`):**
   - Kiểm tra yêu cầu có vi phạm "5 Tuyệt đối không" hay không. Từ chối ngay các đề xuất thêm Bottom Navigation Bar, chấm điểm học tập hay biểu tượng cảm xúc OS.
2. **Cổng 2 — Kiểm duyệt Ngôn ngữ Tự nhiên:**
   - Soát lại toàn bộ nhãn nút, tiêu đề: đảm bảo không khẩu hiệu, không văn mẫu sáo rỗng, chuẩn ngôn ngữ mộc mạc đời thường.
3. **Cổng 3 — Thiết kế Thử nghiệm (nếu có màn hình mới):**
   - Tạo mockup giao diện điện thoại qua công cụ Google Stitch MCP (`deviceType: "MOBILE"`), kiểm tra trực quan trên màn hình `390px` trước khi viết code.
4. **Cổng 4 — Lập trình & Đóng gói Kiểm thử:**
   - Thi công tách biệt rõ `frontend/src/**` và `backend/src/**`, bảo toàn `LibraryWayfinder` 5 nấc và tính tương thích ngược của dữ liệu.
   - Chạy bộ lệnh kiểm tra tính toàn vẹn bắt buộc trước khi bàn giao:
     ```bash
     cd backend && pnpm run typecheck && pnpm run build
     cd frontend && pnpm run typecheck && pnpm run build
     ./xuatban audit
     ```
