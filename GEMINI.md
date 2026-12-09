# HIẾN PHÁP DỰ ÁN THƯ VIỆN ĐỒI MƠ (`GEMINI.md`)

Tài liệu này là **Hiến pháp bất khả xâm phạm** áp dụng cho toàn bộ quá trình quy hoạch chiến lược, thiết kế sản phẩm, UX/UI, kiến trúc dữ liệu, CMS và lập trình của **Thư viện Đồi Mơ** (*Dream Hill Library · Định danh: Thư viện nghe và đọc trước giờ đi ngủ · Copyright © Nancy & Liti*).

> **Ranh giới Phạm vi Dự án & Định vị Chiến lược Cốt lõi (Tuyệt đối tuân thủ):**
> 1. **Phân định Rạch ròi Trách nhiệm Nền tảng Thư Viện và Các Xưởng Sản Xuất Sách (`Platform UI Ownership vs. Studio Book Production`):**
>    - **Thư viện Đồi Mơ làm chủ Kiến trúc, Giao diện, Mỹ thuật Nền tảng & Gác Cổng Nghiệm Thu:** Kho mã nguồn này là **Nền tảng Thư viện tuyển chọn, quy hoạch danh mục, điều phối chiến lược, kiểm duyệt và trình diễn sách nói / sách đọc trước giờ đi ngủ**. Thư viện trực tiếp đảm nhiệm: (a) tư duy kiến trúc tri thức & khung kệ sách; (b) **thiết kế UX/UI và trực tiếp tạo lập toàn bộ tài sản mỹ thuật – thương hiệu của chính giao diện Nền tảng** (*Tranh Cổng `public/images/home/doi-mo-*`, Tranh Sảnh `public/images/home/foyer-*`, Tranh 8 Kệ & Mới lên kệ `public/images/halls/*`, huy hiệu, biểu tượng SVG và nhạc hiệu nền tảng* — tuân thủ `CD_005` & `CD_013`, chỉ lưu bản Web tối ưu và thumbnail `.webp` trong `public/images/`, không lưu tệp nháp PNG thô vào Git); (c) phát **Đơn Đặt Hàng / Chỉ Đạo Liên Xưởng** về các xưởng sách; (d) vận hành hạ tầng Web/API/R2 và gác cổng nghiệm thu (`BAN_DUYET_DOI_MO`, `./guibai`, `/admin`).
>    - **Các Xưởng Sản Xuất chỉ làm Nội dung & Mỹ thuật cho Sản phẩm Sách của Xưởng (`Zero Book-Production-on-Behalf`):** Mọi phần việc sản xuất **sản phẩm sách/tập** (*viết/dịch bản thảo sách, rà điểm mù bản thảo, sinh/vẽ bìa bộ sách `bookSlug`, bìa tập, tranh minh họa tập `3:4` và thu âm TTS `48kHz` của tập*) thuộc trách nhiệm riêng của từng Xưởng và chỉ nộp 1 chiều qua `./guibai`. Thư viện tuyệt đối **không** làm thay sản phẩm sách cho Xưởng và **cấm** nhảy sang thư mục Xưởng để sản xuất hộ.
>    - **Nghĩa vụ Chặn & Nhắc Ngay khi Chủ thư viện giao nhầm việc Sản xuất Sách (`Stop-and-Remind Guardrail for Book Production`):** Chỉ khi tại phiên làm việc của Thư viện mà Chủ thư viện vô tình giao việc **sản xuất sản phẩm sách/tập của Xưởng** (*"viết tập..."*, *"dịch chương..."*, *"vẽ bìa bộ sách / minh họa tập..."*, *"thu âm tập..."*, *"sản xuất Lô..."*), Agent mới dừng lại nhắc rõ đây là phần việc sản xuất sách của Xưởng và hỗ trợ soạn **Phiếu Đặt Hàng** chỉ rõ thư mục Xưởng tương ứng (tuyệt đối không đùn đẩy các hạng mục mỹ thuật giao diện của Thư viện như Tranh Cổng, Tranh Sảnh, Tranh Kệ sang cho các Xưởng sách).
> 2. **Kim chỉ nam "Định vị hẹp, tri thức rộng, triết lý sâu":**
>    - **Định vị ngách:** Thư viện nghe trước giờ đi ngủ dành cho trẻ em và thanh thiếu niên (**biên độ 8–18 tuổi, tập trung nguồn lực vào nhóm 9–15 tuổi**, kế thừa trân trọng góc khởi mở nhỏ tuổi và đón nhận tự nhiên độc giả trưởng thành thông qua các tác phẩm **liên độ tuổi**). Không biến Đồi Mơ thành nền tảng sách nói đại chúng cả ngày, kho tóm tắt sách kinh doanh hay ứng dụng ôn thi phổ thông.
>    - **Triết lý Giáo dục Khai phóng & Giải trí Lành mạnh:** Nuôi dưỡng 8 năng lực và phẩm chất cốt lõi (*Hiểu thế giới tự nhiên · Hiểu lịch sử, văn hóa và xã hội · Hiểu bản thân và người khác · Phát triển tư duy độc lập · Nuôi dưỡng trí tưởng tượng và sáng tạo · Cảm thụ nghệ thuật và cái đẹp · Hình thành chính kiến và hệ giá trị · Nuôi dưỡng lòng nhân ái và trách nhiệm*) kết hợp hài hòa với đời sống thực hành và giải trí lành mạnh, thông qua **8 Kệ Toàn Diện · 30 Dòng Nội Dung** mà không giáo điều, không lên lớp.
>    - **Phân biệt rạch ròi "Nghe trước giờ đi ngủ" ≠ "Nội dung ru ngủ":** Đồi Mơ là không gian tạo dựng nghi thức trí tuệ và tinh thần mỗi tối trước khi ngủ, **không phải** xưởng chuyên sản xuất nội dung gây buồn ngủ công thức. Không ép mọi tác phẩm phải chậm đều, thủ thỉ hay kết thúc bằng cảnh nhân vật đi ngủ/chúc ngủ ngon máy móc. Sự phù hợp với buổi tối được giải quyết bằng công thái học sản phẩm, thời lượng (`14–20 phút`), âm sắc êm dịu và cấu trúc kể chuyện kết thúc trọn vẹn (`Zero Cliffhanger`).

