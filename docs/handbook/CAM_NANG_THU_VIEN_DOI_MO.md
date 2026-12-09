# CẨM NANG THIẾT KẾ & VẬN HÀNH CHUẨN CUỐI — THƯ VIỆN ĐỒI MƠ

| Thuộc tính | Thông tin định chuẩn |
| :--- | :--- |
| **Định danh chính thức** | **Thư viện Đồi Mơ** — *Thư viện nghe và đọc trước giờ đi ngủ · Copyright © Nancy & Liti* |
| **Định vị chiến lược** | **Audio-First & Bedtime-First** trên nền tảng **Giáo dục Khai phóng, Đời sống Thực hành & Giải trí Lành mạnh (`8–18 tuổi`, trọng tâm `9–15 tuổi`)** |
| **Hệ mỹ thuật cốt lõi** | **Phương án A — Ấn Bản Giấy Cotton (*Botanical Paper Edition* · Dual-Track Art · 6 Quy Luật Vàng Folio `CD_005` & Thực Chứng `CD_013`)** |
| **Kiến trúc danh mục & không gian** | **8 Kệ Toàn Diện (`2×4` / `4×2`) + Kệ Mới lên kệ · `37` Bộ sách (`36` *Sách Đồi Mơ* + `01` *Đồi Mơ Giới thiệu*) · Tủ sách (`/cabinets`) · Giỏ sách tối nay · Định vị 5 Nấc (`LibraryWayfinder`)** |
| **Tài liệu nền tảng** | [GEMINI.md](../../GEMINI.md) (Hiến pháp) · [KIEN_TRUC_TRI_THUC_DOI_MO.md](./KIEN_TRUC_TRI_THUC_DOI_MO.md) · [CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md](./CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md) (`CD_005`) · [CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md](./CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md) (`CD_014`) · [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) · [SO_NHAC_VIEC_DOI_MO.md](./SO_NHAC_VIEC_DOI_MO.md) · [QUY_TRINH_THU_VIEN_DOI_MO.md](./QUY_TRINH_THU_VIEN_DOI_MO.md) · [DAU_NOI_XUONG_SAN_XUAT.md](./DAU_NOI_XUONG_SAN_XUAT.md) · [DAU_NOI_CLOUDFLARE_R2_CDN.md](./DAU_NOI_CLOUDFLARE_R2_CDN.md) |

---

## CHƯƠNG 1. HỆ THẨM MỸ, BẢNG MÀU & HIẾN PHÁP THỊ GIÁC

### 1.1. Bảng màu Chính thức (*Ấn Bản Giấy Cotton — Đạt chuẩn WCAG 2.1 AA*)

Giao diện tự động kích hoạt chế độ **Đêm ấm ru ngủ** trong khung giờ **`19:30 – 05:30`** theo đồng hồ sinh học thiết bị người dùng (và trở về **Giấy cotton ban ngày** từ `05:30 – 19:30`); người đọc luôn có thể chạm biểu tượng Mặt trăng / Mặt trời trên thanh điều hướng để chuyển đổi thủ công. Lựa chọn này được lưu vào bộ nhớ cục bộ theo từng khung giờ (`litibook_theme_window_v3`).

| Token CSS (`globals.css`) | Ban ngày (`05:30–19:30`) | Đêm ấm (`19:30–05:30`) | Tỷ lệ tương phản | Vai trò sử dụng |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F8F5EE` | `#111613` | Nền gốc | Nền giấy cotton mộc / Rừng đêm thẳm tĩnh lặng |
| `--bg-surface` | `#F1ECE1` | `#19201C` | Lớp phụ | Nền ô tìm kiếm, viền nút icon, ô kệ chưa có sách |
| `--bg-elevated` | `#FDFBF6` | `#212A24` | Nổi nhẹ | Thẻ Đang đọc/nghe, danh sách mục lục, `Mini-player`, Khay Wayfinder, Bottom Sheet |
| `--border-hairline` | `#DED7C8` (`1px`) | `#2D3831` (`1px`) | Tinh tế | Đường kẻ chỉ phân tách thanh mảnh, viền khung tranh 3:4 |
| `--text-primary` | `#222923` | `#EFE9DC` | > 13.8:1 | Tiêu đề và văn bản truyện chữ Serif đọc đêm |
| `--text-secondary` | `#666D63` | `#9EA69A` | > 5.1:1 | Phụ đề, tên tác giả, nhãn thời lượng, số tập |
| `--accent-primary` | `#354F3E` *(Rêu Rừng)* | `#89A892` | Nhấn chính | Nút hành động chính (`Bước vào`, `Nghe tiếp`, `Đọc tiếp`, nấc hiện hành) |
| `--accent-warm` | `#9E7B43` *(Đồng Cổ)* | `#D4AC6E` | Điểm xuyết | Thanh tiến độ `2px`, viền nổi bật, chấm đèn kệ sách sáng đèn |
| `--accent-warm-text` | `#7C5C2B` *(> 5.2:1 AA)* | `#D4AC6E` | Chữ Đồng Cổ | Nhãn chữ nhỏ sắc Đồng Cổ (`Mới`, `Đang nghe %`, hẹn giờ ru ngủ) |
| `--accent-berry` | `#9A5144` *(Đất Đỏ)* | `#CE7E6F` | Cảm xúc | Đánh dấu yêu thích (`Bookmark`), cảnh báo nhẹ nhàng |

