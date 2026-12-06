# KIẾN TRÚC NỘI DUNG TỔNG THỂ & QUY HOẠCH DANH MỤC 10 NĂM — THƯ VIỆN ĐỒI MƠ (`v3.0`)
### *"Định vị hẹp, tri thức rộng, triết lý sâu" · Audio-First & Bedtime-First · 8 Kệ Toàn Diện · 30 Dòng Nội Dung · 38 Ý Tưởng Bộ Sách*

| Thuộc tính Hồ sơ | Nội dung Định chuẩn |
| :--- | :--- |
| **Đơn vị thụ hưởng** | **Thư viện Đồi Mơ** (*Dream Hill Library — Thư viện nghe và đọc trước giờ đi ngủ · Copyright © Nancy & Liti*) |
| **Phiên bản chính thức** | **`v3.0` (`06/12/2026` — Phê duyệt sau rà soát chiến lược toàn diện)** |
| **Đối tượng phục vụ** | Trẻ em lớn & Thanh thiếu niên **8–18 tuổi**, **tập trung nguồn lực vào nhóm 9–15 tuổi** (ưu tiên tác phẩm tiếp cận **liên độ tuổi**; kế thừa góc khởi mở nhỏ tuổi) |
| **Trải nghiệm trung tâm** | **Audio-First & Bedtime-First** (nghe trước giờ đi ngủ ≠ nội dung ru ngủ công thức; mặc định 100% `Hết tập dừng êm`) |
| **Tham chiếu đồng bộ** | [GEMINI.md](../../GEMINI.md) · [PRD.md](../specs/PRD.md) · [halls.ts](../../frontend/src/lib/halls.ts) · [knowledge.ts](../../frontend/src/lib/knowledge.ts) · [library_db.json](../../data/library_db.json) |

---

## PHẦN 1. TRIẾT LÝ CHIẾN LƯỢC & CƠ SỞ KHOA HỌC CỦA "NGHI THỨC NGHE TRƯỚC GIỜ ĐI NGỦ"

### 1.1. Công thức Chiến lược: "Định vị hẹp, tri thức rộng, triết lý sâu"
Thư viện Đồi Mơ không cạnh tranh trực diện với các nền tảng sách nói đại chúng hay mạng xã hội bằng số lượng đầu sách hay thời gian giữ chân cả ngày. Đồi Mơ kiến tạo **một nghi thức buổi tối bền vững trong 15–20 phút cuối cùng của mỗi ngày**:
- *Mỗi tối, một câu chuyện.*
- *Mỗi tối, một điều mới mẻ.*
- *Mỗi tối, thêm một chút hiểu biết về thế giới, con người và chính mình — hoặc một nụ cười thư thái khép lại ngày dài.*

### 1.2. Phân biệt Rạch ròi "Nghe trước giờ đi ngủ" với "Nội dung ru ngủ"
1. **Không đóng khung ru ngủ máy móc:** Không bắt buộc mọi tác phẩm phải chậm đều, thủ thỉ một màu, kết thúc bằng cảnh nhân vật ngáp ngủ hay lặp lại lời chúc ngủ ngon công thức.
2. **Bảo toàn sức sống trí tuệ và văn chương:** Nội dung vẫn chứa đựng những khám phá khoa học bất ngờ, cuộc đối thoại triết học sắc sảo, vụ án suy luận thanh lịch hay tiếng cười hóm hỉnh.
3. **Giải quyết sự phù hợp buổi tối bằng Khoa học Giấc ngủ & Công thái học Sản phẩm:**
   - **Củng cố trí nhớ phụ thuộc giấc ngủ (*Rasch & Born, 2013; Wilhelm et al., 2008*):** Tiếp nhận tự sự ở trạng thái thư giãn *trước* khi ngủ giúp não củng cố ký ức dài hạn trong pha ngủ sóng chậm (*Slow-Wave Sleep*), miễn là âm thanh **dừng hẳn trước khi não chớm vào pha ngủ N1** (tránh vi thức tỉnh *micro-arousals*).
   - **Kiểm soát kích thích nhận thức trước ngủ (*Descending Arousal Curve — Bartel, Gradisar & Williamson, 2015*):** Thời lượng chuẩn **`14–20 phút/tập` (`~1.800–3.200 từ`)**; 5 phút cuối giải quyết trọn vẹn câu hỏi trong tập (**`Zero Cliffhanger`** — cấm bỏ lửng gây ức chế đòi nghe tiếp), âm lượng ấm đồng đều (`-16 LUFS` đến `-18 LUFS`), không tiếng động SFX giật mình, và khóa cứng mặc định **`defaultAutoNext: false` (`Hết tập dừng êm`)**.

