# KẾ HOẠCH CHIẾN LƯỢC & TIẾN ĐỘ TRIỂN KHAI: "LẤP ĐẦY NGANG 41 BỘ SÁCH (`3 TẬP MẪU SHOWCASE / BỘ`)" & LỘ TRÌNH THU PHÍ ĐỘC GIẢ (`v4.0`)

---

## PHẦN 1. PHÂN TÍCH CHIẾN LƯỢC: VÌ SAO HƯỚNG ĐI CỦA BẠN CỰC KỲ SẮC BÉN?

Chiến lược **không làm cuốn chiếu dọc từng bộ đến hết rồi mới sang bộ khác**, mà chuyển sang **lấp đầy theo chiều ngang (`Horizontal Round-Robin` — 41/41 bộ đều có tối thiểu `03` tập chuẩn mực mở màn)** giải quyết trúng **4 bài toán sống còn** của một nền tảng thư viện thu phí:

1. **Hiệu ứng thị giác "Thư viện Đồ Sộ & Đầy Sức Sống" ngay từ cú chạm đầu tiên:**
   - Khi phụ huynh và học sinh bước vào Sảnh chính và bấm vào bất kỳ Kệ nào trong **8 Kệ · 30 Dòng · 41 Bộ sách**, **100% bộ sách đều có tranh bìa `3:4` sang trọng, đều mở ra nghe được ngay và đều có sẵn thực đơn đề cương 12–21 tập phía dưới**. Dòng chữ *"Đang biên tập"* dưới tên bộ sách biến mất hoàn toàn khỏi mặt Sảnh!
2. **Thiết kế hoàn hảo cho Phễu Chuyển Đổi Thu Phí (`3-Episode Free Showcase Paywall`):**
   - Trong ngành xuất bản sách nói & podcast giáo dục quốc tế (*Wondery+, Audible Originals, Curio, Pinna*), **`03` tập mở đầu miễn phí** là "con số vàng":
     - *Tập 01:* Gây ấn tượng tức thì ("Chà, giọng kể và góc nhìn cuốn quá!").
     - *Tập 02:* Khẳng định chất lượng đồng đều, không phải ăn may 1 tập.
     - *Tập 03:* Hình thành **thói quen nghi thức buổi tối** — đúng lúc trẻ và phụ huynh gắn bó với bộ sách thì gặp dải ngăn tinh tế từ **Tập 04 trở đi dành cho Thẻ Thành Viên Đồi Mơ**.
   - Với `41 bộ × 3 tập = 123 tập Showcase` (cộng sẵn `40` tập vượt khung của *Lim & Vacci* và *Tiểu Hạt Dẻ* = **`~163 tập`**), kho miễn phí đủ hào phóng để đại chúng yêu mến, đồng thời mở ra **`>550` tập phía sau** làm động lực đăng ký trả phí cực lớn.
3. **Đo đúng nhu cầu thật trước khi đổ vốn sản xuất sâu (`Zero Wasted Capital & Token`):**
   - Khi cả 41 bộ đều đứng bình đẳng trên kệ với `3` tập mẫu chuẩn mực, bộ nào có tỷ lệ **nghe trọn Tập 03** và bấm nút **`Quan tâm` (`NV-09`)** ở Tập 04 cao nhất chính là "mỏ vàng" thật sự để bạn ưu tiên sản xuất Tập `04 -> 12` khi mở thu phí. Không bao giờ lo tốn token sản xuất 15 tập cho một bộ ít người nghe!