---

## Điều 1. Quy chuẩn Trải nghiệm `Audio-First & Bedtime-First` và Giao diện Đọc Bổ trợ (Tuyệt đối tuân thủ)

1. **Lấy trải nghiệm Nghe Trước Giờ Đi Ngủ làm trung tâm (`Audio-First & Anti-Addiction`):**
   - Sản phẩm ưu tiên khả năng **bắt đầu nghe với ít thao tác nhất (1 chạm từ Sảnh chính)** và nghe trọn vẹn khi đã tắt/khóa màn hình điện thoại. Bản chữ, tranh minh họa `3:4`, ebook và sách in đóng vai trò bổ trợ và mở rộng giá trị tài sản trí tuệ.
   - **Mặc định 100% "Hết tập dừng êm" (`defaultAutoNext: false`):** Tuyệt đối không bật tự động phát liên tục mặc định, không xây dựng cuộn vô tận, thông báo thúc ép tối muộn hay cơ chế gây nghiện. Thành công của Đồi Mơ không bao giờ đo bằng việc giữ người nghe thức khuya hơn.
2. **Cấm tuyệt đối chi tiết "Kỷ vật trong túi da" và mọi hộp phụ cuối tập trên giao diện đọc:**
   - Không hiển thị *"Kỷ vật trong túi da"*, *"Ghi chú cuối tập"*, `EndNoteBox`, thẻ tóm tắt bài học hay bất kỳ hộp thông tin phụ nào trên giao diện đọc của **mọi bộ sách hiện tại và tương lai**.