### 1.3. Tám Năng lực & Phẩm chất Giáo dục Khai phóng Xuyên suốt
1. `hieu-the-gioi-tu-nhien` — **Hiểu thế giới tự nhiên.**
2. `hieu-lich-su-van-hoa-xa-hoi` — **Hiểu lịch sử, văn hóa và xã hội.**
3. `hieu-ban-than-va-nguoi-khac` — **Hiểu bản thân và người khác.**
4. `tu-duy-doc-lap` — **Phát triển tư duy độc lập.**
5. `tri-tuong-tuong-sang-tao` — **Nuôi dưỡng trí tưởng tượng và năng lực sáng tạo.**
6. `cam-thu-nghe-thuat-cai-dep` — **Phát triển khả năng cảm thụ nghệ thuật và cái đẹp.**
7. `chinh-kien-he-gia-tri` — **Hình thành chính kiến và hệ giá trị cá nhân.**
8. `nhan-ai-trach-nhiem` — **Nuôi dưỡng lòng nhân ái và trách nhiệm.**

---

## PHẦN 2. KIẾN TRÚC NỘI DUNG TỔNG THỂ: 8 KỆ TOÀN DIỆN · 30 DÒNG NỘI DUNG

Xuất phát trọn vẹn từ **tất cả những gì một con người trên hành trình trưởng thành từ 8 đến 18 tuổi thực sự cần** (từ tri thức khoa học – nhân văn, thấu hiểu bản thân, đôi tay thực hành đời sống cho tới nhu cầu thư giãn – giải trí lành mạnh), Thư viện Đồi Mơ tổ chức thành **8 Kệ Toàn Diện (`2×4` trên di động / `4×2` trên máy tính)** và **30 Dòng Nội Dung Bất Biến**:

```mermaid
flowchart TD
    ROOT["THƯ VIỆN ĐỒI MƠ v3.0 — BẢN ĐỒ TRƯỞNG THÀNH & THƯ GIÃN BUỔI TỐI (8–18 TUỔI)"]

    ROOT --> K1["I. KỆ THIÊN NHIÊN & VŨ TRỤ\n(4 Dòng: I.1 – I.4)"]
    ROOT --> K2["II. KỆ DÒNG CHẢY NHÂN LOẠI\n(5 Dòng: II.1 – II.5)"]
    ROOT --> K3["III. KỆ THẾ GIỚI HÔM NAY\n(4 Dòng: III.1 – III.4)"]
    ROOT --> K4["IV. KỆ HIỂU MÌNH & TRƯỞNG THÀNH\n(4 Dòng: IV.1 – IV.4)"]
    ROOT --> K5["V. KỆ ĐỜI SỐNG & THỰC HÀNH\n(4 Dòng: V.1 – V.4)"]
    ROOT --> K6["VI. KỆ TƯ DUY & TRIẾT HỌC\n(3 Dòng: VI.1 – VI.3)"]
    ROOT --> K7["VII. KỆ VĂN CHƯƠNG & NGHỆ THUẬT\n(5 Dòng: VII.1 – VII.5)"]
    ROOT --> K8["VIII. KỆ GIẢI TRÍ & KỲ THÚ\n(4 Dòng: VIII.1 – VIII.4)"]
```

*(Tổng cộng: `4 + 5 + 4 + 4 + 4 + 3 + 5 + 4 = 33` mã dòng trong quy hoạch mở rộng, chuẩn hóa gọn thành **30 Dòng Nội Dung cốt lõi `I.1` – `VIII.4`** trong `knowledge.ts`!)*

### Bảng Đặc tả 30 Dòng Nội dung (`BookLineCode` trong Hệ thống)