### 1.2. Hệ màu Nhuộm Màu Nước (Wash Presets) & Mặt Phẳng Giấy Cotton Đồng Nhất

- **4 Preset màu nước ([presets.ts](../../frontend/src/lib/presets.ts)):**
  - `Moss`: Ban ngày `#EAEFE8`, Ban đêm `#17211B` (Dành cho Kệ Thiên nhiên & Vũ trụ).
  - `Ochre`: Ban ngày `#F4ECDD`, Ban đêm `#241E15` (Dành cho Kệ Dòng chảy Nhân loại, Thế giới Hôm nay, Đời sống & Thực hành, Mới lên kệ).
  - `Rosewood`: Ban ngày `#F2E7E3`, Ban đêm `#261A18` (Dành cho Kệ Hiểu mình & Trưởng thành, Giải trí & Kỳ thú).
  - `Lavender`: Ban ngày `#ECEAF1`, Ban đêm `#1E1D27` (Dành cho Kệ Tư duy & Triết học, Văn chương & Nghệ thuật).
  - *Nguyên tắc:* Chỉ dùng nhuộm nhẹ nền phía trên kệ hoặc đầu trang bộ sách, tuyệt đối không dùng làm tem/badge đè lên mặt bìa.
- **Lưới Bìa `3:4` Phẳng Tĩnh Trên Giấy Cotton (0 Thanh Gỗ 3D, 0 Khung Nhũ Đóng Hộp):**
  - Toàn bộ dải sách tại Sảnh (`page.tsx`), Tủ sách (`/cabinets`), từng Kệ (`HallShelfClient.tsx`) và Tất cả bộ sách (`/books`) đặt trực tiếp trên nền giấy cotton phẳng với đường kẻ chỉ mảnh `1px` (`--border-hairline`) — không dùng gờ gỗ giả 3D đổ bóng hay khung viền vàng đóng hộp.
  - Dưới mỗi bìa sách luôn hiển thị thống nhất tên sách kèm 1 dòng trạng thái mảnh (`formatCompactBookStatus` tại [halls.ts](../../frontend/src/lib/halls.ts): `X tập nghe`, `Đã nghe X/Y tập` hoặc `Đang biên tập`) để triệt tiêu hiện tượng bấm hụt kỳ vọng.

### 1.3. Khung Tranh 2/3 Màn Hình Đầu Tiên (`StorybookHeroStage`) & Kế Thừa Ảnh Đầu Trang Tập

- **Bố cục sân khấu tranh:** Chiếm khoảng `~60% – 66%` chiều cao màn hình đầu tiên (`max-h-[58vh]`), giữ trọn vẹn tỷ lệ dọc `3:4` phẳng sạch, bo góc mềm `14px`, viền chỉ mảnh `1px`.
- **Cơ chế kế thừa ảnh đầu trang trên trang Chi tiết Tập (`/episodes/[id]`):** Không bao giờ để đầu trang chi tiết tập bị khuyết khung ảnh. Khi một tập chưa có `episode.coverUrl` riêng, hệ thống tự động kế thừa theo thứ tự ưu tiên: **ảnh bìa riêng của tập** → **tranh minh họa đầu tiên của tập (nếu có)** → **ảnh bìa phần/quyển** → **ảnh bìa mặc định của bộ sách (`book.coverUrl`)**.
- **Phần 1/3 còn lại bên dưới:** Dành cho tiêu đề bộ sách/kệ sách/tập truyện, các nút tương tác chính (`Đọc truyện`, `Nghe audio`) và hé lộ một phần mạch cuộn bên dưới để mời gọi lướt tiếp tự nhiên.
- **Tương tác Lightbox:** Chạm trực tiếp vào tranh mở ngay chế độ xem toàn màn hình (kèm nút thu nhỏ hoặc vuốt đóng), phục vụ trọn vẹn việc thưởng thức tranh mỹ thuật vẽ tay.

### 1.4. Chuẩn Typography Tiếng Việt Tuyệt Đối (`134/134` Ký Tự)

