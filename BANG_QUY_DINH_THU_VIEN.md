# BẢNG QUY ĐỊNH DÀNH CHO DỮ LIỆU & AGENT BÊN NGOÀI — THƯ VIỆN ĐỒI MƠ

> **ĐỌC NGAY KHI BƯỚC VÀO THƯ VIỆN:**
> Thư viện Đồi Mơ (*Thư viện nghe và đọc trước giờ đi ngủ · Copyright © Nancy & Liti*) là nền tảng **nghe trước giờ đi ngủ (Audio-first & Bedtime-first)** xây dựng trên triết lý **giáo dục khai phóng kết hợp đời sống thực hành và giải trí lành mạnh** cho độ tuổi `8–18` (trọng tâm nguồn lực `9–15 tuổi`).
> - **Phân định rạch ròi phạm vi Mỹ thuật & Sản xuất:** Các xưởng sản xuất bên ngoài **chỉ sản xuất nội dung, âm thanh và mỹ thuật cho chính sản phẩm sách/tập của mình (`bookSlug`)** và nộp 1 chiều qua Cửa Kiểm Soát (`/api/submissions`, `./guibai`, `_inbox/`). Toàn bộ thiết kế UX/UI và **mỹ thuật giao diện chung của Nền tảng Thư viện** (*Tranh Cổng, Tranh Sảnh, Tranh 8 Kệ & Mới lên kệ `public/images/halls/*`, biểu tượng, nhạc hiệu nền tảng*) thuộc thẩm quyền trực tiếp của **Thư viện Đồi Mơ** — các xưởng bên ngoài bị **cấm tuyệt đối** can thiệp vào mã nguồn, hiến pháp, tài sản giao diện chung, cơ sở dữ liệu hay quyền điều hành của Thư viện.
>
> Tài liệu đối chiếu đầy đủ: [GEMINI.md](./GEMINI.md) (Hiến pháp) · [CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md](./docs/handbook/CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md) (Chuẩn Bìa Quốc Tế Folio `CD_005`) · [CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md](./docs/handbook/CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md) (Cổng Kiểm Duyệt 6 Trụ Cột `CD_014`) · [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./docs/handbook/CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) (Pháp chế) · [QUY_TRINH_THU_VIEN_DOI_MO.md](./docs/handbook/QUY_TRINH_THU_VIEN_DOI_MO.md) · [CAM_NANG_THU_VIEN_DOI_MO.md](./docs/handbook/CAM_NANG_THU_VIEN_DOI_MO.md) · [_inbox/README.md](./_inbox/README.md)

---

## Bảng 1. Phân tách Quyền hạn & Vùng Cấm Tuyệt đối

| Hạng mục | Quyền được phép (`Studio-Scoped Self-Service` / `Submit-Only`) | Vùng Cấm tuyệt đối (`Admin-Only` / Hệ thống) | Hậu quả vi phạm |
| :--- | :--- | :--- | :--- |
| **Vai trò** | Toàn quyền **tạo mới, tự chỉnh sửa, đổi mã tập (gộp bản cũ) và xóa tập trùng/nháp cũ** thuộc **chính bộ sách được cấp thẻ** (`bookSlug` khớp `X-Studio-Token`). | Điều hành Thư viện, duyệt xuất bản, sắp xếp tủ sách chung, gắn nhãn khuyên đọc, can thiệp bộ sách khác. | Chặn `403 Forbidden`. |
| **Tệp hệ thống & Mã nguồn** | Chỉ đọc tài liệu hướng dẫn và thao tác qua `./guibai`, `/api/submissions*` hoặc thả thư mục vào `_inbox/`. | Đọc/sửa/xóa `GEMINI.md`, `docs/handbook/SO_NHAC_VIEC_DOI_MO.md`, `data/library_db.json`, `frontend/**`, `backend/**`, ghi trực tiếp vào `public/**`. | Hủy phiên & báo lỗi toàn vẹn Hiến pháp (`503` nếu `GEMINI.md` bị sửa). |
| **API Endpoint** | `GET /api/submissions/rules`, `POST /api/submissions/upload`, `POST /api/submissions` (kèm `action: "delete_episode"`), `DELETE /api/submissions/episodes`. | Mọi route `/api/admin/*`, `POST /api/auth/*` hoặc thao tác ghi đè cấu hình xuất bản chung. | Chặn `401` / `403`. |
| **Phạm vi dữ liệu** | Tự do cập nhật thông tin nội bộ của đúng `bookSlug` sở hữu: `title`, `summary`, `contentMarkdown`, `partTitle`, `sortOrder` (của tập trong bộ), `coverUrl`, `bookCoverFile`, `illustrations`, `audioTracks`, `isTextOnly`, `replacesEpisodeCode`, `replaceAudioTracks`, và xóa tập trùng thuộc chính bộ sách đó. | Sửa sang `bookSlug` khác; thay đổi cờ tuyển chọn cấp Thư viện (`isRecommended`, `recommendedNote`, `recommendedOrder`), `genreTag`, `themePreset`, `sortOrder` (của bộ sách), `heroTagline`. | Chặn `403 Forbidden` (sai phạm vi `StudioBinding`) hoặc bị Bộ lọc tự động tước bỏ/giữ nguyên cấu hình Thư viện. |