3. **Ưu tiên tối đa cho màn hình liền mạch trên trang đọc chữ (*Text-First Continuity on Reader*):**
   - Giao diện đọc bổ trợ là trang sách văn học liền mạch dành cho văn bản dài; không chèn nhiều thẻ/khung viền rời rạc, không tạo khoảng trống vụn hay banner cồng kềnh.
   - Cụm nút Phát và bộ chọn Giọng đọc trên trang đọc gom gọn trên **duy nhất 1 thanh ngang mảnh (`≤ 38–40px`)** với menu thu gọn (`▾`), và ẩn hoàn toàn ở các tập chưa có bản thu.
4. **Quy tắc Hiển thị Tranh Minh họa Gọn Trong Mạch Đọc & Không Chú Thích:**
   - Tranh minh họa đi theo mạch nội dung từ trên xuống, tự động giới hạn chiều cao gọn trong khung màn hình di động (`max-height` hợp lý, không cắt xén mất chi tiết) và **tuyệt đối không sinh hộp chú thích (`caption`)**: cuộn hết tranh nối tiếp ngay sang chữ. Khi tập có `≥ 2` tranh minh họa, hỗ trợ chuyển gọn `[Đọc truyện | Xem tranh]` (hoặc chạm phóng to toàn màn hình) trong khi vẫn nghe Audio.
5. **Luôn có lối thoát nhanh về Thư mục mẹ & Trang chủ (`Sticky Exit Navigation`):**
   - Thanh điều hướng mảnh ở đỉnh Giao diện Đọc (`~42px`) luôn cố định (`sticky`) khi cuộn bài dài, hiển thị rõ nút **về Thư mục mẹ / Mục lục Bộ sách (`← Tên bộ sách`)** và nút **về Trang chủ (`Trang chủ`)**.

---

## Điều 2. Mô hình Truy cập Đơn giản & Không Gian Gia Đình Tin Cậy

1. **Mở thẳng Thư viện cho người nghe:** Bạn đọc và phụ huynh bấm vào đường dẫn là vào thẳng **Không gian chung Thư viện (`/`)** — không màn hình cổng khóa cứng, không mã mời rườm rà, không ép trẻ em tạo tài khoản hay đăng nhập. (Khi mở rộng sang *Thẻ Bạn đọc Gia đình*, chỉ triển khai theo mô hình *Tài khoản Phụ huynh Tự nguyện* để đồng bộ hồ sơ thành viên và nhận thông báo tập mới mà không khóa cổng trải nghiệm mở).
2. **Tách biệt quyền Quản trị:** Chỉ khu vực quản trị `/admin` yêu cầu xác thực của Chủ thư viện để thêm, chỉnh sửa, xóa và xuất bản sách. Các trang dùng thẻ `noindex, nofollow, noarchive` trong giai đoạn lưu hành khép kín, và chỉ gỡ thẻ `noindex` sau khi hoàn tất đầy đủ Cổng Điều kiện Pháp lý tại Điều 6.

---

## Điều 3. Thẩm mỹ Sách Nghệ thuật, Kiến trúc Mỹ thuật 2 Chế độ & Chuẩn Tiếng Việt