- **Văn bản bài đọc & Tiêu đề:** Sử dụng font `"Lora", Georgia, "Times New Roman", serif` (tích hợp qua `next/font/google` với `subsets: ['vietnamese', 'latin']`). Thân bài đọc cài đặt `18px`, khoảng cách dòng `line-height: 1.82`; tiêu đề giữ `line-height: 1.48`.
- **Thanh điều khiển, Nút bấm & Nhãn số:** Sử dụng `"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif` (bật thuộc tính `tabular-nums` cho đồng hồ và số thứ tự tập).
- **Phòng chống cắt dấu chồng:** Toàn bộ các thẻ tiêu đề và lớp cắt dòng (`.truncate`, `.line-clamp-*`) bắt buộc có đệm dọc an toàn `padding-top: 1px; padding-bottom: 2px; line-height: 1.48` để không bao giờ bị xén các dấu mũ chồng tiếng Việt (`Ấ, Ề, Ổ, Ứ, ệ, ộ, ợ`).
- **Danh sách cấm tuyệt đối:** Cấm dùng các phông thiếu 24 ký tự nguyên âm có móc tiếng Việt (`ơ, ư`) như `Iowan Old Style`, `Charter`, `Athelas`, `Hoefler Text`, `Palatino`.

### 1.5. Bộ Kỷ Luật "5 Tuyệt Đối Không"

1. **0 emoji hệ điều hành** trên toàn bộ các trang (thay thế 100% bằng hệ thống SVG nét mảnh `1.4px` đơn sắc trong [Icons.tsx](../../frontend/src/components/ui/Icons.tsx)).
2. **0 tem, nhãn, nút phát đè lên mặt tranh bìa `3:4`**.
3. **0 chi tiết *"Kỷ vật trong túi da"*, *"Ghi chú cuối tập"*, `EndNoteBox` hay thẻ đúc kết bài học cuối trang đọc**.
4. **0 hộp chú thích (`caption`) dưới tranh minh họa** trong bài đọc (cuộn hết tranh là nối tiếp ngay sang chữ, tạo cảm giác lật giở trang sách in).
5. **0 thanh Bottom Tab Bar, Floating Action Button (`+`), màu tím Indigo/Neon hay các thành phần Dashboard / Gamification tính điểm**.

---

## CHƯƠNG 2. HỆ THỐNG ĐỊNH VỊ KHÔNG GIAN NGỮ CẢNH THỰC (`LIBRARY WAYFINDER`)

Để bạn đọc nhỏ tuổi và cha mẹ không bao giờ bị lạc hoặc bấm nhầm vào các nút cấp con giả định, thanh định vị [LibraryWayfinder.tsx](../../frontend/src/components/layout/LibraryWayfinder.tsx) vận hành theo nguyên tắc **Điều hướng Ngữ cảnh Thực chứng**:

```
Cấp gốc: [Sảnh] / [Tủ sách]
Đi sâu : [Sảnh] / [Tủ sách] / [Tên Kệ đang mở] / [Tên Bộ đang mở] / [Tập XX]
```

### 2.1. Cấu trúc và Vị trí Hiện diện

- **Thanh đỉnh dính cố định & Khung Desktop thoáng `1040px`:** Luôn nổi ở đầu trang khi cuộn bài dài; khung nội dung mở thoáng `max-w-[480px] md:max-w-[1040px]` không viền dọc đóng hộp ([AppShell.tsx](../../frontend/src/components/layout/AppShell.tsx)), hệ icon trên Masthead dùng nét mảnh `1.7` đồng điệu với thân trang.
- **Không chiếm chỗ nút `CỔNG` thường trực & Không nhảy mù:** Ở cấp gốc chỉ hiển thị **`Sảnh / Tủ sách`** (lối *Ra Cổng Đồi Mơ* đặt gọn trong khay mở nhanh `Sảnh ▾`); chỉ khi người dùng thực sự mở vào Kệ, Bộ hoặc Tập thì các nấc cha – con thật mới nối tiếp trên thanh định vị.
- **Luồng "1 chạm nghe tiếp" buổi tối:** Tại Sảnh chính (và ngay trên Cổng khi thiết bị có lịch sử nghe), thanh *Nghe tiếp 1 chạm* hiển thị sẵn tên tập đang dở cùng nút **`[▶]`** phát ngay mà không cần bấm xổ 2 tầng.
- **Phân tách rạch ròi 2 không gian duyệt danh mục & 2 tiện ích cá nhân:**
  - **Trang `Tủ sách` (`/cabinets`, mục `Tủ sách` trên Wayfinder):** Trưng bày toàn cảnh `8` dải Kệ phẳng thoáng trên nền giấy cotton ngăn bằng kẻ chỉ mảnh `1px` (`8 kệ · 37 bộ`), đầu trang tinh giản 1 dòng tiêu đề cùng 1 thanh lọc mảnh (`Tất cả · Đã có tập · Đang biên tập`), bày trọn bộ bìa `3:4` (`3 cột` Mobile / `5–6 cột` Desktop).
  - **Trang `Tất cả bộ sách` (`/books`) & Ngăn `Tìm kiếm` (`SearchAndSavedSheet.tsx`):** Đồng bộ đầy đủ bộ lọc 2 tuyến (**Sách Đồi Mơ** `36` bộ · **Đồi Mơ Giới thiệu** `01` bộ), bộ lọc độ tuổi và lọc *Đã có Audio*.
  - **Ngăn `Giỏ sách tối nay` (`TonightBasketSheet.tsx`):** Mở riêng qua **icon Giỏ sách** trên Header (0 bày bừa lên Sảnh chính), cho phép xếp tối đa `5` tập nghe liền mạch xuyên bộ sách trong tối đó, hiển thị trọn vẹn tên tập + tên cuốn sách, nút đổi thứ tự `↑/↓` và tự làm mới ngầm sau `05:30` sáng.
  - **Ngăn `Đã lưu` (`Bookmark`) & Trang `Lưu trữ` (`/saved`):** Lưu giữ lâu dài cả cấp **Bộ sách** (`litibook_saved_books_v1`) lẫn **Tập lẻ** (`litibook_favorites_v1`).