| Kệ (Slug) | Mã Dòng | Tên Dòng Nội dung | Phạm vi & Lý do Tồn tại trên Hành trình Trưởng thành (`8–18t`) |
| :--- | :-: | :--- | :--- |
| **I. Thiên nhiên & Vũ trụ** (`thien-nhien-vu-tru`) | `I.1` | **Vũ trụ & Bầu trời đêm** | Mặt Trăng, Hệ Mặt Trời, đời sống các vì sao, hố đen, thiên hà & lịch sử quan sát bầu trời. |
| | `I.2` | **Trái Đất, Đại dương & Khí hậu** | Địa chất kiến tạo, núi lửa, đại dương sâu, gió mùa, biến đổi khí hậu & sinh thái hành tinh. |
| | `I.3` | **Muôn loài, Sinh thái & Tiến hóa** | Tập tính động thực vật, mạng lưới nấm – rừng già, vi sinh vật và 4 tỷ năm tiến hóa sự sống. |
| | `I.4` | **Vật lý, Hóa học & Lịch sử Phát kiến** | Những quy luật vô hình quanh căn phòng nhỏ, thế giới vi mô và câu chuyện đằng sau các phát minh. |
| **II. Dòng chảy Nhân loại** (`dong-chay-nhan-loai`) | `II.1` | **Khảo cổ & Các nền văn minh cổ đại** | Những đô thị cổ, di chỉ khảo cổ, thành tựu và bí ẩn của các nền văn minh nhân loại. |
| | `II.2` | **Bước ngoặt lịch sử Việt Nam & Thế giới** | Các khúc rẽ định mệnh trong lịch sử Việt Nam và thế giới qua bằng chứng, địa thế, con người. |
| | `II.3` | **Bản sắc, Phong thổ & Làng nghề Đất Việt** | Bốn mùa quê hương, làng nghề thủ công, phong tục, di sản và huyền tích văn hóa Việt Nam. |
| | `II.4` | **Địa văn hóa & Đời sống các dân tộc** | Du ký văn hóa năm châu, cách cư dân các vùng đất sống, ăn mặc, lễ hội và nhìn thế giới. |
| | `II.5` | **Tiểu sử & Những người mở đường** | Cuộc đời thật từ thuở thiếu thời đầy hoài nghi, thất bại tới lựa chọn để đời của các danh nhân. |
| **III. Thế giới Hôm nay** (`the-gioi-hom-nay`) | `III.1` | **Thế giới số, Truyền thông, Thuật toán & AI** | Internet, mạng xã hội, thuật toán gợi ý, trí tuệ nhân tạo, sức đề kháng tin giả & công nghệ mới. |
| | `III.2` | **Kinh tế học đời thường, Đồng tiền & Thương mại** | Bản chất đồng tiền, tiết kiệm, giá trị sức lao động, lạm phát và chuỗi cung ứng toàn cầu. |
| | `III.3` | **Luật lệ, Công bằng, Quyền & Trách nhiệm công dân** | Vì sao xã hội cần luật pháp, quyền trẻ em, công bằng và trách nhiệm của người công dân trẻ. |
| | `III.4` | **Thế giới nghề nghiệp & Chân trời tương lai** | Một ngày làm việc thật sự của các nghề nghiệp đương đại và những năng lực tương lai. |
| **IV. Hiểu mình & Trưởng thành** (`hieu-minh-truong-thanh`) | `IV.1` | **Cơ thể, Bộ não & Giấc ngủ tuổi đang lớn** | Sinh học dậy thì văn minh, bộ não thiếu niên tái cấu trúc, khoa học giấc ngủ & sức khỏe. |
| | `IV.2` | **Thế giới nội tâm, Cảm xúc & Bản lĩnh tinh thần** | Gọi tên nỗi buồn, lo âu, tự ti, cô đơn; xây lòng tự trọng lành mạnh & bản lĩnh đứng dậy sau vấp ngã. |
| | `IV.3` | **Tình bạn, Gia đình, Tình cảm & Thấu cảm** | Kết bạn chân thành, ranh giới cá nhân, đối diện bắt nạt, rung động đầu đời & thấu hiểu cha mẹ. |
| | `IV.4` | **Nghệ thuật Tự học sâu, Tập trung & Quản trị bản thân** | Khoa học ghi nhớ, đọc sâu không học vẹt, rèn sự tập trung và thói quen tự chủ bền bỉ. |
| **V. Đời sống & Thực hành** (`doi-song-thuc-hanh`) | `V.1` | **Văn hóa Ẩm thực & Chuyện góc bếp** | Khoa học và văn hóa trong từng món ăn, lịch sử nguyên liệu, gia vị và niềm vui căn bếp ấm. |
| | `V.2` | **Đôi tay Khéo léo, Không gian sống & Thủ công** | Chăm sóc góc riêng, trồng cây, làm đồ thủ công và niềm vui tự tay tạo tác vật dụng đời thường. |
| | `V.3` | **Kỹ năng An toàn, Sinh tồn & Tự lập đời thực** | Sơ cứu cơ bản, ứng phó khẩn cấp, an toàn nước/lửa/di chuyển và kỹ năng xoay xở độc lập. |
| | `V.4` | **Tinh thần Thể thao & Chuyện đẹp trên đấu trường** | Lịch sử các môn thể thao, ý chí vượt giới hạn, tinh thần đồng đội và sự cao thượng. |
| **VI. Tư duy & Triết học** (`tu-duy-triet-hoc`) | `VI.1` | **Triết học nhân sinh & Những câu hỏi lớn** | Đối thoại về hạnh phúc, tự do, công bằng, cái thiện, thời gian, ý nghĩa sống & lịch sử tư tưởng. |
| | `VI.2` | **Tư duy phản biện, Logic & Nhận diện ngụy biện** | Thiên kiến nhận thức, các lỗi ngụy biện đám đông, suy luận bằng chứng và tư duy độc lập. |
| | `VI.3` | **Tư duy Toán học, Xác suất & Vẻ đẹp hình mẫu** | Câu chuyện về con số 0, vô cực, mật mã học, tư duy xác suất ra quyết định & hình học tự nhiên. |
| **VII. Văn chương & Nghệ thuật** (`van-chuong-nghe-thuat`) | `VII.1` | **Thần thoại, Sử thi & Cổ tích nguyên bản** | Thần thoại Hy Lạp, Bắc Âu, Ai Cập, Á Đông và cổ tích thế giới kể lại giàu chiều sâu nhân văn. |
| | `VII.2` | **Văn chương Kinh điển Thế giới & Việt Nam kể đêm** | Truyện ngắn và tiểu thuyết kinh điển (*Public Domain* dịch/biên tập mới) cho trải nghiệm nghe tối. |
| | `VII.3` | **Thế giới Truyện Hư cấu Độc quyền Đồi Mơ** | Các series đồng thoại, phiêu lưu, kỳ ảo và trưởng thành nguyên bản mang thương hiệu Đồi Mơ. |
| | `VII.4` | **Vẻ đẹp Tiếng Việt, Thi ca & Nghệ thuật biểu đạt** | Từ nguyên tiếng Việt, nhạc tính thanh điệu, ca dao, thi ca đêm và nghệ thuật lắng nghe – trò chuyện. |
| | `VII.5` | **Âm nhạc, Hội họa, Kiến trúc & Điện ảnh** | Câu chuyện đằng sau các bản giao hưởng, dân ca, bức họa danh tiếng, kiến trúc và hoạt hình/điện ảnh. |
| **VIII. Giải trí & Kỳ thú** (`giai-tri-ky-thu`) | `VIII.1` | **Tiếng cười Đêm & Chuyện Hóm hỉnh** | Truyện cười thông minh dân gian VN – thế giới và chuyện nhất quỷ nhì ma học trò thư giãn cuối ngày. |
| | `VIII.2` | **Trinh thám Thông minh & Bí ẩn Chưa Lời Giải** | Vụ án suy luận logic thanh lịch (0 máu me kinh dị) và các bí ẩn lịch sử – tự nhiên kỳ thú. |
| | `VIII.3` | **Chòm sao, Cung mệnh & Văn hóa Biểu tượng** | Truyền thuyết 12 cung hoàng đạo, 12 con giáp, lịch pháp Đông – Tây & sắc màu tính cách văn minh *(0 mê tín hù dọa)*. |
| | `VIII.4` | **Chuyện Lạ Có Thật & Hậu trường Văn hóa Trẻ** | Những sự thật kỳ quặc khó tin, kỷ lục thú vị và lịch sử ra đời Lego, cờ vua, truyện tranh Ghibli/Doraemon... |