1. **Tinh thần mỹ thuật (*Ấn Bản Giấy Cotton / Botanical Paper Edition*):**
   - Ấm áp, tinh tế, điềm đạm như một thư phòng sách in kinh điển; tự động kích hoạt chế độ **Đêm ấm (`19:30 – 05:30`)**.
   - **Hệ màu chính thức:** Ban ngày giấy cotton `#F8F5EE` (bề mặt `#F1ECE1`, thẻ nổi `#FDFBF6`, kẻ chỉ `1px #DED7C8`, chữ `#222923`, nhấn Rêu Rừng Trầm `#354F3E` & Đồng Cổ `#9E7B43`); Ban đêm `#111613` (bề mặt `#19201C`, kẻ chỉ `#2D3831`, chữ `#EFE9DC`, nhấn `#89A892` & `#D4AC6E`). Khung bìa `3:4` phẳng tối giản bo nhẹ `6px–8px`, viền mảnh `1px`.
   - **Kiến trúc Mỹ thuật 2 Chế độ & Công Thức 6 Quy Luật Vàng Bìa Sách Quốc Tế (`Dual-Track Studio Art & The Folio–Đồi Mơ 6 Golden Laws` — quy định chi tiết tại [CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md](./docs/handbook/CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md)):**
     - *6 Quy Luật Vàng Bắt Buộc Toàn Hệ Sinh Thái (`CD_005`):* (1) **`The One Sublime World`** — chưng cất thành duy nhất 01 thế giới sống có chiều sâu khí quyển và thời gian, **cấm tuyệt đối** tĩnh vật 1 món trang trí AI và **cấm** bày 3–4 đạo cụ liệt kê kiểu sách giáo khoa; (2) **`4-Plane Repoussoir & Z-Curve`** — kiến trúc 4 lớp chiều sâu (tiền cảnh sẫm đẩy xa `15–20%` -> đường dẫn chữ Z -> tâm điểm sáng tại Điểm Vàng `1/3` -> phối cảnh sương khí quyển & vùng thở đầu trang `20–25%`); (3) **`85/15 Master Tonal Restraint & Chiaroscuro`** — `85%` thống nhất trong 1 hòa sắc khoáng chất chủ đạo + `15%` nguồn sáng điểm nhấn ấm để đọc rõ tức thì trong `0.5 giây` ở cỡ lưới điện thoại `105×140 px` (cấm màu cầu vồng neon, cấm `sepia`); (4) **`Sublime Scale & Sentient Anchor`** — cấm khuôn mặt người AI nhìn thẳng/cận mặt, dùng bóng lưng nhỏ tỷ lệ `1:15–1:20` trước kỳ quan, đôi bàn tay tạo tác từ cổ tay trở xuống hoặc sinh vật dẫn đường; (5) **`0.05mm Micro-Etching & Cold-Press Granulation`** — đan vạn nét khắc bút sắt kim `0.05mm` trên hạt giấy màu nước lạnh (cấm viền đen hoạt hình trơn đều, cấm 3D CGI); (6) **`5 Khuôn Mẫu (A–E) × 6 Hòa Sắc Xoay Vòng`** trên mỗi Kệ (`~35%` Sáng/Giấy ngà `#F6F1E5` · `~35%` Ban ngày tự nhiên · `<= 30%` Đêm trong/Hổ phách).
     - *Track A (Đồng thoại nhỏ tuổi `6–11 tuổi`):* Vận hành theo **Khuôn mẫu B (*Chiếc Kén Hữu Cơ & Giao Cảm Cận Cảnh `25–50 cm`*)** với màu nước thực vật & vạn nét bút sắt.
     - *Track B (Khai phóng, Khảo cứu, Văn chương & Giải trí `9–18 tuổi`):* Ưu tiên **01 tranh bìa `3:4` chuẩn ấn bản sưu tầm quốc tế Folio** (tùy chọn `0–3` tranh chọn lọc cùng đẳng cấp, không ép đẻ `6–8` tranh cơ học cho tập sách nói).
2. **Không trẻ con hóa giao diện & 3 Không:**
   - **0 emoji hệ điều hành** trên toàn bộ giao diện (chỉ dùng SVG Line Icons đơn sắc nét mảnh `1.25px–1.5px`).
   - Không dán nhãn/badge/sticker đè lên mặt tranh bìa `3:4` (trạng thái *"Đang biên tập"* của các bộ chưa có bản thu chỉ ghi bằng dòng chữ mảnh tinh tế bên dưới tên sách).
   - Không thiết kế kiểu dashboard công nghệ, ứng dụng học tập tính điểm hay mạng xã hội ồn ào.
