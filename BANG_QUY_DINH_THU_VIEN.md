# BẢNG QUY ĐỊNH DÀNH CHO DỮ LIỆU & AGENT BÊN NGOÀI — THƯ VIỆN ĐỒI MƠ

> **ĐỌC NGAY KHI BƯỚC VÀO THƯ VIỆN:**
> Thư viện Đồi Mơ (*Copyright © Nancy & Liti*) là nền tảng **giới thiệu, lưu trữ và phát sách nói / sách đọc**. Mọi agent hoặc pipeline dữ liệu từ các xưởng sản xuất bên ngoài chỉ được phép **gửi gói thành phẩm 1 chiều qua Cửa Kiểm Soát (`/api/submissions`, `./guibai`, `_inbox/`)** và bị **cấm tuyệt đối** can thiệp vào mã nguồn, hiến pháp, cơ sở dữ liệu hay quyền điều hành của Thư viện.
>
> Tài liệu đối chiếu đầy đủ: [GEMINI.md](./GEMINI.md) (Hiến pháp) · [QUY_TRINH_THU_VIEN_DOI_MO.md](./docs/handbook/QUY_TRINH_THU_VIEN_DOI_MO.md) · [CAM_NANG_THU_VIEN_DOI_MO.md](./docs/handbook/CAM_NANG_THU_VIEN_DOI_MO.md) · [_inbox/README.md](./_inbox/README.md)

---

## Bảng 1. Phân tách Quyền hạn & Vùng Cấm Tuyệt đối

| Hạng mục | Quyền được phép (`Studio-Scoped Self-Service` / `Submit-Only`) | Vùng Cấm tuyệt đối (`Admin-Only` / Hệ thống) | Hậu quả vi phạm |
| :--- | :--- | :--- | :--- |
| **Vai trò** | Toàn quyền **tạo mới, tự chỉnh sửa, đổi mã tập (gộp bản cũ) và xóa tập trùng/nháp cũ** thuộc **chính bộ sách được cấp thẻ** (`bookSlug` khớp `X-Studio-Token`). | Điều hành Thư viện, duyệt xuất bản, sắp xếp tủ sách chung, gắn nhãn khuyên đọc, can thiệp bộ sách khác. | Chặn `403 Forbidden`. |
| **Tệp hệ thống & Mã nguồn** | Chỉ đọc tài liệu hướng dẫn và thao tác qua `./guibai`, `/api/submissions*` hoặc thả thư mục vào `_inbox/`. | Đọc/sửa/xóa `GEMINI.md`, `data/library_db.json`, `frontend/**`, `backend/**`, ghi trực tiếp vào `public/**`. | Hủy phiên & báo lỗi toàn vẹn Hiến pháp (`503` nếu `GEMINI.md` bị sửa). |
| **API Endpoint** | `GET /api/submissions/rules`, `POST /api/submissions/upload`, `POST /api/submissions` (kèm `action: "delete_episode"`), `DELETE /api/submissions/episodes`. | Mọi route `/api/admin/*`, `POST /api/auth/*` hoặc thao tác ghi đè cấu hình xuất bản chung. | Chặn `401` / `403`. |
| **Phạm vi dữ liệu** | Tự do cập nhật thông tin nội bộ của đúng `bookSlug` sở hữu: `title`, `summary`, `contentMarkdown`, `partTitle`, `sortOrder` (của tập trong bộ), `coverUrl`, `bookCoverFile`, `illustrations`, `audioTracks`, `isTextOnly`, `replacesEpisodeCode`, `replaceAudioTracks`, và xóa tập trùng thuộc chính bộ sách đó. | Sửa sang `bookSlug` khác; thay đổi cờ tuyển chọn cấp Thư viện (`isRecommended`, `recommendedNote`, `recommendedOrder`), `genreTag`, `themePreset`, `sortOrder` (của bộ sách), `heroTagline`. | Chặn `403 Forbidden` (sai phạm vi `StudioBinding`) hoặc bị Bộ lọc tự động tước bỏ/giữ nguyên cấu hình Thư viện. |

---

## Bảng 2. Quy chuẩn Nội dung, Tranh Minh họa & Âm thanh (Buồng Khử Trùng 6 Tầng)