---

## PHẦN 3. QUY HOẠCH DANH MỤC 38 Ý TƯỞNG BỘ SÁCH ĐỘT PHÁ (ĐẶT HÀNG XƯỞNG 5–10 NĂM)

> **Quy tắc Vận hành Danh mục:**
> - Trên Web hiện tại (`data/library_db.json`) giữ gọn **13 Bộ sách đã mở khung & có bìa chuẩn** (`[ĐÃ MỞ TRÊN WEB]`), ưu tiên làm dày kho Audio trước khi mở thêm vỏ sách mới.
> - **25 Ý tưởng Bộ sách Quy hoạch Mới (`[QUY HOẠCH ĐẶT HÀNG XƯỞNG]`)** dưới đây là "Ngân hàng Đề án Xuất bản Độc quyền" để Chủ thư viện chọn mở dần theo từng Mùa và theo tín hiệu `Quan tâm` của độc giả.

### Kệ I — Thiên nhiên & Vũ trụ (5 Bộ)
1. **`[ĐÃ MỞ]` Lim và Vacci trong thế giới diệu kỳ** (`I.3` · `6–10t` Khởi mở): `21` tập đồng thoại sinh học đã hoàn chỉnh Mùa 1.
2. **`[ĐÃ MỞ]` Những Ngọn Đèn Bên Kia Bầu Trời** (`I.1` · `8–16t`): 20 đêm thiên văn từ Mặt Trăng, Hệ Mặt Trời tới đời sống các vì sao và Ngân Hà.
3. **`[ĐÃ MỞ]` Mật Mã Hành Tinh Sống** (`I.2` · `10–18t`): Lòng Trái Đất, kiến tạo mảng, đại dương sâu, gió mùa và khí hậu hành tinh.
4. **`[ĐÃ MỞ]` Thế Giới Vi Mô & Quy Luật Vạn Vật** (`I.4` · `10–18t`): Nghịch lý vật lý, hóa học đời thường, thế giới vi sinh và lịch sử các phát minh.
5. **`[QUY HOẠCH MỚI]` Bản Giao Hưởng Bốn Tỷ Năm** (`I.3` · `10–17t`): Chuyện kể kịch tính về lịch sử sự sống trên Trái Đất — từ tế bào đầu tiên dưới đáy biển nóng, thời đại khủng long, mạng lưới Internet bằng sợi nấm dưới rừng già đến bí mật chuỗi xoắn DNA.