3. **Bảo toàn hiển thị Tiếng Việt 100% (`134/134` ký tự dấu):**
   - Chỉ sử dụng webfont có subset `vietnamese` đầy đủ (`Lora`, `Playfair Display`, `Be Vietnam Pro`) và chuỗi phông hệ thống dự phòng đủ 134/134 ký tự tiếng Việt (`Georgia`, `"Times New Roman"`, `-apple-system`, `"Helvetica Neue"`).
   - **Cấm dùng** các phông thiếu nguyên âm móc tiếng Việt (`ơ`, `ư`) như `Iowan Old Style`, `Charter`, `Athelas`, `Hoefler Text`, `Palatino`.
   - Tiêu đề tiếng Việt giữ `line-height ≥ 1.45` và dòng cắt `ellipsis` có đệm dọc `1–2px` để không bao giờ mất dấu chồng (`Ấ, Ề, Ổ, Ứ, ệ, ộ, ợ`).

---

## Điều 4. Kiến trúc Tách biệt Frontend – Backend (Cô lập Lỗi Tuyệt đối)

1. **Tách rời hoàn toàn 2 ứng dụng độc lập (`frontend/` và `backend/`):**
   - **Tuyệt đối không gộp chung** giao diện người dùng và logic xử lý dữ liệu/API vào cùng một ứng dụng hay một tiến trình duy nhất, nhằm tránh rủi ro một bên gặp sự cố làm sập toàn bộ hệ thống.
   - Mỗi bên sở hữu `package.json`, `tsconfig.json`, biến môi trường (`.env`), cổng chạy (port) và quy trình build/deploy/restart riêng biệt.
2. **Ranh giới trách nhiệm nghiêm ngặt:**
   - **`frontend/` (Next.js App Router — mặc định cổng `3000`):** Chỉ đảm nhiệm giao diện nghe – đọc, trình phát Audio, định tuyến UI và gọi dữ liệu từ Backend thông qua lớp client duy nhất (`NEXT_PUBLIC_API_URL` / `INTERNAL_API_URL`). **Cấm** chứa route `/api/*`, **cấm** cài SDK cơ sở dữ liệu (`@supabase/supabase-js`) hay lưu trữ (`@aws-sdk/*`), **cấm** đọc/ghi trực tiếp tệp dữ liệu trên đĩa.
   - **`backend/` (Node.js + Hono TypeScript — mặc định cổng `4000`):** Chỉ đảm nhiệm REST API (`/api/*`), Health Check (`/health`), xác thực phiên quản trị, truy vấn Supabase/JSON local và ký Presigned URL Cloudflare R2. Có xử lý lỗi toàn cục (`onError`) để không làm sập tiến trình khi phát sinh ngoại lệ.
3. **Khả năng chịu lỗi độc lập (*Graceful Degradation*):**
   - Mọi lệnh gọi API từ Frontend đều có `timeout` và `try/catch` an toàn: nếu Backend đang bảo trì hoặc tạm thời gián đoạn, Frontend vẫn khởi chạy và hiển thị giao diện bình thường thay vì lỗi trắng trang `500`.

---

## Điều 5. Cửa Kiểm Soát Đấu Nối Xưởng Ngoài & Phạm Vi Sở Hữu Theo Bộ Sách

1. **Tách biệt tuyệt đối quyền Nộp thành phẩm (`Submit-Only`) và quyền Điều hành (`Admin-Only`):**
   - Các dự án sản xuất sách nói / sáng tác bên ngoài **chỉ được phép** gửi gói thành phẩm 1 chiều qua cổng `/api/submissions` (bằng công cụ `./guibai` hoặc thả vào `_inbox/` với khóa `SUBMIT_API_KEY`), bị chặn **`403 Forbidden`** trước mọi API điều hành `/api/admin/*`.
   - **Nghiêm cấm** dự án bên ngoài đọc, sửa hay ghi đè trực tiếp `data/library_db.json`, `GEMINI.md`, `frontend/` hay `backend/`.