| Thành phần | Quy chuẩn Bắt buộc | Thành phần Bị Cấm / Tự Động Lọc Bỏ |
| :--- | :--- | :--- |
| **Văn bản Markdown (`story.md`)** | Chuẩn hóa Unicode **NFC**; bảo toàn **134/134** ký tự dấu tiếng Việt; độ dài `<= 30.000` từ/tập; tiêu đề `title` phải là chuỗi hợp lệ; trình bày văn học liền mạch (`Text-First Continuity`). | Cấm 100% **emoji hệ điều hành**; tự động cắt bỏ **"Kỷ vật trong túi da"**, **"Ghi chú cuối tập"**, `EndNoteBox`, hộp bài học, lời chào kết MC (*"Hẹn gặp lại các bé..."*, *"Cảm ơn các bạn đã lắng nghe..."*), dòng chú thích ảnh (`caption`) và thẻ HTML nguy hiểm. |
| **Tranh Bìa & Minh họa (`3:4`)** | Định dạng thật **JPG, PNG, WebP** (kiểm tra `Magic Bytes` nhị phân); tỷ lệ dọc **3:4**; dung lượng **`<= 5 MB`/ảnh**; tối đa **20 tranh minh họa/tập**; `illustrations` tự động đan xen đều vào mạch đọc (hoặc giữ nguyên vị trí ảnh Markdown hợp lệ). | Cấm dán chữ, sticker, huy hiệu (`badge`) lên mặt tranh bìa `3:4`; cấm sinh hộp chú thích ảnh; chặn tệp giả mạo phần mở rộng (`Magic Bytes` sai `-> 400`); tên tệp tự động khóa trong ngăn `Path Jail` + hậu tố `SHA-8`. |
| **Âm thanh Sách nói (`audioTracks`)** | Định dạng thật **MP3, M4A, AAC, WAV** (khuyến nghị `48kHz`); dung lượng **`<= 60 MB`/tệp**; tối đa **5 bản giọng/tập**; nếu là tập *"Chỉ đọc chữ"* thì đặt `isReadOnly: true` và để `audioTracks: []`. | Chặn tệp âm thanh rỗng, giả mạo định dạng hoặc vượt quá 60 MB (`400`); không chèn đường dẫn nội bộ máy trạm vào URL cuối cùng. |

---

## Bảng 3. Cấu trúc Gói Thành Phẩm (`Release Bundle`) & Mã Giọng Đọc Chuẩn

Một gói thành phẩm hợp lệ đưa qua `./guibai --bundle "<path>"` hoặc thả vào `_inbox/<ten-goi>/` gồm:

```text
Goi_Thanh_Pham/
├── manifest.json          # Khai báo bookSlug, episodeCode, title, summary, partTitle, sortOrder, replacesEpisodeCode (tùy chọn), replaceAudioTracks (tùy chọn), isTextOnly, voices[]
├── story.md               # Toàn văn tập truyện (Unicode NFC, không có Kỷ vật / Ghi chú cuối tập)
├── cover.jpg              # (Tùy chọn) Ảnh bìa tập 3:4 <= 5MB
├── illustrations/         # (Tùy chọn) Bộ tranh 3:4 đánh số thứ tự scene_01.jpg, scene_02.jpg...
└── audio/                 # (Tùy chọn) Tệp đọc gắn voiceKey chuẩn
```

| Mã giọng chuẩn (`voiceKey`) | Tên hiển thị trên Giao diện Đọc | Ghi chú ánh xạ tự động |
| :--- | :--- | :--- |
| `female_my_duyen` | **Cô Mỹ Duyên** | Mặc định nếu giọng nữ Miền Nam hoặc `my_duyen`. |
| `female_quynh_anh` | **Cô Quỳnh Anh** | Giọng nữ chuẩn khác (`quynh_anh`). |
| `male_thien_tam_duc` | **Chú Thiên Tâm Đức** | Giọng nam (`thien_tam_duc`). |
| `thien-minh` | **Bạn Thiên Minh** | Giọng kể bạn nhỏ / thiếu niên (`thien_minh`). |

---

## Bảng 4. Quy tắc Cập nhật Đồng bộ, Thẻ Dự Án & 2 Chế độ Xuất bản