4. **Rà soát rủi ro bản quyền phát hiện sẵn từ dữ liệu để tránh lỗi khi ra đại chúng:**
   - Qua kiểm tra trực tiếp `720` tập dự kiến trong [library_db.json](file:///Users/mac/Desktop/THU%CC%9B%20VIE%CC%A3%CC%82N%20DU%CC%9B%C6%A0%CC%81I%20GO%CC%82%CC%81C%20CA%CC%82Y%20SO%CC%82%CC%80I/data/library_db.json), tại bộ **#34. Tuyển Tập Truyện Ngắn Kinh Điển** (`den-khuya-doc-truyen-kinh-dien`), Tập `[03]` đang để dự kiến là *"Tôi Đi Học (Thanh Tịnh)"*. Nhà văn **Thanh Tịnh mất năm `1988`** (chưa hết 50 năm bảo hộ theo Luật SHTT Việt Nam — bảo hộ đến hết `31/12/2038`, đúng cảnh báo tại mục `5.3` [KIEN_TRUC_TRI_THUC_DOI_MO.md](file:///Users/mac/Desktop/THU%CC%9B%20VIE%CC%A3%CC%82N%20DU%CC%9B%C6%A0%CC%81I%20GO%CC%82%CC%81C%20CA%CC%82Y%20SO%CC%82%CC%80I/docs/handbook/KIEN_TRUC_TRI_THUC_DOI_MO.md)). Khi sản xuất Tập 03 của bộ `#34`, chúng ta sẽ **thay ngay bằng một kiệt tác *Public Domain* 100%** (như *O. Henry — Chiếc lá cuối cùng*, *Oscar Wilde — Hoàng tử Hạnh phúc* hoặc *Tagore*) để bộ 3 tập Showcase sạch bản quyền tuyệt đối khi tiến tới thu phí!

---

## PHẦN 2. BÀI TOÁN KHỐI LƯỢNG THỰC TẾ ĐỂ LẤP ĐẦY `41/41` BỘ SÁCH (`TỐI THIỂU 3 TẬP/BỘ`)

Đối soát chính xác từng bộ trong `data/library_db.json` tối `07/12/2026`:

| Phân nhóm 41 Bộ sách | Số bộ | Hiện có trên Kệ | Số tập cần làm thêm để đạt **Vòng 1 (`>= 1` tập/bộ — 0 bộ rỗng)** | Số tập cần làm thêm tiếp để cán đích **Vòng 3 (`>= 3` tập chuẩn/bộ)** |
| :--- | :-: | :--- | :-: | :-: |
| **1. Đã hoàn thành mốc `>= 3` tập Audio** (*Lim & Vacci* `21`, *Tiểu Hạt Dẻ* `23`, *1001 Chuyện Để Nghĩ* `3`) | **03 bộ** | `47` tập (`46` Audio) | **`0` tập** | **`0` tập** *(chỉ thu bù 1 Audio lẻ của Tiểu Hạt Dẻ)* |
| **2. Đã có `1` tập Audio chính thức + `1` Lời mở đầu chữ** (*Giải Mã Văn Minh*, *Khúc Quanh Lịch Sử*) | **02 bộ** | `4` tập (`2` Audio) | **`0` tập** *(đã sáng đèn)* | **`+4` tập** *(trong đó `VM-02` Lưỡng Hà đã nằm sẵn trên Bàn Duyệt!)* |
| **3. Đã có sẵn `3` bản thảo nháp 3 vòng điểm mù trong xưởng** (*GU. — Thời Trang & Phong Cách*) | **01 bộ** | `0` tập *(chờ duyệt Lô 01)* | **`+1` chương** *(đã có trên Bàn Duyệt `GU-01`)* | **`+2` chương** *(đã có sẵn trên Bàn Duyệt `GU-07`, `GU-21`!)* |
| **4. Đã có `Tập 00` chữ trên kệ + `1` bản nháp kế thừa Lớp 6 trong xưởng** (*Mật Mã Hành Tinh Sống*, *Thế Giới Vi Mô*, *Thanh Âm Sắc Màu*) | **03 bộ** | `3` tập `00` *(chưa thu Audio)* | **`+3` tập `01`** *(nâng cấp nhanh từ 3 bản nháp sẵn có)* | **`+6` tập** (`Tập 02, 03` cho mỗi bộ) |
| **5. Các bộ đang `0` tập trên kệ** (`5` bộ đã có bìa `3:4` + `27` bộ mới khởi tạo `v3.1`) | **32 bộ** | `0` tập | **`+32` tập `01`** *(Mỗi bộ đúng 1 Tập Mở Màn)* | **`+64` tập** (`32` Tập `02` + `32` Tập `03`) |
| **TỔNG CỘNG TOÀN CHIẾN DỊCH** | **41 bộ** | **`54` tập** | **`35` tập mới** *(+ `GU-01` có sẵn)* | **`+73` tập mới** *(+ `VM-02, GU-07, GU-21` có sẵn)* |

> [!TIP]
> **Con số tổng kết rất gọn và rõ ràng:**
> - Để **xóa sổ 100% bộ sách trống** trên toàn bộ 8 Kệ (mỗi bộ đều có ít nhất `1` tập mở màn phát ngay + đủ `41/41` tranh bìa `3:4`): Chỉ cần duyệt & xuất bản **đúng `35` tập mới** (cộng `GU-01` đã nằm sẵn trên Bàn Duyệt).
> - Để **cán đích trọn vẹn `41/41` bộ sách đều có đủ Bộ Ba Tập Mẫu (`3` tập Showcase/bộ)**: Chỉ cần làm thêm **`36` Tập `02`** ở Vòng 2 và **`37` Tập `03`** ở Vòng 3 (tổng toàn chiến dịch = **`108` tập viết mới + `4` bản đã nằm sẵn trên Bàn Duyệt hôm nay**).

---

## PHẦN 3. KẾ HOẠCH TRIỂN KHAI "3 VÒNG LẤP ĐẦY NGANG" (`ROUND-ROBIN HORIZONTAL FILL`)

```mermaid
flowchart LR
    W1["VÒNG 1 — XÓA TRẮNG 41 BỘ\n(Tuần 1 · Ưu tiên số 1)\nPhủ đủ 28 Bìa 3:4 còn thiếu\n+ Lên sóng Tập 01 cho toàn bộ\n35 bộ chưa có Audio\n=> 0 BỘ SÁCH TRỐNG!"] --> W2["VÒNG 2 — NHÂN ĐÔI CHIỀU SÂU\n(Lượt ngang Tập 02 · +36 tập)\nQuay vòng lần lượt cả 38 bộ\nlên sóng Tập 02 chuẩn mực\n=> Mỗi bộ có 2 tập đối chứng"]
    W2 --> W3["VÒNG 3 — KHÓA BỘ BA SHOWCASE\n(Lượt ngang Tập 03 · +37 tập)\nQuay vòng hoàn tất Tập 03\ncho toàn bộ 41/41 bộ sách\n=> ĐỦ 123+ TẬP MẪU ĐẠI CHÚNG"]
    W3 --> PAY["GIAI ĐOẠN THU PHÍ\n3 Tập đầu: Miễn phí đại chúng\nTập 04+: Thẻ Gia Đình Đồi Mơ\nSản xuất Tập 04–12 theo nhu cầu"]
```

### Quy tắc Vận hành Bàn Duyệt để vừa nhanh vừa không lãng phí 1 đồng Token:
1. **Giữ nguyên Bàn Duyệt Google Drive (`Drive của tôi/BAN_DUYET_DOI_MO/01_CHO_DUYET/`):** Mọi tập đều xuất ra **01 file `.docx` chuẩn in A4 / đọc điện thoại**, bạn duyệt OK mới khóa gốc & thu âm `48kHz` đẩy lên kệ.
2. **Vì sao Vòng 1 tiết kiệm token tuyệt đối?** Ở Vòng 1, mỗi bộ sách trong 35 bộ **chỉ viết đúng `01` tập (`Tập 01`)** để phủ kín kệ. Bản thân Vòng 1 chính là vòng *Pilot chốt giọng cho từng bộ* — không bao giờ xảy ra chuyện viết liền 3 tập một bộ rồi phải sửa lại cả 3!
3. **Điều chỉnh kích thước Lô Ngày linh hoạt theo sức đọc của bạn:**
   - **Chế độ Nước rút Tuần Đầu (`5–6` file `.docx`/lô):** Nếu tuần đầu bạn muốn ép tiến độ xóa trắng toàn bộ 35 bộ trong **`~7 ngày`**, mỗi ngày tôi đẩy đúng **1 Lô `5` Tập 01 của 5 bộ thuộc các Kệ khác nhau** vào `01_CHO_DUYET/`. Bạn đọc duyệt lô hôm nay -> Sáng mai 5 bộ đó sáng đèn trên Web và tôi nạp lô 5 bộ tiếp theo.
   - **Chế độ Thong thả (`3–4` file `.docx`/lô):** Mất khoảng `10–11 ngày` để xóa trắng Vòng 1. *(Hệ thống luôn đợi khay `01_CHO_DUYET` vơi mới nạp tiếp, không bao giờ tự chạy ồ ạt vượt mặt bạn).*

---

### LỊCH TRÌNH THỨ TỰ TỪNG LÔ CỦA VÒNG 1 (`XÓA TRẮNG TOÀN BỘ 41/41 BỘ SÁCH`)
*(Mỗi Lô được phối trộn xuyên Kệ để ngay từ ngày thứ 2–3, cả **8/8 Kệ** đều đồng loạt có sách mới sáng đèn!)*

| Lô Bàn Duyệt | Hạng mục Mỹ thuật Bìa chạy song song | Danh sách các Bộ sách lên Bàn Duyệt (`01_CHO_DUYET/`) | Mốc đạt được trên Web sau khi bạn duyệt Lô |
| :-: | :--- | :--- | :--- |
| **Lô 01**<br>*(Đã có sẵn tối 07/12)* | Chuẩn bị khung mỹ thuật Track B | • **`GU-01, GU-07, GU-21`** (*#32. GU. — Thời Trang & Phong Cách* · Kệ VII — đủ luôn 3 chương mẫu!)<br>• **`VM-02`** (*#06. Giải Mã Văn Minh* Tập 02 · Kệ II) | **`6/41` bộ** có nội dung phát (`GU.` đủ ngay 3 chương mẫu đầu tiên!). |
| **Lô 02**<br>*(Ngày 01 chiến dịch)* | **Đợt Bìa 1 (`10/28` bìa `3:4`):** Phủ bìa cho 5 bộ Kệ VIII + 5 bộ Kệ I–II | **5 Tập `01` mở đường (3 bản nâng cấp nhanh từ nháp Lớp 6 + 2 bộ mới Kệ VIII):**<br>1. `HTX-01` — **#03. Mật Mã Hành Tinh Sống** *(Kệ I — Lõi Sắt Nóng Chảy & Khiên Từ Trường / Tấm lưới kinh độ)*<br>2. `VMQ-01` — **#04. Thế Giới Vi Mô & Quy Luật Vạn Vật** *(Kệ I — Nghệ thuật nghi ngờ có kiểm chứng / Vì sao bầu trời xanh biếc)*<br>3. `TAS-01` — **#31. Thanh Âm, Sắc Màu & Nghệ Thuật Sống** *(Kệ VII — Vật lý sóng hài cây đàn bầu / Giao hưởng ánh trăng)*<br>4. `TTD-01` — **#38. Câu Lạc Bộ Thám Tử Đêm Khuya** *(Kệ VIII — Vụ Án Chiếc Violon Biến Mất Trước Đêm Hòa Nhạc)*<br>5. `CSG-01` — **#40. 12 Chòm Sao & 12 Con Giáp** *(Kệ VIII — Đường Hoàng Đạo Là Gì Trên Bầu Trời Thật?)* | **`11/41` bộ** sáng đèn · **Kệ VIII chính thức mở màn!** *(+ Thu bù luôn Audio các tập đã đăng chưa có tiếng)*. |
| **Lô 03**<br>*(Ngày 02)* | **Đợt Bìa 2 (`9/28` bìa `3:4`):** Phủ bìa cho Kệ III, IV, V | **5 Tập `01` thắp sáng Kệ III & Kệ IV (5 bộ chủ lực đã có sẵn bìa):**<br>6. `MCT-01` — **#17. Mùa Cây Thay Lá Mới** *(Kệ IV — Những người đưa thư tí hon mang tên hormone)*<br>7. `CLB-01` — **#13. Chiếc La Bàn Giữa Rừng Thông Tin** *(Kệ III — Đường đi thật sự của một tin nhắn xuyên đại dương)*<br>8. `NDB-01` — **#02. Những Ngọn Đèn Bên Kia Bầu Trời** *(Kệ I — Mặt Trăng — Người bạn lặng lẽ giữ nhịp thủy triều)*<br>9. `DLD-01` — **#08. Đèn Lồng Kể Chuyện Đất Việt** *(Kệ II — Mưa bụi tháng Giêng và chiếc búp bàng non mở mắt)*<br>10. `HGT-01` — **#30. Hạt Giống Trong Từng Tiếng Nói** *(Kệ VII — Sáu thanh điệu như sáu nốt nhạc làm nên hơi thở tiếng Việt)* | **`16/41` bộ** sáng đèn · **ĐỦ 8/8 KỆ ĐỀU CÓ SÁCH NÓI!** |
| **Lô 04**<br>*(Ngày 03)* | **Đợt Bìa 3 (`9/28` bìa `3:4` cuối):** Phủ bìa cho Kệ VI & VII ➔ **Đủ 41/41 Bìa!** | **5 Tập `01` Giải trí, Du hành đêm & Tiểu sử truyền cảm hứng:**<br>11. `TCD-01` — **#37. Tiếng Cười Dưới Tán Sồi** *(Kệ VIII — Trạng Quỳnh Và Mâm Cỗ Đãi Khách 'Mầm Đá')*<br>12. `CTD-01` — **#12. Chuyến Tàu Đêm** *(Kệ II — Toa Tàu Đêm Thống Nhất Chầm Chậm Qua Đèo Hải Vân)*<br>13. `KHT-01` — **#10. Khi Họ Trạc Tuổi Mười Hai** *(Kệ II — Cậu Bé Lê Quý Đôn & Trí Nhớ Rèn Từ Cách Ghi Chép)*<br>14. `TGB-01` — **#18. Thế Giới Bên Trong Mình** *(Kệ IV — Không Có Cảm Xúc Nào Là Xấu)*<br>15. `CCD-01` — **#14. Câu Chuyện Của Đồng Tiền** *(Kệ III — Trước Khi Có Tiền — Nỗi Khổ Của Bác Đánh Cá)* | **`21/41` bộ** sáng đèn *(Vượt mốc 50% thư viện + **100% 41 bộ đều có Bìa `3:4` đẹp trên Sảnh!**)*. |
| **Lô 05**<br>*(Ngày 04)* | Hậu kiểm đồng bộ sắc độ 41 bìa trên Chế độ Ngày & Đêm | **5 Tập `01` Hư cấu độc quyền, Kinh điển, Phản biện & Bí ẩn:**<br>16. `TTN-01` — **#35. Thị Trấn Ngoài Bản Đồ** *(Kệ VII — Trạm Dừng Thứ Mười Ba)*<br>17. `TKG-01` — **#36. Trạm Không Gian Số 9** *(Kệ VII — Ca Trực Đêm Đầu Tiên & Ba Mươi Phút Trễ)*<br>18. `BTD-01` — **#28. Bẫy Tư Duy & Ngụy Biện** *(Kệ VI — Thiên Kiến Xác Nhận)*<br>19. `HSB-01` — **#39. Hồ Sơ Những Bí Ẩn Chưa Khép Lại** *(Kệ VIII — Cỗ Máy Antikythera Dưới Xác Tàu Đắm Hy Lạp)*<br>20. `TGT-01` — **#41. Thế Giới Thật Kỳ Quặc!** *(Kệ VIII — Que Nước Ngọt Bỏ Quên Ngoài Hiên Đêm Tuyết 1905)* | **`26/41` bộ** sáng đèn · **Khép kín 100% (5/5 bộ) Kệ VIII Giải trí & Kỳ thú!** |
| **Lô 06**<br>*(Ngày 05)* | — | **5 Tập `01` Tiến hóa, Tự học, Sinh tồn & Văn chương:**<br>21. `BTN-01` — **#05. Bốn Tỷ Năm Sự Sống** *(Kệ I — Miệng Phun Thủy Nhiệt Đáy Biển)*<br>22. `NTT-01` — **#20. Nghệ Thuật Tự Học & Tập Trung** *(Kệ IV — Ảo Giác Thành Thạo)*<br>23. `GMM-01` — **#19. Giữa Mình Với Mọi Người** *(Kệ IV — Điều Gì Làm Nên Một Tình Bạn Nhẹ Nhõm?)*<br>24. `BTX-01` — **#24. Bình Tĩnh Xoay Xở Giữa Đời Thực** *(Kệ V — Ba Phút Đầu Khi Có Khói Trong Tòa Nhà)*<br>25. `TTK-01` — **#34. Tuyển Tập Truyện Ngắn Kinh Điển** *(Kệ VII — Gió Lạnh Đầu Mùa — Thạch Lam)* | **`31/41` bộ** sáng đèn · **Khép kín 100% Kệ I (`5/5`) và Kệ IV (`4/4`)!** |
| **Lô 07**<br>*(Ngày 06)* | — | **5 Tập `01` Thần thoại, Ẩm thực, Luật pháp & Nghề nghiệp:**<br>26. `TTS-01` — **#33. Thần Thoại & Sử Thi Thế Giới** *(Kệ VII — Thần Trụ Trời, Sơn Tinh – Thủy Tinh)*<br>27. `LSM-01` — **#22. Lịch Sử Muối, Trà & Gia Vị** *(Kệ V — Hạt Muối Trắng)*<br>28. `LCC-01` — **#15. Luật Chơi Của Xã Hội Văn Minh** *(Kệ III — Một Trận Bóng Đá Không Có Đường Biên)*<br>29. `MNT-01` — **#16. Một Ngày Trong Thế Giới Nghề Nghiệp** *(Kệ III — Một Ca Trực Của Bác Sĩ Nhi Khoa)*<br>30. `BDV-01` — **#09. Bản Đồ Văn Hóa Năm Châu** *(Kệ II — Lều Tuyết Igloo Của Người Inuit)* | **`36/41` bộ** sáng đèn · **Khép kín 100% Kệ III (`4/4`) và Kệ VII (`7/7`)!** |
| **Lô 08**<br>*(Ngày 07)* | — | **5 Tập `01` cuối cùng khép kín Vòng 1:**<br>31. `NCD-01` — **#11. Những Con Đường Nối Thế Giới** *(Kệ II — Sợi Tơ Tằm & Trạm Nghỉ Caravanserai)*<br>32. `TDT-01` — **#29. Tư Duy Toán Học & Xác Suất** *(Kệ VI — Sự Ra Đời Muộn Màng Của Con Số 0)*<br>33. `DTC-01` — **#27. Đối Thoại Cùng Các Triết Gia** *(Kệ VI — Câu Hỏi Dưới Cội Bồ Đề)*<br>34. `PSV-01` — **#25. Phía Sau Vạch Đích** *(Kệ V — Luz Long Và Jesse Owens Tại Olympic 1936)*<br>35. `DTK-01` — **#23. Đôi Tay Khéo & Không Gian Sống** *(Kệ V — Vì Sao Một Mặt Bàn Gọn Gàng Giúp Đầu Óc Bớt Rối?)* | **CÁN ĐÍCH `41/41` BỘ SÁCH ĐỀU CÓ TẬP PHÁT SÓNG (`0` BỘ SÁCH TRỐNG TRÊN TOÀN THƯ VIỆN)!** |

---

### LỊCH TRÌNH VÒNG 2 (`TẬP 02`) & VÒNG 3 (`TẬP 03` — HOÀN TẤT BỘ BA MẪU SHOWCASE CHO CẢ 41 BỘ)

Ngay sau khi Vòng 1 xóa trắng toàn bộ 41 bộ sách và chốt xong giọng văn riêng cho từng bộ:
1. **Vòng 2 — Lượt ngang `Tập 02` (`36` tập cần viết mới · `7–9` Lô Bàn Duyệt):**
   - Chạy lặp lại đúng trình tự ưu tiên từ **Lô 02 -> Lô 08** ở trên (cộng thêm `Tập 02` của *#07. Những Khúc Quanh Lịch Sử*; riêng *#06. Giải Mã Văn Minh* đã có `VM-02` ở Lô 01 và *#32. GU.* đã đủ 3 chương ở Lô 01).
   - Kết thúc Vòng 2: **41/41 bộ sách đều có tối thiểu `02` tập**.
2. **Vòng 3 — Lượt ngang `Tập 03` (`37` tập cần viết mới · `7–9` Lô Bàn Duyệt):**
   - Chạy lượt ngang thứ ba từ đầu đến cuối danh sách để lấp đầy **`Tập 03`** cho toàn bộ 37 bộ còn thiếu tập thứ 3 (tại bộ `#34` *Tuyển Tập Truyện Ngắn Kinh Điển*, thay mục Thanh Tịnh bằng kiệt tác *Public Domain* thế giới như *O. Henry* hoặc *Oscar Wilde* để cân bằng Đông – Tây và sạch bản quyền 100%).
   - Kết thúc Vòng 3: **Toàn bộ `41/41` bộ sách đều đạt chuẩn `>= 3` tập Showcase hoàn chỉnh (`~163` tập trên toàn Thư viện)**.

---

## PHẦN 4. NGHIÊN CỨU PHƯƠNG ÁN THU PHÍ NGƯỜI ĐỌC SAU KHI LẤP ĐẦY 41 BỘ SÁCH

Để chuẩn bị sẵn sàng cho bước thu phí ngay sau khi hoàn tất kho `3 tập/bộ` mà không phải đập đi xây lại kiến trúc hay vướng rủi ro pháp lý, đây là **3 trụ cột thiết kế thu phí phù hợp nhất với đặc thù Thư viện Đồi Mơ**:

### 4.1. Mô hình Thu phí Khuyến nghị: "Thẻ Thư Viện Gia Đình Đồi Mơ" (`Freemium 3 Tập Mở Màn + Family Membership`)
Thay vì bán lẻ từng cuốn lặt vặt gây đứt mạch trải nghiệm buổi tối của trẻ, mô hình tối ưu nhất cho tệp gia đình Việt Nam có con `8–18 tuổi` là:
1. **Tầng Mở Đại Chúng (`Free Showcase — Không cần đăng nhập`):**
   - Đúng tinh thần Điều 2 `GEMINI.md`: Bất kỳ ai bấm vào link cũng vào thẳng Sảnh chính, xem trọn `8 Kệ · 41 Bộ sách`, và **nghe/đọc miễn phí trọn vẹn `03` tập đầu tiên của tất cả 41 bộ sách** (`123` tập mẫu chuẩn mực) — không chèn quảng cáo, không bắt trẻ tạo tài khoản.
2. **Tầng Thành Viên (`Thẻ Gia Đình Đồi Mơ — Phụ huynh đứng tên thanh toán`):**
   - Mở khóa toàn bộ **Tập `04` trở đi** trên cả 41 bộ sách + chuyên mục *Những Đêm Đọc Sách Cùng Đồi Mơ (Toàn văn)*.
   - **1 Thẻ Gia Đình dùng chung cho nhà có 2–3 con lệch tuổi** (ví dụ bé út 8 tuổi nghe *Lim & Vacci*, anh lớn 14 tuổi nghe *Giải Mã Văn Minh* / *1001 Chuyện Để Nghĩ*) thông qua `Family Profiles` (`NV-10`), đăng nhập bằng *Magic Link / OTP Email của Phụ huynh* (Zero-PII đối với trẻ em theo Luật BVDLCN `91/2025/QH15`).
   - Gói cước tham khảo dễ ra quyết định: **Gói Học Kỳ (6 tháng)** hoặc **Gói Năm Gia Đình (12 tháng)**, kèm quyền ưu tiên bình chọn đề tài sản xuất mới.

### 4.2. Hai Lộ trình Pháp lý & Cổng Thanh toán tại Việt Nam (Theo Điều 6.5 `GEMINI.md`)
Theo Luật Xuất bản Việt Nam, sách nói và sách đọc điện tử có thu phí là **xuất bản phẩm điện tử thương mại**. Bạn có **2 phương án triển khai** từ nhẹ đến sâu:

| Tiêu chí | Phương án A — Nhanh & Nhẹ Vốn Nhất *(Khuyến nghị mở màn — Giai đoạn A)* | Phương án B — Nền Tảng Thương Mại Độc Lập 100% *(Giai đoạn B)* |
| :--- | :--- | :--- |
| **Cấu trúc pháp lý** | Hoàn tất **Đăng ký Nhãn hiệu + Bản quyền (`NV-01, NV-02`)** ➔ Ký **Hợp đồng Liên kết Xuất bản Điện tử (`NV-04`)** với NXB có chức năng xuất bản điện tử (cấp Quyết định xuất bản & ISBN). | Lập **Doanh nghiệp** ➔ Đăng ký **Đơn vị phát hành xuất bản phẩm điện tử** tại Cục Xuất bản, In và Phát hành (`NV-08`). |
| **Cơ chế thu phí hợp pháp** | 1. Phân phối gói đầy đủ/mã thẻ qua kênh phát hành điện tử được cấp phép của NXB/đối tác, **hoặc**<br>2. Phát hành ấn phẩm Sách in / Bộ hộp *Thẻ Đọc Gia Đình + Ấn phẩm vật lý có ISBN* (mua sách/hộp quà tặng kèm mã kích hoạt Thẻ Gia Đình). Web Đồi Mơ giữ đúng vai trò *Trang giới thiệu `3` tập mẫu chính thức + cổng nhập mã thẻ thành viên*. | Mở cổng thanh toán trực tuyến trực tiếp trên tên miền **`.vn`** (VietQR tự động / VNPay / MoMo / Apple IAP). |
| **Hạ tầng kỹ thuật cần thêm** | Giữ nguyên hạ tầng hiện tại + kích hoạt **Cloudflare R2 (`NV-12`)** với **Signed Streaming URL** (chặn tải trộm MP3 hàng loạt cho các tập `04+`). | Chuyển máy chủ lưu trữ chính về **Cloud tại Việt Nam** (Viettel IDC / FPT / VNG Cloud), gắn Chứng thư số & DRM mã hóa HLS theo Điều 45 Luật Xuất bản. |

### 4.3. Thiết kế Kỹ thuật Đã Chuẩn Bị Sẵn Sàng Cho Khóa Tập `04+`
Cơ sở dữ liệu hiện tại của Đồi Mơ chuyển sang chế độ thu phí rất sạch mà không cần sửa lại gói nộp từ 41 xưởng:
- Chỉ cần bổ sung trường `accessTier: 'free_showcase' | 'member_only'` trên `Episode` (mặc định `sortOrder <= 3` là `'free_showcase'`, từ `sortOrder >= 4` là `'member_only'`).
- Khi người dùng chưa có Thẻ Gia Đình bấm vào Tập `04`, giao diện *Ấn Bản Giấy Cotton* hiển thị một tấm thiệp thư phòng nhã nhặn (*"Tập này thuộc tủ sách Thẻ Gia Đình Đồi Mơ — Bạn vẫn có thể thưởng thức miễn phí 3 tập mở đầu của tất cả 41 bộ sách"*), tuyệt đối không dùng popup quảng cáo chói mắt.