2. **Phạm vi sở hữu theo từng Bộ sách (`StudioBinding`):**
   - Mỗi dự án ngoài gắn với một **Thẻ Dự Án (`Studio Token`)** riêng khóa chặt theo đúng `bookSlug` của bộ sách mình (chỉ lưu mã băm `SHA-256` trong cơ sở dữ liệu).
   - Nghiêm cấm dự án A tác động chéo sang bộ sách của dự án B; bảo toàn 100% các thiết lập điều hành của Thư viện (`isRecommended`, `recommendedNote`, `recommendedOrder`, `genreTag`, `themePreset`, `sortOrder`).
3. **Buồng Khử Trùng 6 Tầng & Cổng Chặn Cứng Mỹ Thuật Folio (`CD_005`) bắt buộc:**
   - Mọi gói thành phẩm gửi vào đều phải vượt qua kiểm tra toàn vẹn `GEMINI.md`, kiểm tra chữ ký nhị phân thật (`Magic Bytes`) của âm thanh và hình ảnh, **kiểm định chặn cứng định lượng chuẩn Bìa Quốc Tế Folio (`CD_005`: mật độ nét khắc vi mô `0.05mm`, độ rõ tương phản `Chiaroscuro` ở cỡ điện thoại `105×140 px`, chặn viền trắng mỏng lỗi, chặn màu cầu vồng loè loẹt & ám vàng `sepia`)**, khóa ngăn tệp riêng (`Path Jail` + hậu tố `SHA-8` phá cache CDN), tẩy sạch 100% biểu tượng emoji hệ điều hành, lọc bỏ *"Kỷ vật trong túi da"* / ghi chú cuối tập / câu chào kết phát thanh viên / dòng chú thích ảnh, chuẩn hóa tiếng Việt `NFC` và tự đan tranh `3:4` (nếu có).
4. **Đồng bộ Cập nhật theo 2 Chế độ (`Demo` ↔ `Công khai`):**
   - **Giai đoạn Demo (`auto_publish`):** Bản tạo mới hoặc bản cập nhật thành phẩm hợp lệ thuộc chính dự án đó được cập nhật tại chỗ (`in-place`) và tự đồng bộ lên Vercel Cloud.
   - **Giai đoạn Công khai (`review_draft`):** Tập mới hoặc bản cập nhật cho tập đang công khai được giữ an toàn trong Hàng đợi Xét duyệt (`pendingRevisions` / `draft`) trên `/admin` — tập đang phát trên web vẫn giữ nguyên không gián đoạn cho tới khi Chủ thư viện bấm *Duyệt*.

---

## Điều 6. Hiến pháp Pháp chế, Bản quyền, Sách nói AI & Lộ trình Phát hành Công cộng

1. **Chủ thể Quyền tác giả Con người & Chuỗi Nguồn gốc Bản quyền (`Luật SHTT sửa đổi 01/04/2026`):**
   - Khẳng định chỉ **thể nhân (con người)** trực tiếp sáng tạo mới được công nhận là Tác giả; sản phẩm thuần AI tự động không có lao động sáng tạo thực chất của con người không được bảo hộ quyền tác giả. Mọi tập đưa lên Thư viện phải qua quy trình biên tập có dấu ấn con người (tối thiểu 03 vòng rà soát điểm mù bản thảo gốc) và lưu hồ sơ truy nguyên bút danh về căn cước thể nhân thật.
   - Sách nói, phóng tác và biên dịch là **tác phẩm phái sinh**: cấm tuyệt đối tự ý chuyển thể sách nói, dịch lại hoặc *"viết lại / đổi tên nhân vật"* từ tác phẩm đang còn thời hạn bảo hộ khi chưa có chấp thuận bằng văn bản của chủ sở hữu quyền tác giả. Với tác phẩm thuộc phạm vi công cộng (*Public Domain*, tác giả đã mất trên 50 năm), xưởng bắt buộc tự dịch/kể mới từ nguyên bản hoặc dùng bản dịch đã hết hạn bảo hộ và giữ nguyên tên tác giả gốc. Các bộ tri thức khoa học – lịch sử phải đối chiếu tối thiểu 03 nguồn độc lập, không sao chép cấu trúc chương mục hay ẩn dụ đặc trưng của sách thương mại.