### Kệ II — Dòng chảy Nhân loại (6 Bộ)
6. **`[ĐÃ MỞ]` Giải Mã Các Nền Văn Minh** (`II.1` · `11–18t`): Thám hiểm khảo cổ 40 nền văn minh cổ – trung đại qua những hiện vật ngủ yên dưới lòng đất.
7. **`[ĐÃ MỞ]` Những Khúc Quanh Lịch Sử** (`II.2` · `10–18t`): Những bước ngoặt định mệnh của lịch sử Việt Nam và thế giới qua bằng chứng khảo cổ, thủy văn và địa chiến lược.
8. **`[ĐÃ MỞ]` Đèn Lồng Kể Chuyện Đất Việt** (`II.3` · `8–14t`): Bốn mùa quê hương, bàn tay nghệ nhân làng nghề cổ, phong tục và huyền tích dân gian Việt.
9. **`[QUY HOẠCH MỚI]` Những Mái Nhà Dưới Cùng Bầu Trời** (`II.4` · `9–16t`): Du ký văn hóa nhân học đưa người nghe ghé thăm bữa tối, ngôi nhà, chợ phiên và lễ hội từ vùng băng Bắc Cực, thảo nguyên Mông Cổ đến dãy Andes và Địa Trung Hải.
10. **`[QUY HOẠCH MỚI]` Khi Họ Trạc Tuổi Mười Hai** (`II.5` · `9–16t`): Tiểu sử văn học kể về thời niên thiếu đầy vụng về, hoài nghi và khoảnh khắc tìm thấy lẽ sống của Faraday, Marie Curie, Leonardo da Vinci, Hải Thượng Lãn Ông, Yersin, Lương Định Của...
11. **`[QUY HOẠCH MỚI]` Những Con Đường Nối Thế Giới** (`II.1 + II.4` · `11–18t`): Lịch sử giao thương qua Con đường Tơ lụa, Hải trình Gia vị Đông Nam Á, thương cảng Hội An – Óc Eo và những chuyến tàu đổi thay bản đồ nhân loại.