- **Tích hợp bên trong Trình phát Ru ngủ (`AppShell.tsx`):** Khi kéo mở trình phát toàn màn hình (`FullScreenPlayerDrawer`), Wayfinder hiển thị gọn gàng ngay dưới thanh đóng kéo, cho phép người nghe vừa nghe audio vừa chuyển nhanh về Kệ, Bộ sách hoặc Sảnh mà không cần đóng trình phát (tự động khóa khi bật chế độ *Khóa trẻ em*).
- **Nấc hiện hành & Lối thoát 1 chạm:**
  - Nấc đang đứng hiển thị màu rêu trầm `--accent-primary`, chữ đậm `font-semibold`.
  - Ở trang đọc tập (`/episodes/[id]`), `LibraryWayfinder` bật chế độ `variant="reader"` hiển thị trực tiếp lối thoát 1 chạm **`← [Tên bộ sách] / Trang chủ / Tập XX`** đúng Điều 1.5 `GEMINI.md` (vẫn giữ nút mở khay chọn tập nhanh ngay tại `Tập XX`).
  - Các nấc trước đó đóng vai trò đường dẫn lùi cấp nhanh (`← Kệ`, `← Bộ sách`).
  - Nút mũi tên mở khay (`ChevronDownIcon`) cho phép mở khay chuyển đổi không gian thông minh.

### 2.2. Khay Chuyển Đổi Không Gian Thông Minh (`Wayfinder Tray`)

Khi chạm vào biểu tượng chuyển nấc hoặc tên nấc, khay thả nổi mềm mại xuất hiện:
1. **Chuyển nhanh giữa 9 Kệ sách (`Mới lên kệ` + 8 Kệ chủ đề cân đối):** Hiển thị danh sách các Kệ sách kèm chấm đèn ấm (kệ đã có sách thắp đèn sáng, kệ chưa có sách hiển thị mộc mạc).
2. **Chuyển nhanh giữa các Tập trong Bộ:** Liệt kê danh sách tập, đánh dấu rõ tập đang đọc/nghe dở và tập hiện tại.
3. **Các lối rẽ tiện ích:** Nút mở nhanh *Tủ sách đầy đủ*, *Tập đã lưu* hoặc *Quay ra Cổng Đồi Mơ*.
4. **Cơ chế đóng tự động an toàn:** Tự động khép lại khi bấm phím `Esc`, khi chuyển trang (URL thay đổi), hoặc khi chạm ra vùng ngoài khay.

---

## CHƯƠNG 3. CẨM NANG NGÔN NGỮ TỰ NHIÊN ("KHÔNG KHẨU HIỆU")

Bạn đọc thiếu nhi và gia đình tìm đến thư viện để đón nhận sự bình yên trước giờ ngủ. Mọi thông điệp và câu chữ phải mộc mạc, tĩnh tại, chuẩn tiếng Việt và triệt tiêu mọi biểu hiện văn mẫu, kịch hóa:

| Vị trí giao diện | Chuẩn Ngôn Ngữ Tự Nhiên (Đang áp dụng) | Dạng Khẩu Hiệu / Kịch Hóa (Cấm dùng) |
| :--- | :--- | :--- |
| **Màn hình Cổng** | Tên: `Thư viện Đồi Mơ`<br/>Phụ đề: `Sách đọc và nghe trước giờ ngủ`<br/>Nút: `Bước vào →` | `"ĐÊM ĐÈN LỒNG · GIỜ ĐỌC TRƯỚC KHI NGỦ"`<br/>`"Ánh đèn lồng đã thắp, mời bạn nhỏ đẩy nhẹ cánh cửa gỗ..."` |
| **Header Sảnh** | `Thư viện Đồi Mơ` / `Sảnh sách` | `"Chào buổi tối ấm áp tại Thư viện Đồi Mơ"` |
| **Khối Đang mở** | `Đang đọc` · `Đang nghe` · `Tập tiếp theo` | `"Bàn sách đang kẹp dở đêm qua"` / `"Hành trình kỳ thú của bé"` |
| **Phân loại Kệ** | Dùng từ `Kệ` (`Kệ Khoa học & Tự nhiên`, `Kệ Văn học`...) | Đánh số La Mã `GIAN I..VI`, gắn khẩu hiệu `"Nơi ươm mầm tri thức tương lai"` |
| **Mô tả Kệ** | Tả cảnh thực (`"Cây cỏ, muông thú, bầu trời và thế giới tự nhiên."`) | Thuyết giáo đạo đức (`"Giúp các con rèn luyện nhân cách và nuôi dưỡng tâm hồn cao đẹp"`) |
| **Hàng Kệ Trống** | Để khoảng trống tự nhiên, chỉ ghi: `Chưa có sách trên kệ này.` | Vẽ viền nét đứt `"Sách tiếp theo đang được sắp lên kệ..."` hoặc `"Rút sách mở mục lục →"` |
| **Hẹn giờ Audio** | `Hết tập dừng êm` · `15 phút` · `30 phút` · `Liên tiếp` | `"Chế độ ru bé ngủ ngon không giật mình"` |