---

## Bảng 2. Quy chuẩn Nội dung, Tranh Minh họa & Âm thanh (Buồng Khử Trùng 6 Tầng)

| Thành phần | Quy chuẩn Bắt buộc | Thành phần Bị Cấm / Tự Động Lọc Bỏ |
| :--- | :--- | :--- |
| **Văn bản Markdown (`story.md`)** | Chuẩn hóa Unicode **NFC**; bảo toàn **134/134** ký tự dấu tiếng Việt; độ dài khuyến nghị `1.800 – 3.400` từ/tập (`14–22 phút` nghe, trần tối đa `<= 30.000` từ); viết cho tai nghe trong phòng tối, có **Đường cong Năng lượng 3 Chặng** và **kết thúc trọn vẹn (`Zero Cliffhanger`)** — **không ép công thức ru ngủ máy móc**. | Cấm 100% **emoji hệ điều hành**; tự động cắt bỏ **"Kỷ vật trong túi da"**, **"Ghi chú cuối tập"**, `EndNoteBox`, hộp bài học, lời giáo huấn cuối bài, lời chào kết MC (*"Hẹn gặp lại các bé..."*, *"Cảm ơn các bạn đã lắng nghe..."*), dòng chú thích ảnh (`caption`) và thẻ HTML nguy hiểm. |
| **Tranh Bìa & Minh họa (`3:4` Dual-Track · Chuẩn Quốc Tế Folio `CD_005`)** | Định dạng thật **JPG, PNG, WebP** (`Magic Bytes` nhị phân); tỷ lệ dọc **3:4**; giữ nguyên **ảnh gốc chuẩn in ấn (`>= 1800×2400px @ 300 DPI`, `<= 25 MB`/ảnh)** tại xưởng (`CD_003`); **bắt buộc đạt Công Thức 6 Quy Luật Vàng Bìa Sách Quốc Tế (`The Folio–Đồi Mơ 6 Golden Laws` — [CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md](./docs/handbook/CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md))**: (1) 01 thế giới sống duy nhất, (2) 4 lớp chiều sâu `Repoussoir` + dẫn mắt chữ Z + vùng thở `20–25%` đỉnh tranh, (3) Hòa sắc khoáng chất tiết chế `85/15 Chiaroscuro` đọc rõ trong `0.5s` ở cỡ điện thoại `105×140px`, (4) Tỷ lệ hùng vĩ `1:15–1:20` không mặt người AI (hoặc Khuôn mẫu B `25–50cm` cho *Track A*), (5) Đan vạn nét khắc kim `0.05mm` + hạt giấy màu nước lạnh, (6) Xoay vòng 5 Khuôn mẫu A–E × 6 Hòa sắc. | **CHẶN CỨNG (`Hard-Block CD_005`)** mọi tranh tĩnh vật 1 món trang trí AI, tranh bày đạo cụ sách giáo khoa, bề mặt mảng bẹt trơn nhẵn thiếu nét khắc `0.05mm`, bết tối ở cỡ `105×140px`, dính viền trắng mỏng 4 cạnh lỗi, màu cầu vồng loè loẹt hoặc ám vàng `sepia`, khuôn mặt người AI nhìn thẳng; cấm chữ, sticker, huy hiệu (`badge`), watermark lên mặt tranh `3:4`; cấm sinh hộp chú thích ảnh; chặn tệp giả mạo `Magic Bytes -> 400`. |
| **Âm thanh Sách nói (`audioTracks` — Trung tâm)** | Định dạng thật **MP3, M4A, AAC, WAV** (chuẩn `48kHz`, âm lượng êm `-16 LUFS` đến `-18 LUFS`, không SFX chói gắt giật mình, hạ âm `8s` cuối bài); dung lượng **`<= 60 MB`/tệp**; tối đa **5 bản giọng/tập**; ưu tiên bắt buộc có Audio trước khi xuất bản lên kệ chính. | Chặn tệp âm thanh rỗng, giả mạo định dạng hoặc vượt quá 60 MB (`400`); không chèn đường dẫn nội bộ máy trạm vào URL cuối cùng. |