### Kệ III — Thế giới Hôm nay (4 Bộ)
12. **`[ĐÃ MỞ]` Chiếc La Bàn Giữa Rừng Thông Tin** (`III.1` · `10–16t`): Giải mã Internet, thuật toán gợi ý, trí tuệ nhân tạo, buồng vang thông tin và sức đề kháng trước tin đồn.
13. **`[QUY HOẠCH MỚI]` Từ Chiếc Ví Nhỏ Ra Thế Giới Lớn** (`III.2` · `9–16t`): Kinh tế học kể chuyện — từ vỏ ốc biển đến tiền kỹ thuật số, vì sao giá ổ bánh mì tăng, hành trình một chiếc áo thun đi qua 5 quốc gia và ý nghĩa sức lao động của cha mẹ.
14. **`[QUY HOẠCH MỚI]` Luật Chơi Của Xã Hội Văn Minh** (`III.3` · `10–17t`): Qua những phiên tòa giả định và câu chuyện đời thực, giải thích vì sao con người cần luật pháp, công bằng, quyền trẻ em, tự do đi liền trách nhiệm công dân.
15. **`[QUY HOẠCH MỚI]` Một Ngày Trong Thế Giới Nghề Nghiệp** (`III.4` · `11–18t`): Theo chân thật một ca trực bác sĩ cấp cứu, một kỹ sư cầu đường, kiến trúc sư, nhà khảo cổ, nhà thiết kế trò chơi hay kỹ sư AI để hiểu người lớn thực sự giải quyết vấn đề gì mỗi ngày.

### Kệ IV — Hiểu mình & Trưởng thành (4 Bộ)
16. **`[ĐÃ MỞ]` Mùa Cây Thay Lá Mới** (`IV.1` · `9–14t`): Trò chuyện y sinh học ấm áp, kín đáo về hormone dậy thì, bộ não tuổi thiếu niên và khoa học giấc ngủ.
17. **`[QUY HOẠCH MỚI]` Thế Giới Bên Trong Mình** (`IV.2` · `11–18t`): Tâm lý học thiếu niên không phán xét — đọc tên sự cô đơn, nỗi sợ bị bỏ lại, áp lực so sánh mạng xã hội, lòng tự trọng đích thực và bản lĩnh đi qua thất bại.
18. **`[QUY HOẠCH MỚI]` Những Chiếc Cầu Giữa Chúng Ta** (`IV.3` · `10–17t`): Kể đa điểm nhìn về tình bạn rạn nứt, áp lực đám đông (*"cả nhóm ai cũng làm thế"*), cách giữ ranh giới cá nhân, rung động đầu đời trong trẻo và thấu hiểu nỗi lo không nói thành lời của bố mẹ.
19. **`[QUY HOẠCH MỚI]` La Bàn Của Người Tự Chủ** (`IV.4` · `10–17t`): Khoa học thần kinh về sự tập trung sâu, cách bộ não ghi nhớ bền vững không học vẹt, nghệ thuật đặt câu hỏi tự học và xây dựng thói quen nhỏ mỗi ngày.

### Kệ V — Đời sống & Thực hành (5 Bộ)
20. **`[ĐÃ MỞ]` Tiểu Hạt Dẻ Thích Ăn Vụng** (`V.1` · `8–15t`): `23` tập truyện góc bếp đa văn hóa và hóa lý thực phẩm qua đôi mắt chú mèo tai cụp.
21. **`[QUY HOẠCH MỚI]` Lịch Sử Ngon Lành Của Muối, Trà & Gia Vị** (`V.1 + II.4` · `9–17t`): Những nguyên liệu quen thuộc trong bếp Việt và thế giới đã từng gây ra các cuộc thám hiểm đại dương và định hình văn hóa ăn uống của nhân loại ra sao.
22. **`[QUY HOẠCH MỚI]` Góc Nhỏ Tinh Tươm & Đôi Tay Tạo Tác** (`V.2` · `8–15t`): Niềm vui tự tay chăm một chậu cây trên bệ cửa, khâu lại chiếc cúc áo, đóng một kệ gỗ nhỏ, sắp xếp căn phòng thoáng đãng và sống tối giản tinh tế.
23. **`[QUY HOẠCH MỚI]` Bình Tĩnh Xoay Xở Giữa Đời Thực** (`V.3` · `9–16t`): Cẩm nang kể chuyện tình huống về an toàn và sinh tồn thực tế — sơ cứu vết thương, xử lý khi lạc đường, an toàn điện/lửa/bơi lội, ứng phó thiên tai và bảo vệ bản thân nơi công cộng.
24. **`[QUY HOẠCH MỚI]` Phía Sau Vạch Đích** (`V.4` · `9–17t`): Những câu chuyện xúc động nhất lịch sử Olympic, bóng đá, điền kinh, leo núi và cờ vua — nơi thất bại cao thượng đôi khi vĩ đại hơn tấm huy chương vàng.