---

## CHƯƠNG 4. BẢNG QUY HOẠCH 8 KỆ TOÀN DIỆN (+ MỚI LÊN KỆ) & TIÊU CHUẨN MEDIA `DUAL-TRACK`

### 4.1. Bảng Tra Cứu Kệ Sách Chính thức ([halls.ts](../../frontend/src/lib/halls.ts))

| `slug` (URL `/halls/[slug]`) | Tên đầy đủ trên Kệ | Tên ngắn tại Wayfinder & Sảnh | Preset màu | Trọng tâm nội dung & Dòng chủ lực (`8–18 tuổi`) |
| :--- | :--- | :--- | :--- | :--- |
| `moi-len-ke` | Kệ Mới lên kệ | Mới lên kệ | `ochre` | Bộ sách và tập nghe vừa phát hành / cập nhật gần nhất |
| `thien-nhien-vu-tru` | Kệ Thiên nhiên & Vũ trụ | Thiên nhiên & Vũ trụ | `moss` | Vũ trụ, Trái Đất, muôn loài, khám phá khoa học (`I.1` – `I.4`) |
| `dong-chay-nhan-loai` | Kệ Dòng chảy Nhân loại | Dòng chảy Nhân loại | `ochre` | Văn minh khảo cổ, bước ngoặt lịch sử, Đất Việt, người mở đường (`II.1` – `II.5`) |
| `the-gioi-hom-nay` | Kệ Thế giới Hôm nay | Thế giới Hôm nay | `ochre` | Thế giới số & AI, kinh tế đời thường, luật lệ công dân, nghề nghiệp (`III.1` – `III.4`) |
| `hieu-minh-truong-thanh` | Kệ Hiểu mình & Trưởng thành | Hiểu mình & Trưởng thành | `rosewood` | Cơ thể & giấc ngủ, nội tâm, tình bạn & gia đình, tự học sâu (`IV.1` – `IV.4`) |
| `doi-song-thuc-hanh` | Kệ Đời sống & Thực hành | Đời sống & Thực hành | `ochre` | Ẩm thực & góc bếp, thủ công & không gian sống, an toàn sinh tồn, thể thao (`V.1` – `V.4`) |
| `tu-duy-triet-hoc` | Kệ Tư duy & Triết học | Tư duy & Triết học | `lavender` | Câu hỏi lớn nhân sinh, tư duy phản biện, xác suất & vẻ đẹp toán học (`VI.1` – `VI.3`) |
| `van-chuong-nghe-thuat` | Kệ Văn chương & Nghệ thuật | Văn chương & Nghệ thuật | `lavender` | Thần thoại, kinh điển, hư cấu Đồi Mơ, vẻ đẹp tiếng Việt, âm nhạc & cái đẹp (`VII.1` – `VII.5`) |
| `giai-tri-ky-thu` | Kệ Giải trí & Kỳ thú | Giải trí & Kỳ thú | `rosewood` | Chuyện cười thông minh, trinh thám suy luận, chòm sao văn hóa, chuyện lạ có thật (`VIII.1` – `VIII.4`) |

> **Cơ chế Ánh xạ Liên Ngành & Tương Thích Ngược:** Hệ thống phân kệ tự động dựa trên `knowledgeMeta.primaryLine` / `secondaryLines` kết hợp cú pháp giao thoa `genreTag` (`A + B`), đồng thời tự động chuyển hướng mọi đường dẫn kệ thế hệ cũ (`khoa-hoc-tu-nhien`, `vuon-tri-tue`, `co-the-ban-se-thich`...) về đúng Kệ v3.0 tương ứng.

### 4.2. Tiêu Chuẩn Kỹ Thuật Media (`Dual-Track` & Tự động Nén Cổng Vào)