---

## Bảng 3. Cấu trúc Gói Thành Phẩm (`Release Bundle`) & Mã Giọng Đọc Chuẩn

Một gói thành phẩm hợp lệ đưa qua `./guibai --bundle "<path>"` hoặc thả vào `_inbox/<ten-goi>/` gồm:

```text
Goi_Thanh_Pham/
├── manifest.json          # Khai báo bookSlug, episodeCode, title, titleEn (tùy chọn), summary, partTitle, sortOrder, isBilingual (tùy chọn), storyEnFile (tùy chọn), storyBilingualFile (tùy chọn), replacesEpisodeCode (tùy chọn), replaceAudioTracks (tùy chọn), isTextOnly, audioTracks[]
├── story.md               # Toàn văn tập truyện Tiếng Việt (Unicode NFC, không có Kỷ vật / Ghi chú cuối tập)
├── story_en.md            # (Tùy chọn - Song Ngữ) Nguyên tác Tiếng Anh sạch thẻ [Picture:...], Unicode NFC, 0 OS emoji, 0 HTML độc hại
├── story_bilingual.json   # (Tùy chọn - Song Ngữ) Mảng blocks[] cặp đoạn khớp 1-1 ([P01] <-> [Đ01], mọi paragraph có en & vi không rỗng)
├── cover.jpg              # (Tùy chọn) Ảnh bìa tập 3:4 (giữ chất lượng gốc tại xưởng <= 25MB; Thư viện tự nén bản Web)
├── illustrations/         # (Tùy chọn) Bộ tranh 3:4 đánh số thứ tự scene_01.jpg, scene_02.jpg...
└── audio/                 # (Tùy chọn) Tệp đọc gắn voiceKey chuẩn (Tiếng Việt & Tiếng Anh 48kHz)
```

| Mã giọng chuẩn (`voiceKey`) | Tên hiển thị trên Giao diện Đọc | Ghi chú ánh xạ tự động (`CD_015`) |
| :--- | :--- | :--- |
| `female_my_duyen` | **Cô Mỹ Duyên** | Giọng nữ chuẩn duy nhất cho Tiếng Việt (`my_duyen` · `VieNeu-TTS-v3-Turbo` `Apache-2.0`). |
| `male_thien_tam_duc` | **Chú Thiên Tâm Đức** | Giọng nam chuẩn duy nhất cho Tiếng Việt (`thien_tam_duc` · preset gốc `Thiền Tâm Đức` · `Apache-2.0`). |
| `en_british_george` | **English · British (George)** | Giọng Nam Anh–Anh bản xứ kinh điển cho văn học Anh (`Kokoro-82M` `Apache-2.0` / `CC0`). |
| `en_british_emma` | **English · British (Emma)** | Giọng Nữ Anh–Anh ấm áp kể chuyện song ngữ (`Kokoro-82M` `Apache-2.0`). |
| `en_american_bella` | **English · American (Bella)** | Giọng Nữ Anh–Mỹ ấm áp cho văn học Mỹ (`Kokoro-82M` `Apache-2.0` / `CC0`). |

> **Lưu ý `CD_015`:** Tiếng Việt khóa cứng duy nhất 02 giọng `female_my_duyen` (**Mỹ Duyên**) và `male_thien_tam_duc` (**Thiền Tâm Đức**); ngừng sử dụng mọi giọng khác (`female_quynh_anh`, `thien-minh`...). Khi thu lại thay giọng cũ, bắt buộc nộp kèm `--replace-audio`.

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
| **`400 Bad Request`** | Lỗi cấu trúc gói, vượt dung lượng (`60MB` audio / `25MB` ảnh gốc đầu vào), quá `30.000` từ, thiếu `bookSlug`/`title`, hoặc `Magic Bytes` tệp không hợp lệ. Phải sửa gói trước khi gửi lại. |
| **`401 Unauthorized`** | Thiếu hoặc sai `X-Submit-Key` / `Authorization: Bearer <SUBMIT_API_KEY>`. Kiểm tra lại cấu hình khóa nộp bài. |
| **`403 Forbidden`** | Thiếu hoặc sai `X-Studio-Token`, dùng nhầm token của bộ sách khác, hoặc agent cố chạm vào `/api/admin/*`. **Dừng ngay**, không thử vượt quyền. |
| **`404 Not Found`** | Không tìm thấy `bookSlug` hoặc `episodeCode`/`episodeId` cần xóa trong phạm vi bộ sách sở hữu. |
| **`503 Service Unavailable`** | Cửa Kiểm Soát phát hiện `GEMINI.md` bị sửa đổi trái phép hoặc thiếu biến môi trường hệ thống. Ngưng nộp và báo Chủ thư viện kiểm tra. |