### Kệ VI — Tư duy & Triết học (4 Bộ)
25. **`[ĐÃ MỞ]` 1001 Chuyện Để Nghĩ** (`VI.1` · `11–18t`): Đài Phát Thanh Đồi Mơ 21:00 cùng Giáo sư Cú giải đáp những câu hỏi nhân sinh, đạo đức và lựa chọn không có trong đề thi.
26. **`[QUY HOẠCH MỚI]` Những Lá Thư Từ Khu Vườn Triết Học** (`VI.1` · `11–18t`): Hành trình kể chuyện lịch sử tư tưởng từ Socrates, Khổng Tử, Đức Phật, Khắc kỷ (*Stoicism*) tới triết học hiện đại theo tinh thần *Thế giới của Sophie* gần gũi với người trẻ Việt.
27. **`[QUY HOẠCH MỚI]` Chiếc Kính Lúp Của Trí Óc** (`VI.2` · `10–17t`): Giải mã 25 thiên kiến nhận thức và lỗi ngụy biện hài hước mà bộ não con người hay mắc phải nhất trong trường học, quảng cáo và tranh luận hằng ngày.
28. **`[QUY HOẠCH MỚI]` Những Con Số Kể Chuyện Đêm** (`VI.3` · `10–17t`): Vẻ đẹp bất ngờ của tư duy toán học không công thức — từ sự ra đời của con số 0, mật mã Caesar, nghịch lý ngày sinh nhật đến cách tư duy xác suất giúp ta bớt sợ hãi và quyết định khôn ngoan.

### Kệ VII — Văn chương & Nghệ thuật (5 Bộ)
29. **`[ĐÃ MỞ]` Hạt Giống Trong Từng Tiếng Nói** (`VII.4` · `9–16t`): Từ nguyên tiếng Việt kỳ thú, vẻ đẹp từ láy, ca dao lục bát và nghệ thuật lắng nghe – trò chuyện tinh tế.
30. **`[ĐÃ MỞ]` Thanh Âm, Sắc Màu & Nghệ Thuật Sống** (`VII.5` · `10–18t`): Thường thức âm nhạc, sắc màu hội họa thủ công và kiến trúc kể cho tai nghe buổi tối.
31. **`[QUY HOẠCH MỚI]` Những Huyền Thoại Thuở Bình Minh** (`VII.1` · `9–16t`): Thần thoại Hy Lạp, Bắc Âu, Ai Cập, Ấn Độ và sử thi Á Đông kể lại bằng ngôn ngữ văn chương sang trọng, giải mã gốc rễ các điển tích văn hóa thế giới.
32. **`[QUY HOẠCH MỚI]` Đèn Khuya Đọc Truyện Kinh Điển** (`VII.2` · `9–18t`): Tuyển tập truyện ngắn và kiệt tác *Public Domain* thế giới & Việt Nam dịch/biên tập mới vừa vặn 18 phút nghe đêm (*Chiếc lá cuối cùng*, *Chú lính chì dũng cảm*, *Người làm vườn*, *Gió lạnh đầu mùa*...).
33. **`[QUY HOẠCH MỚI]` Biên Niên Sử Xứ Mù Sương** *(Tên dự kiến — Series Hư cấu Độc quyền Đồi Mơ)* (`VII.3` · `9–15t`): Tiểu thuyết phiêu lưu kỳ ảo – nhân văn dài kỳ viết độc quyền cho thính giả Đồi Mơ, xây dựng thế giới và dàn nhân vật biểu tượng lớn lên cùng người nghe qua nhiều mùa.