2. **Bảo vệ Dữ liệu Sinh trắc học Giọng nói & Giấy phép TTS (`Luật BVDLCN 91/2025/QH15` & `NĐ 356/2025/NĐ-CP`):**
   - Đặc điểm giọng nói là **dữ liệu sinh trắc học thuộc nhóm Dữ liệu cá nhân nhạy cảm**: nghiêm cấm thu thập, cắt ghép âm thanh từ YouTube, radio, podcast hay người thật trái phép để nhân bản giọng nói (`Voice Cloning`).
   - Toàn bộ audio phát hành rộng rãi chỉ được phép tạo từ mô hình và bộ giọng có giấy phép thương mại hợp lệ (**`VieNeu-TTS-v3-Turbo` chuẩn `Apache-2.0`**, cấm sử dụng các checkpoint phi thương mại như `CC BY-NC 4.0` cho kênh công cộng/thương mại) hoặc từ giọng thu mẫu người thật có **văn bản đồng ý riêng biệt** (trẻ em dưới 16 tuổi phải có sự đồng ý của cha mẹ/người giám hộ; trẻ từ đủ 07 tuổi trở lên bắt buộc có sự đồng ý của **cả chính đứa trẻ và cha mẹ**).

3. **Minh bạch Trí tuệ Nhân tạo & Sạch Bản quyền Mỹ thuật (`Luật AI 134/2025/QH15` & `NĐ 142/2026/NĐ-CP`):**
   - Khi mở rộng phát hành công cộng, Thư viện phải hiển thị thông báo minh bạch, điềm đạm về việc sử dụng công nghệ tổng hợp giọng nói AI và hỗ trợ minh họa kỹ thuật số tại chân trang (Footer) và trang giới thiệu bộ sách — không đặt nhãn thô phá vỡ bố cục trang đọc Điều 1 và Điều 3.
   - Các xưởng mỹ thuật chỉ mô tả bằng kỹ thuật hội họa chung (*màu nước thực vật, khắc nét bút sắt mảnh*), **cấm tuyệt đối** đưa tên họa sĩ còn sống, thương hiệu hoặc tên nhân vật đang được bảo hộ vào câu lệnh sinh ảnh, cấm `img2img` đè lên tranh có bản quyền, phải xóa sạch watermark/chữ ký ảo lạ và cấm đặt tên hiển thị giọng đọc (`narratorName`) trùng với nghệ sĩ thật khi không có hợp đồng.

4. **An toàn Nội dung, Văn minh Giải trí & Quyền riêng tư Trẻ em (`Luật Trẻ em` & `Privacy by Design`):**
   - Cấm tuyệt đối mọi tình tiết trẻ nhỏ dễ bắt chước gây nguy hiểm ngoài đời thực (nếm thử nấm rừng/quả dại/lá lạ có độc, nghịch lửa/điện/hóa chất, mẹo dân gian phản y học), cảnh kinh dị máu me hù dọa trước giờ ngủ, và **cấm mê tín dị đoan hù dọa vận hạn** (các chủ đề chòm sao, cung hoàng đạo, con giáp chỉ khai thác dưới lăng kính văn hóa biểu tượng, thần thoại và sắc màu tính cách tích cực).
   - Giữ kiến trúc tối thiểu hóa dữ liệu cá nhân: không ép trẻ em đăng nhập, không bật mã theo dõi định danh quảng cáo (`Google Signals`, `User-ID`, `Remarketing`) nhắm vào người dùng dưới 16 tuổi.