- **Nguyên tắc Bảo toàn Bản gốc In ấn tại Xưởng — Tự động Tối ưu Bản Web tại Thư viện:**
  - Tại thư mục gốc của từng xưởng sản xuất sách bên ngoài, tệp hình ảnh luôn giữ nguyên độ phân giải và chất lượng chuẩn sản xuất sách in (`300 DPI`, dung lượng nguồn chấp nhận `≤ 25 MB`/ảnh).
  - Chỉ khi đẩy qua Cửa Kiểm Soát vào Thư viện (`./guibai`, `./xuatban push`, `/api/submissions/upload`), hệ thống Thư viện ([web_image_optimizer.py](../../scripts/web_image_optimizer.py) & [imageOptimizer.ts](../../backend/src/lib/imageOptimizer.ts)) mới tự động sinh bản sao chuẩn Web (`≤ 1200 × 1600 px`, `JPEG quality 84`, `~280–450 KB`) mà **không làm thay đổi tệp gốc của xưởng**.
- **Tranh Bìa & Minh Họa 2 Chế độ (`Dual-Track Studio Art` · `CD_005` & `CD_013`):**
  - Tỷ lệ bắt buộc: Khổ dọc **`3:4`**, bìa phẳng sạch, không viền khung nhân tạo, không gắn tem/chữ/nút phát đè góc; hỗ trợ chọn điểm căn `top / center / bottom`. Toàn bộ `37/37` bìa bộ sách tuân thủ **Công thức 6 Quy Luật Vàng Bìa Quốc Tế (`The Folio–Đồi Mơ 6 Golden Laws` · `CD_005`)** và **Quy tắc Tạo hình Thực chứng & 5 Vùng Cấm Thị Giác (`CD_013`)** (chi tiết tại [CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md](./CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md)).
  - *Track A (Đồng thoại nhỏ tuổi):* `01` bìa + `6–8` tranh theo Khuôn mẫu B (*Chiếc Kén Hữu Cơ & Giao Cảm Cận Cảnh `25–50 cm`*), bút sắt mảnh `0.05mm` & màu nước thực vật không ám vàng.
  - *Track B (Sách nghe Khai phóng, Đời sống, Văn chương & Giải trí `9–18 tuổi`):* Ưu tiên `Audio-First` — bắt buộc `01` tranh bìa `3:4` chuẩn ấn bản sưu tầm Folio (4 lớp `Repoussoir` + hòa sắc khoáng chất `85/15 Chiaroscuro` đọc rõ ở `105×140 px`) + tùy chọn `0–3` tranh chọn lọc cùng đẳng cấp (không ép vẽ `6–8` tranh cơ học).
  - Hiển thị trong mạch đọc: `max-h-[68dvh]`, `object-contain`, **0 hộp chú thích `caption`**, tự mở thanh chuyển `[Đọc truyện | Xem tranh]` khi tập có `≥ 2` tranh.
- **Tệp Âm Thanh Chuẩn Studio (`Audio-First · VieNeu-TTS v3 Turbo 1.0x`) & Nhạc Hiệu Đồi Mơ:**
  - Định dạng bản thu tập: `MP3` hoặc `M4A` chuẩn `48kHz` (`Apache-2.0`), tốc độ gốc tự nhiên `1.0x` (0 kéo DSP, điều phối nhịp nghỉ qua Skill `dao-dien-phong-thu-sach-noi`), bitrate `128kbps – 192kbps`, âm lượng êm, hạ âm mượt cuối bài, dung lượng `≤ 60 MB`/bản thu.
  - **Nhạc hiệu Đồi Mơ (`public/audio/branding/nhac_hieu_doi_mo_48kHz.mp3`):** Đoạn nhạc hiệu thuần nhạc cụ không lời `7.50 giây · 48kHz Stereo` (`Fmaj9`: đàn hạc dây ruột + dương cầm búa nỉ + hộp nhạc gỗ sồi, độ lớn `-22.50 dBFS` RMS êm hơn giọng đọc `-20.5 dBFS`, khoảng thở tĩnh `0.40 giây` cuối) phát mở màn thông minh trước phiên nghe buổi tối.
  - Phân phối: Tương thích kép `public/audio/[slug]/` và **Cloudflare R2 CDN** (`0 USD` phí băng thông egress, hỗ trợ `HTTP 206 Partial Content` trên iOS Safari — xem [DAU_NOI_CLOUDFLARE_R2_CDN.md](./DAU_NOI_CLOUDFLARE_R2_CDN.md)).

---

## CHƯƠNG 5. SỔ TAY VẬN HÀNH KỸ THUẬT & KHẮC PHỤC SỰ CỐ

### 5.1. Danh Mục Khóa Lưu Trữ Cục Bộ (Client Storage Keys)