| Cơ chế | Quy định Vận hành |
| :--- | :--- |
| **Thẻ Dự Án (`Studio Token`)** | Chủ thư viện cấp cho mỗi bộ sách một **Thẻ Dự Án** dạng `dms_<bookSlug>_...` lưu trong tệp `.doimo-studio-<bookSlug>.token` (CSDL Thư viện chỉ giữ mã băm `SHA-256`). Bắt buộc gửi kèm header `X-Studio-Token` (hoặc đặt tệp token tại gốc workspace dự án ngoài) để khóa chặt quyền ghi vào đúng `bookSlug` đó. |
| **Đồng bộ cập nhật thành phẩm (`In-Place Sync`)** | Khi xưởng ngoài sửa cách đọc (`audioTracks`), sửa tranh minh họa, sửa bìa sách (`bookCoverFile`) hoặc chỉnh văn bản của tập đã có (`episodeCode` trùng), gửi lại gói với cùng `bookSlug` + `episodeCode` (thêm `--replace-audio` hoặc `"replaceAudioTracks": true` nếu muốn thay hẳn giọng cũ). Hệ thống cập nhật thành phẩm của đúng tập đó mà **không làm mất cấu hình tuyển chọn** của Thư viện. |
| **Đổi mã tập / Gộp bản cũ (`replacesEpisodeCode`)** | Khi dự án đổi quy ước mã tập (vd từ `"M004"` sang `"01"`), khai báo `"replacesEpisodeCode": "M004"` trong `manifest.json` hoặc truyền cờ `--replace-episode-code "M004"` qua `./guibai`. Hệ thống tự động đổi mã trực tiếp trên tập cũ (hoặc gộp sạch bản cũ sang bản mới nếu cả hai cùng tồn tại), **không sinh ra 2 tập song song**. |
| **Tự xóa tập trùng / nháp cũ (`Studio Delete`)** | Khi có `X-Studio-Token` hợp lệ khớp đúng `bookSlug`, xưởng có quyền tự gỡ bỏ tập trùng hoặc nháp cũ bằng `DELETE /api/submissions/episodes`, `POST /api/submissions` với `"action": "delete_episode"`, hoặc `./guibai --book-slug "<slug>" --delete-episode "<episodeCode_hoặc_id>"`. Hệ thống tự dọn bản ghi tập, `audioTracks`, `illustrations` đi kèm (giữ an toàn tệp media đang dùng chung với tập khác) và tự động Cloud Sync lên web nếu `autoCloudSync` đang bật. |
| **Chế độ Demo (`auto_publish`)** | Khi Thư viện đang bật Demo trên `/admin`: gói mới, bản cập nhật, đổi mã hoặc xóa tập hợp lệ sẽ được **áp dụng trực tiếp** và tự động đồng bộ lên Vercel Cloud (nếu `autoCloudSync` bật). |
| **Chế độ Công khai (`review_draft`)** | Khi Thư viện chuyển sang Công khai trên `/admin`: tập mới giữ ở trạng thái **`draft`**, còn bản cập nhật của tập đang phát công khai giữ ở **`pendingRevisions`** (bản đang phát trên web vẫn an toàn không bị xáo trộn) cho tới khi Chủ thư viện bấm **Duyệt** trên `/admin`. |

---

## Bảng 5. Mã Phản Hồi Cửa Kiểm Soát & Lệnh Chuẩn

| Mã HTTP / Công cụ | Ý nghĩa & Hành động Agent bên ngoài phải thực hiện |
| :--- | :--- |
| **`200 OK`** | Thao tác thành công qua Cửa Kiểm Soát. Kiểm tra `actionType` trong JSON (`created`, `updated`, `staged_revision`, `deleted`) để ghi nhật ký xưởng. |
| **`400 Bad Request`** | Lỗi cấu trúc gói, vượt dung lượng (`60MB` audio / `5MB` ảnh), quá `30.000` từ, thiếu `bookSlug`/`title`, hoặc `Magic Bytes` tệp không hợp lệ. Phải sửa gói trước khi gửi lại. |
| **`401 Unauthorized`** | Thiếu hoặc sai `X-Submit-Key` / `Authorization: Bearer <SUBMIT_API_KEY>`. Kiểm tra lại cấu hình khóa nộp bài. |
| **`403 Forbidden`** | Thiếu hoặc sai `X-Studio-Token`, dùng nhầm token của bộ sách khác, hoặc agent cố chạm vào `/api/admin/*`. **Dừng ngay**, không thử vượt quyền. |
| **`404 Not Found`** | Không tìm thấy `bookSlug` hoặc `episodeCode`/`episodeId` cần xóa trong phạm vi bộ sách sở hữu. |
| **`503 Service Unavailable`** | Cửa Kiểm Soát phát hiện `GEMINI.md` bị sửa đổi trái phép hoặc thiếu biến môi trường hệ thống. Ngưng nộp và báo Chủ thư viện kiểm tra. |

### Lệnh chuẩn dành cho Agent & Pipeline bên ngoài (Khép kín 100%)

- **Đọc nhanh bảng quy định bằng CLI:** `./guibai rules` (hoặc truy vấn JSON qua `GET /api/submissions/rules`)
- **Kiểm tra thử không ghi dữ liệu (`Dry-Run`):** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham" --dry-run`
- **Nộp mới hoặc cập nhật tập (tự đồng bộ lên web):** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham"`
- **Đổi mã tập / gộp bản cũ sang bản mới không sinh bản trùng:** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham" --book-slug "<slug>" --episode-code "01" --replace-episode-code "M004"`
- **Cập nhật và thay thế toàn bộ danh sách giọng đọc cũ:** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham" --replace-audio`
- **Tự xóa / gỡ bỏ tập trùng hoặc nháp cũ thuộc chính bộ sách sở hữu:** `./guibai --book-slug "<slug>" --delete-episode "<episodeCode_hoặc_id>"` (có thể kèm `--studio-token "dms_..."` nếu chưa có tệp `.doimo-studio-<slug>.token`)
- **Hoặc nộp qua hộp thư thụ động:** Thả thư mục gói vào `_inbox/` và chạy `./xuatban inbox-once` (hoặc bật `./xuatban watch`).