5. **Cổng Điều kiện Pháp lý 2 Chế độ Lưu hành (`Luật Xuất bản` & `NĐ 195/2013/NĐ-CP`, `150/2018/NĐ-CP`):**
   - Khi chưa hoàn tất thủ tục pháp lý xuất bản điện tử, Thư viện bắt buộc vận hành ở *Chế độ Lưu hành Gia đình khép kín* (`noindex`, không thu phí, không quảng bá đại chúng).
   - Trước khi chuyển sang *Chế độ Phát hành Rộng rãi / Thương mại*, bắt buộc hoàn tất: (a) Đăng ký Quyền tác giả & Nhãn hiệu thương hiệu; (b) Ký Hợp đồng liên kết xuất bản điện tử với Nhà xuất bản có chức năng xuất bản điện tử (có Quyết định xuất bản & mã ISBN) và phát hành bản thương mại qua kênh NXB hoặc đối tác phát hành đã có giấy phép; (c) Nếu tự vận hành nền tảng phát hành xuất bản phẩm điện tử độc lập, phải lập doanh nghiệp hợp lệ, dùng tên miền `.vn`, đặt **máy chủ lưu trữ chính tại lãnh thổ Việt Nam**, trang bị chứng thư số, cơ chế DRM, nhân sự CNTT chuyên ngành và được **Cục Xuất bản, In và Phát hành** cấp Giấy xác nhận hoạt động. Tài liệu thực thi chi tiết quy định tại [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./docs/handbook/CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md).

---

## Điều 7. Trợ lý Nhắc việc & Sổ Ghi Nhớ Bền Vững

1. **Ghi sổ, không để trôi theo cuộc trò chuyện:** Mọi đầu việc quan trọng chưa làm ngay, thủ tục pháp lý, quyết định kiến trúc hoặc lời dặn của Chủ thư viện (*"nhớ nhắc tôi"*, *"lưu ý việc này"*, *"để làm sau"*) bắt buộc được Agent ghi ngay vào [SO_NHAC_VIEC_DOI_MO.md](./docs/handbook/SO_NHAC_VIEC_DOI_MO.md) (hoặc `./xuatban nhac-viec --add "..." --priority P0|P1`). Việc đã xong được chuyển sang `[Hoàn tất <ngày>]` (`./xuatban nhac-viec --done NV-XX`).
2. **Chủ động nhắc đúng ngữ cảnh:** Ở lượt đầu của mỗi phiên làm việc mới, hoặc khi bàn về xuất bản, duyệt sách, mở rộng công khai, pháp lý, Agent đọc Sổ Nhắc Việc (hoặc chạy `./xuatban nhac-viec`) và nhắc ngắn gọn 1–3 gạch đầu dòng dưới tiêu đề **`[Nhắc việc Đồi Mơ]`** ở cuối câu trả lời. Không lặp lại ở mọi lượt nhỏ trong cùng một phiên.
3. **Phạm vi:** Sổ chỉ dành cho Chủ thư viện và Agent điều hành Thư viện; Agent xưởng sản xuất bên ngoài không được đọc hay sửa.
4. **Chốt chặn Nhắc Lệnh Nhầm Cửa đối với Sản phẩm Sách của Xưởng (`Chống Sản Xuất Sách Thay Xưởng`):** Khi Chủ thư viện vô tình giao việc sản xuất nội dung của **một bộ sách/tập sách** (viết/dịch bản thảo, vẽ bìa bộ sách/minh họa tập, thu âm `48kHz` tập) ngay trong phiên làm việc của Thư viện, Agent dừng lại nhắc ngay và chỉ xuất phiếu đặt hàng gửi về đúng thư mục Xưởng phụ trách bộ sách đó. Ngược lại, mọi mỹ thuật thuộc giao diện chung của Nền tảng Thư viện (Tranh Cổng, Tranh Sảnh, Tranh 8 Kệ & Mới lên kệ, icon, nhạc hiệu) do chính Agent điều hành Thư viện trực tiếp đảm nhận và tối ưu gọn sạch trên Web.