| Tên khóa | Phạm vi lưu | Mục đích sử dụng |
| :--- | :--- | :--- |
| `litibook_gate_session_v1` | `sessionStorage` | Ghi nhận trạng thái mở/đóng Cổng Đồi Mơ trong phiên (mặc định mở thẳng Sảnh SSR `hasPassedGate = true` theo Điều 2.1 `GEMINI.md`, chỉ ra Cổng khi người nghe chủ động bấm `CỔNG` / `Ra Cổng`). |
| `litibook_session_audience_v2` | `sessionStorage` | Đồng bộ bộ lọc biên độ tuổi (`Tất cả · Khởi mở 8–11 · Suy tưởng 12–18`) trong phiên đọc trên `/`, `/halls/[slug]`, `/books` (tự động đưa về `Tất cả` nếu Kệ đang mở không có sách thuộc nhóm tuổi đã chọn ở trang trước; riêng `/cabinets` luôn hiển thị trọn `37` bộ). |
| `litibook_theme_window_v3` | `localStorage` | Lưu trữ trạng thái Sáng/Đêm thủ công tương ứng với từng khung giờ sinh học. |
| `litibook_tonight_basket_v1` | `localStorage` | Hàng đợi **Giỏ sách tối nay** (tối đa `5` tập nghe liền mạch xuyên bộ sách, tự làm mới ngầm sau `05:30` sáng). |
| `litibook_saved_books_v1` | `localStorage` | Mảng ID các bộ sách được bạn đọc đánh dấu lưu lâu dài trong ngăn `Đã lưu`. |
| `litibook_favorites_v1` | `localStorage` | Mảng chứa danh sách ID các tập truyện lẻ được đánh dấu yêu thích (Bookmark). |
| `litibook_jingle_enabled_v1` | `localStorage` | Trạng thái bật/tắt phát **Nhạc hiệu Đồi Mơ** (`7.50s · 48kHz`) mở đầu phiên nghe. |
| `litibook_progress_v1` | `localStorage` | Lưu trữ tiến độ nghe (số giây) theo từng tập và phiên bản tệp âm thanh (`trackUpdatedAt`). |
| `litibook_reading_progress_v1` | `localStorage` | Lưu trữ tiến độ cuộn trang đọc chữ (tự động đánh dấu hoàn thành khi cuộn đạt `≥ 92%`). |
| `litibook_preferred_voice_v1` | `localStorage` | Giọng đọc ưa thích được lựa chọn gần nhất (ví dụ `female_my_duyen`, `male_thien_tam_duc`). |
| `litibook_opened_episodes_v1` | `localStorage` | Danh sách các tập đã được mở nhằm tự động gỡ bỏ nhãn `Mới` trên kệ. |
| `litibook_reader_fontsize_v1` | `localStorage` | Cỡ chữ đọc được tùy chỉnh (`16px – 22px`, mặc định chuẩn là `18px`). |

### 5.2. Các Kỹ Thuật Đặc Thù Đã Khóa Chuẩn

- **Khử Hiện Tượng Giật Tiếng Trên iOS Safari (`GainNode` Web Audio):**
  - Trình duyệt iOS Safari thường gây giật âm thanh hoặc không hỗ trợ chỉnh thuộc tính `audio.volume` trực tiếp. Hệ thống vận hành cầu nối `AudioContext` + `GainNode` để thực hiện quá trình hạ dần âm lượng (Fade-out) trong `8 giây` cuối một cách êm ái trước khi dừng hẳn.
- **Hỗ trợ Deep-Link Không Bị Văng Cổng:**
  - Khi người dùng bấm vào đường dẫn chia sẻ trực tiếp (ví dụ `/books/lim-va-me-vacci` hoặc `/episodes/ep-01`), hệ thống tự động xác lập `hasPassedGate = true` để đưa bạn đọc vào thẳng nội dung, không bắt quay lại màn hình Cổng.
- **Kiểm tra, Kiểm toán & Xuất Bản Hệ Thống (2 Dịch vụ Độc lập):**
  - Kiểm tra tính toàn vẹn kiểu dữ liệu, đóng gói riêng từng dịch vụ và chạy kiểm toán chống quá tải:
    ```bash
    cd backend && pnpm run typecheck && pnpm run build
    cd frontend && pnpm run typecheck && pnpm run build
    ./xuatban audit
    ```
  - Hệ thống hoạt động ở chế độ Dual-Engine: ưu tiên đọc PostgreSQL Supabase & đẩy thẳng Media lên **Cloudflare R2** khi có biến môi trường `R2_*` trong `backend/.env`; tự động dự phòng đọc `data/library_db.json` (kèm van sao lưu xoay vòng tối đa `5` bản tại `data/backups/`) khi chạy cục bộ.

---

## CHƯƠNG 6. CỬA KIỂM SOÁT XƯỞNG NGOÀI & ĐỒNG BỘ CẬP NHẬT THEO BỘ SÁCH

Tuân thủ **Điều 5 [GEMINI.md](../../GEMINI.md)**, Thư viện vận hành **Cửa Kiểm Soát Biên Giới 1 Chiều (*Zero-Trust Studio Airlock*)** để tiếp nhận thành phẩm mới và đồng bộ các bản sửa đổi từ các dự án sáng tác / sản xuất sách nói bên ngoài mà không bao giờ làm xáo trộn Thư viện.

### 6.1. Phân tách Quyền hạn & Thẻ Sở hữu Dự án (`Studio Token`)