---

## Bảng 6. Kỷ luật Pháp chế, Bản quyền, Giọng đọc AI & An toàn Trẻ em (Bắt buộc theo Điều 6 `GEMINI.md`)

| Khâu tại Xưởng sản xuất | Quy chuẩn Bắt buộc (Cổng Đưa vào Thư viện) | Hành vi Bị Cấm Tuyệt đối |
| :--- | :--- | :--- |
| **1. Tác quyền Văn bản & *Public Domain*** | Sáng tác gốc có đóng góp sáng tạo chủ đạo của thể nhân (qua tối thiểu 03 vòng rà soát điểm mù, lưu dấu `SHA-256` & ánh xạ tên tác giả thật). Với tác phẩm *Public Domain* (tác giả mất > 50 năm), tự dịch mới hoặc dùng bản dịch hết hạn bảo hộ và giữ nguyên tên tác giả gốc. | Cấm nộp bản thảo sinh tự động 100% từ AI thiếu biên tập con người; cấm thu âm, phóng tác hoặc dùng AI *"viết lại / đổi tên nhân vật"* từ sách thương mại còn bản quyền; cấm sao chép bố cục chương sách dịch của người khác. |
| **2. Dữ liệu Sinh trắc học Giọng nói & TTS** | Chỉ sử dụng checkpoint thương mại **`VieNeu-TTS-v3-Turbo` (`Apache-2.0`)** hoặc giọng thu mẫu người thật có **văn bản đồng ý riêng biệt** (trẻ `< 16` tuổi cần chữ ký cha mẹ; trẻ `>= 07` tuổi cần chữ ký của **cả trẻ và cha mẹ**). | Cấm dùng các nhánh `CC BY-NC` phi thương mại cho sản phẩm công cộng; cấm cắt ghép giọng nói từ YouTube/radio/podcast làm mẫu `Voice Cloning`; cấm đặt `narratorName` trùng nghệ sĩ thật khi chưa có hợp đồng. |
| **3. Sạch Bản quyền Mỹ thuật (`3:4`)** | Mô tả prompt bằng ngôn ngữ kỹ thuật mỹ thuật chung (*botanical watercolor, fine cross-hatching*); hậu kiểm xóa sạch chữ ký ảo, watermark lạ trước khi đóng gói. | Cấm đưa tên họa sĩ còn sống, thương hiệu hoặc tên nhân vật có bản quyền vào câu lệnh sinh ảnh; cấm `img2img` đè lên tranh có bản quyền. |
| **4. An toàn Thực chứng cho Trẻ em** | Kiểm chứng tri thức từ nguồn khoa học cấp 1; giữ nội dung phù hợp đúng lứa tuổi `ageRange` và nhịp thư giãn trước giờ ngủ. | Cấm tình tiết nguy hiểm trẻ dễ bắt chước ngoài đời thực (nếm nấm rừng/quả dại/lá lạ có độc, nghịch lửa/điện, mẹo dân gian phản y học) và chi tiết hù dọa kinh dị. |

### Lệnh chuẩn dành cho Agent & Pipeline bên ngoài (Khép kín 100%)

- **Đọc nhanh bảng quy định bằng CLI:** `./guibai rules` (hoặc truy vấn JSON qua `GET /api/submissions/rules`)
- **Kiểm tra thử không ghi dữ liệu (`Dry-Run`):** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham" --dry-run`
- **Nộp mới hoặc cập nhật tập (tự đồng bộ lên web):** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham"`
- **Đổi mã tập / gộp bản cũ sang bản mới không sinh bản trùng:** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham" --book-slug "<slug>" --episode-code "01" --replace-episode-code "M004"`
- **Cập nhật và thay thế toàn bộ danh sách giọng đọc cũ:** `./guibai --bundle "/duong/dan/toi/Goi_Thanh_Pham" --replace-audio`
- **Nộp mới hoặc cập nhật riêng ảnh bìa bộ sách `3:4` chuẩn Folio (`CD_005`):** `./guibai --book-slug "<slug>" --update-book-cover "/duong/dan/toi/cover_bo_sach_3x4.jpg"`
- **Tự xóa / gỡ bỏ tập trùng hoặc nháp cũ thuộc chính bộ sách sở hữu:** `./guibai --book-slug "<slug>" --delete-episode "<episodeCode_hoặc_id>"` (có thể kèm `--studio-token "dms_..."` nếu chưa có tệp `.doimo-studio-<slug>.token`)
- **Hoặc nộp qua hộp thư thụ động:** Thả thư mục gói vào `_inbox/` và chạy `./xuatban inbox-once` (hoặc bật `./xuatban watch`).