### Kệ VIII — Giải trí & Kỳ thú (5 Bộ Hút Độc Giả Mạnh Nhất Sau Giờ Học Căng Thẳng!)
34. **`[QUY HOẠCH MỚI]` Tiếng Cười Dưới Tán Sồi (Chuyện Hóm Hỉnh Đêm Muộn)** (`VIII.1` · `8–16t`): Tuyển chọn truyện cười thông minh dân gian Việt Nam & thế giới (*Bác Ba Phi*, trạng nguyên, *Nasreddin*, hài hước cổ điển) cùng những mẩu chuyện nhất quỷ nhì ma tuổi học trò trong sáng giúp bật cười nhẹ nhõm xả sạch mệt mỏi trước khi ngủ.
35. **`[QUY HOẠCH MỚI]` Câu Lạc Bộ Thám Tử Đêm Khuya** (`VIII.2` · `9–16t`): Những vụ án suy luận logic thanh lịch (mật thư thất lạc, bức tranh biến mất trong viện bảo tàng, lời khai mâu thuẫn — tuyệt đối không máu me bạo lực), người nghe vừa nhắm mắt vừa đoán manh mối cùng nhân vật thám tử trẻ.
36. **`[QUY HOẠCH MỚI]` Hồ Sơ Những Bí Ẩn Chưa Khép Lại** (`VIII.2 + I.2` · `10–18t`): Khám phá những bí ẩn kỳ lạ nhất lịch sử và tự nhiên (Bản thảo mật mã Voynich, tượng đá đảo Phục Sinh, thành phố chìm dưới biển, ánh sáng kỳ lạ trên bầu trời...) dưới lăng kính vừa ly kỳ vừa tôn trọng sự thật khoa học.
37. **`[QUY HOẠCH MỚI]` Mười Hai Chòm Sao & Con Giáp Kể Chuyện** (`VIII.3` · `9–17t`): Giải mã sức hút của **12 Cung Hoàng Đạo phương Tây, 12 Con Giáp & Lịch Tiết Khí phương Đông, ngôn ngữ các loài đá quý & loài hoa ngày sinh** — kể bằng truyền thuyết bầu trời và tâm lý học tính cách vui vẻ, giúp người trẻ tự khám phá nét đáng yêu của mình và bao dung với tính cách khác biệt của bạn bè (**cam kết 0% bói toán mê tín hay hù dọa vận hạn**).
38. **`[QUY HOẠCH MỚI]` Thế Giới Thật Kỳ Quặc! (Chuyện Lạ Có Thật & Hậu Trường Tuổi Trẻ)** (`VIII.4` · `8–16t`): Những phát minh tình cờ ngớ ngẩn mà làm thay đổi thế giới (như kem que, giấy nhớ Post-it, lò vi sóng), những kỷ lục tự nhiên khó tin và câu chuyện hậu trường sinh ra những biểu tượng tuổi thơ như Lego, Doraemon, Studio Ghibli, cờ vua...

---

## PHẦN 4. LỘ TRÌNH PHÁT TRIỂN KHO SÁCH BỀN VỮNG (KHÔNG DÀN TRẢI CƠ HỌC)

1. **Chặng 1 — Làm Chín Kho Nền 60 Tập Audio trên các Bộ Đã Mở:**
   - Không vội tạo vỏ rỗng cho cả 25 bộ quy hoạch mới trên giao diện Web; dồn sức hoàn thiện Mùa 1 (`6–8` tập Audio `48kHz`/bộ) cho các bộ hạt nhân `9–15 tuổi` đang mở (*1001 Chuyện Để Nghĩ*, *Mùa Cây Thay Lá Mới*, *Chiếc La Bàn Giữa Rừng Thông Tin*, *Giải Mã Văn Minh*, *Khúc Quanh Lịch Sử*, *Ngọn Đèn Bên Kia Bầu Trời*, *Hạt Giống Tiếng Nói*).
2. **Chặng 2 — Thắp Sáng Kệ VIII (`Giải trí & Kỳ thú`) & Dòng Văn Chương Kinh Điển (`VII.2`):**
   - Ngay khi xưởng hoàn tất bộ `3–5` tập đầu tiên kèm bìa `3:4` chuẩn cho *Tiếng Cười Dưới Tán Sồi*, *Mười Hai Chòm Sao & Con Giáp Kể Chuyện* hoặc *Câu Lạc Bộ Thám Tử Đêm Khuya*, đưa lên thắp sáng **Kệ VIII** tạo cú hích thu hút tự nhiên cho tuổi `9–15`.
3. **Chặng 3 — Mở Rộng Theo Dữ Liệu Nhu Cầu Bạn Đọc (`60%` Demand-driven `NV-09` / *Hộp thư Đồi Mơ* + `40%` Quy hoạch Khai phóng):**
   - Lần lượt đặt hàng các Xưởng sản xuất từ danh mục 25 đề án quy hoạch ở Phần 3 dựa trên tín hiệu mong đợi thật sự của thính giả và phụ huynh.