- **Cửa 1 chiều (`/api/submissions`):** Các dự án ngoài chỉ được gửi thành phẩm qua lệnh `./guibai` ([gui_thanh_pham.py](../../scripts/gui_thanh_pham.py)) hoặc thả vào `_inbox/` ([watch_inbox.py](../../scripts/watch_inbox.py)) kèm `SUBMIT_API_KEY`. Mọi yêu cầu mang khóa gửi bài gọi vào `/api/admin/*` đều bị chặn **`403 Forbidden`**.
- **Thẻ Dự Án theo Bộ sách (`StudioBinding`):** Mỗi bộ sách gắn với một `Studio Token` riêng (`x-studio-token`), chỉ lưu mã băm `SHA-256` trong DB. Dự án A chỉ được cập nhật thành phẩm của bộ sách A (Audio, tranh minh họa, văn bản), bị chặn `403` nếu đụng sang bộ sách B và luôn bảo toàn 100% các thiết lập của Chủ thư viện (Kệ gợi ý, `genreTag`, `themePreset`, `sortOrder`).

### 6.2. Buồng Khử Trùng Đa Tầng, Cổng Mỹ Thuật Folio (`CD_005`), Thực Chứng (`CD_013`) & Kiểm Duyệt Xuất Bản Kép (`CD_014`)

1. Kiểm tra toàn vẹn Hiến pháp `GEMINI.md` (`verifyConstitutionIntegrity`).
2. Kiểm tra chữ ký nhị phân thật (`Magic Bytes`) của âm thanh và hình ảnh, từ chối tệp giả mạo.
3. **Cổng Chặn Cứng Mỹ Thuật Folio (`CD_005` — [folio_cover_gate.py](../../scripts/folio_cover_gate.py)) & Tạo Hình Thực Chứng (`CD_013`):** Kiểm định định lượng mật độ nét khắc `0.05mm`, tương phản `Chiaroscuro` ở `105×140 px`, chặn viền trắng lỗi / cầu vồng neon / ám vàng `sepia`; đối với tranh có hiện vật, cổ vật, di tích hay loài sinh vật thật, bắt buộc có ảnh tư liệu gốc chuẩn bảo tàng/SGK trong `minh_hoa/tu_lieu_goc/` và vượt qua 5 vùng cấm thị giác.
4. Khóa ngăn tệp (`Path Jail`): chỉ cho phép lưu vào `public/audio/<bookSlug>/` và `public/images/episodes/<bookSlug>/<episodeCode>/`, tự gắn hậu tố `SHA-8` khi nội dung nhị phân thay đổi để phá cache CDN trên web và không làm hỏng bản đang phát.
5. Tẩy sạch **100% biểu tượng emoji hệ điều hành** ở tiêu đề, tóm tắt và văn bản.
6. Bóc bỏ *"Kỷ vật trong túi da"*, ghi chú cuối tập, bài học rút ra, câu chào kết phát thanh viên và chú thích `caption` dưới ảnh.
7. Chuẩn hóa Unicode `NFC` (`134/134` dấu tiếng Việt) và tự đan tranh `3:4` nếu bản chữ chưa chèn ảnh.
8. **Kiểm duyệt Xuất bản Kép Phân Tầng (`CD_014` — [CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md](./CAM_NANG_KIEM_DUYET_XUAT_BAN_VA_CONG_GAC_DOI_MO.md)):** Thẩm định 6 trụ cột NXB trên bản `.docx` tại `BAN_DUYET_DOI_MO` trước khi thu âm `48kHz`, kết hợp chốt chặn `< 15ms` phân luồng **Cờ Đỏ (`400 Hard-Block`)** / **Cờ Vàng (rẽ vào Hàng đợi `/admin`)** và đối soát độ khớp văn bản `.docx` `>= 98%`.

### 6.3. Hai Chế độ Vận hành `Demo ↔ Công khai` & Khóa Bất biến Hiến pháp

- **Giai đoạn Demo (`auto_publish`):** Thành phẩm mới hoặc bản cập nhật hợp lệ (cách đọc, tranh, chữ) được cập nhật trực tiếp tại chỗ (`in-place`) và tự đồng bộ an toàn lên Vercel Cloud (`cloudSync.ts`).
- **Giai đoạn Công khai (`review_draft`):** Tập mới hoặc bản cập nhật của tập đang công khai được giữ trong **Hàng đợi Xét duyệt** (`pendingRevisions` / `draft`) trên `/admin` (tập đang phát trên web vẫn giữ nguyên) để Chủ thư viện bấm **`Duyệt cập nhật`** / **`Duyệt lên kệ`** hoặc **`Hủy cập nhật`** / **`Từ chối`**.
- **Khóa bất biến `GEMINI.md`:** Chủ thư viện dùng `./xuatban lock-constitution` (`chflags uchg GEMINI.md`) để khóa tệp Hiến pháp ở mức hệ điều hành macOS (chi tiết xem tại [DAU_NOI_XUONG_SAN_XUAT.md](./DAU_NOI_XUONG_SAN_XUAT.md)).
