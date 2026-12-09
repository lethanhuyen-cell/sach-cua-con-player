# KIẾN TRÚC NỘI DUNG TỔNG THỂ & QUY HOẠCH DANH MỤC 10 NĂM — THƯ VIỆN ĐỒI MƠ (`v3.1`)
### *"Định vị hẹp, tri thức rộng, triết lý sâu" · Audio-First & Bedtime-First · 8 Kệ Toàn Diện · 30 Dòng Nội Dung · 37 Bộ Sách Gốc + Khung Tuyển Chọn Kinh Điển*

| Thuộc tính Hồ sơ | Nội dung Định chuẩn |
| :--- | :--- |
| **Đơn vị thụ hưởng** | **Thư viện Đồi Mơ** (*Dream Hill Library — Thư viện nghe và đọc trước giờ đi ngủ · Copyright © Nancy & Liti*) |
| **Phiên bản chính thức** | **`v3.1` (`07/12/2026` — Phê duyệt sau đối chiếu quốc tế & rà soát `/grill-me`)** |
| **Đối tượng phục vụ** | Trẻ em lớn & Thanh thiếu niên **8–18 tuổi**, **tập trung nguồn lực vào nhóm 9–15 tuổi** (ưu tiên tác phẩm tiếp cận **liên độ tuổi**; kế thừa góc khởi mở nhỏ tuổi) |
| **Trải nghiệm trung tâm** | **Audio-First & Bedtime-First** (nghe trước giờ đi ngủ ≠ nội dung ru ngủ công thức; mặc định 100% `Hết tập dừng êm`) |
| **Tham chiếu đồng bộ** | [GEMINI.md](../../GEMINI.md) · [PRD.md](../specs/PRD.md) · [halls.ts](../../frontend/src/lib/halls.ts) · [knowledge.ts](../../frontend/src/lib/knowledge.ts) · [library_db.json](../../data/library_db.json) |

---

## PHẦN 1. TRIẾT LÝ CHIẾN LƯỢC & NGUYÊN TẮC QUY HOẠCH DANH MỤC (`v3.1`)

### 1.1. Công thức Chiến lược: "Định vị hẹp, tri thức rộng, triết lý sâu"
Thư viện Đồi Mơ không cạnh tranh trực diện với các nền tảng sách nói đại chúng hay mạng xã hội bằng số lượng đầu sách hay thời gian giữ chân cả ngày. Đồi Mơ kiến tạo **một nghi thức buổi tối bền vững trong 15–20 phút cuối cùng của mỗi ngày**:
- *Mỗi tối, một câu chuyện.*
- *Mỗi tối, một điều mới mẻ.*
- *Mỗi tối, thêm một chút hiểu biết về thế giới, con người và chính mình — hoặc một nụ cười thư thái khép lại ngày dài.*

### 1.2. Phân biệt Rạch ròi "Nghe trước giờ đi ngủ" với "Nội dung ru ngủ"
1. **Không đóng khung ru ngủ máy móc:** Không bắt buộc mọi tác phẩm phải chậm đều, thủ thỉ một màu, kết thúc bằng cảnh nhân vật ngáp ngủ hay lặp lại lời chúc ngủ ngon công thức.
2. **Đa dạng cơ chế tự sự (*Narrative Mechanics*):** Kết hợp khảo cứu kể chuyện, tiểu sử nhập vai, radio đối thoại triết học, giải mã bí ẩn thực chứng, lịch sử vật nhỏ quanh giường và đọc văn chương kinh điển toàn văn Việt Nam – Thế giới cho những tối cần lắng dịu.
3. **Giải quyết sự phù hợp buổi tối bằng Khoa học Giấc ngủ & Công thái học Sản phẩm:**
   - **Củng cố trí nhớ phụ thuộc giấc ngủ (*Rasch & Born, 2013; Wilhelm et al., 2008*):** Tiếp nhận tự sự ở trạng thái thư giãn *trước* khi ngủ giúp não củng cố ký ức dài hạn trong pha ngủ sóng chậm (*Slow-Wave Sleep*), miễn là âm thanh **dừng hẳn trước khi não chớm vào pha ngủ N1**.
   - **Kiểm soát kích thích nhận thức trước ngủ (*Descending Arousal Curve — Bartel, Gradisar & Williamson, 2015*):** Thời lượng chuẩn **`14–20 phút/tập` (`~1.800–3.200 từ`)**; 3–5 phút cuối giải quyết trọn vẹn câu hỏi trong tập (**`Zero Cliffhanger`** — cấm bỏ lửng gây ức chế đòi nghe tiếp), âm lượng ấm đồng đều (`-16 LUFS` đến `-18 LUFS`), không tiếng động SFX giật mình, và khóa cứng mặc định **`defaultAutoNext: false` (`Hết tập dừng êm`)**.

### 1.3. Bốn Kỷ luật Quy hoạch Danh mục (`Chốt tại v3.1`)
1. **Toàn cảnh 10 năm rõ nét trên Kệ & Thực đơn Mùa 1 đầy đặn bên trong:** Hiển thị toàn bộ **41 Bộ sách** trải đều 8 Kệ trên giao diện để bạn đọc và phụ huynh thấy trọn tầm vóc Thư viện; mọi bộ sách ở trạng thái *"Đang biên tập"* đều có sẵn **Đề cương Mùa 1 (`3–4 Phần/Cuốn · 12–16 Tập dự kiến`)** phục vụ tra cứu và đo tín hiệu `Quan tâm` (`NV-09`).
2. **Phân ranh giới độc lập tuyệt đối (*MECE*) giữa các bộ sách cùng Kệ:** Mỗi Dòng nội dung có bộ sách chủ lực riêng; các bộ đã mở sớm (*Mùa Cây Thay Lá Mới*, *Chiếc La Bàn Giữa Rừng Thông Tin*, *Hạt Giống Trong Từng Tiếng Nói*, *Mật Mã Hành Tinh Sống*, *Thanh Âm, Sắc Màu & Nghệ Thuật Sống*) giữ thuần khiết đúng Dòng của mình, không ôm chồng sang đề tài của bộ đứng cạnh.
3. **Kỷ luật Đặt tên Trực diện, Đĩnh đạc, Không Sến:** Không lặp lại mô-típ ẩn dụ (*"Chiếc..."*, *"La Bàn"*, *"Đèn..."*, *"...Kể Chuyện"*), không dùng mỹ từ hoa mỹ sáo rỗng; tôn trọng gu thẩm mỹ trưởng thành của độc giả `9–18 tuổi`.
4. **Tỷ lệ Đối thoại Đông – Tây (`40–50% Việt Nam : 50–60% Thế giới`):** Trong các bộ Lịch sử, Tiểu sử, Văn chương kinh điển, Hài hước và Du hành đêm, bắt buộc giữ tỷ trọng cân bằng giữa tinh hoa bản địa Việt Nam và chân trời nhân loại, tổ chức thành các Phần/Cuốn mạch lạc ngay trong từng bộ sách.

### 1.4. Tám Năng lực & Phẩm chất Giáo dục Khai phóng Xuyên suốt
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

Thư viện Đồi Mơ tổ chức thành **8 Kệ Toàn Diện (`2×4` trên di động / `4×2` trên máy tính)** và **30 Dòng Nội Dung Bất Biến (`I.1` – `VIII.4`)**:

```mermaid
flowchart TD
    ROOT["THƯ VIỆN ĐỒI MƠ v3.1 — 8 KỆ · 30 DÒNG · 41 BỘ SÁCH (8–18 TUỔI)"]

    ROOT --> K1["I. KỆ THIÊN NHIÊN & VŨ TRỤ\n(4 Dòng · 5 Bộ sách)"]
    ROOT --> K2["II. KỆ DÒNG CHẢY NHÂN LOẠI\n(5 Dòng · 7 Bộ sách)"]
    ROOT --> K3["III. KỆ THẾ GIỚI HÔM NAY\n(4 Dòng · 4 Bộ sách)"]
    ROOT --> K4["IV. KỆ HIỂU MÌNH & TRƯỞNG THÀNH\n(4 Dòng · 4 Bộ sách)"]
    ROOT --> K5["V. KỆ ĐỜI SỐNG & THỰC HÀNH\n(4 Dòng · 5 Bộ sách)"]
    ROOT --> K6["VI. KỆ TƯ DUY & TRIẾT HỌC\n(3 Dòng · 4 Bộ sách)"]
    ROOT --> K7["VII. KỆ VĂN CHƯƠNG & NGHỆ THUẬT\n(5 Dòng · 7 Bộ sách)"]
    ROOT --> K8["VIII. KỆ GIẢI TRÍ & KỲ THÚ\n(4 Dòng · 5 Bộ sách)"]
```

### Bảng Đặc tả 30 Dòng Nội dung (`BookLineCode` trong Hệ thống)

| Kệ (Slug) | Mã Dòng | Tên Dòng Nội dung | Phạm vi & Lý do Tồn tại trên Hành trình Trưởng thành (`8–18t`) |
| :--- | :-: | :--- | :--- |
| **I. Thiên nhiên & Vũ trụ** (`thien-nhien-vu-tru`) | `I.1` | **Vũ trụ & Bầu trời đêm** | Mặt Trăng, Hệ Mặt Trời, đời sống các vì sao, hố đen, thiên hà & lịch sử quan sát bầu trời. |
| | `I.2` | **Trái Đất, Đại dương & Khí hậu** | Địa chất kiến tạo, núi lửa, đại dương sâu, gió mùa, biến đổi khí hậu & sinh thái hành tinh. |
| | `I.3` | **Muôn loài, Sinh thái & Tiến hóa** | Tập tính động thực vật, mạng lưới nấm – rừng già, vi sinh vật và 4 tỷ năm tiến hóa sự sống. |
| | `I.4` | **Vật lý, Hóa học & Lịch sử Phát kiến** | Quy luật vật lý – hóa học đời thường, thế giới vi mô và tiểu sử bí mật các vật dụng quanh ta. |
| **II. Dòng chảy Nhân loại** (`dong-chay-nhan-loai`) | `II.1` | **Khảo cổ & Các nền văn minh cổ đại** | Những đô thị cổ, di chỉ khảo cổ, thành tựu và tuyến giao thương nối các nền văn minh. |
| | `II.2` | **Bước ngoặt lịch sử Việt Nam & Thế giới** | Các khúc rẽ định mệnh trong lịch sử Việt Nam và thế giới qua bằng chứng, địa thế, con người. |
| | `II.3` | **Bản sắc, Phong thổ & Làng nghề Đất Việt** | Bốn mùa quê hương, làng nghề thủ công, phong tục, di sản và huyền tích văn hóa Việt Nam. |
| | `II.4` | **Địa văn hóa & Đời sống các dân tộc** | Bản đồ văn hóa năm châu và những chuyến tàu đêm du hành tĩnh lặng qua các miền đất. |
| | `II.5` | **Tiểu sử & Những người mở đường** | Cuộc đời thật từ thuở thiếu thời đầy hoài nghi, thất bại tới lựa chọn để đời của danh nhân VN & thế giới. |
| **III. Thế giới Hôm nay** (`the-gioi-hom-nay`) | `III.1` | **Thế giới số, Truyền thông, Thuật toán & AI** | Internet, mạng xã hội, thuật toán gợi ý, trí tuệ nhân tạo, an toàn dữ liệu & sức đề kháng tin giả. |
| | `III.2` | **Kinh tế học đời thường, Đồng tiền & Thương mại** | Bản chất đồng tiền, tiết kiệm, giá trị sức lao động, lạm phát và chuỗi cung ứng toàn cầu. |
| | `III.3` | **Luật lệ, Công bằng, Quyền & Trách nhiệm công dân** | Vì sao xã hội cần luật pháp, quyền trẻ em, công bằng và trách nhiệm của người công dân trẻ. |
| | `III.4` | **Thế giới nghề nghiệp & Chân trời tương lai** | Một ngày làm việc thật sự của các nghề nghiệp đương đại và những năng lực tương lai. |
| **IV. Hiểu mình & Trưởng thành** (`hieu-minh-truong-thanh`) | `IV.1` | **Cơ thể, Bộ não & Giấc ngủ tuổi đang lớn** | Sinh học dậy thì văn minh, bộ não thiếu niên tái cấu trúc, khoa học giấc ngủ & sức bền thể chất. |
| | `IV.2` | **Thế giới nội tâm, Cảm xúc & Bản lĩnh tinh thần** | Gọi tên nỗi buồn, lo âu, tự ti, cô đơn; xây lòng tự trọng lành mạnh & bản lĩnh đứng dậy sau vấp ngã. |
| | `IV.3` | **Tình bạn, Gia đình, Tình cảm & Thấu cảm** | Kết bạn chân thành, ranh giới cá nhân, đối diện bắt nạt, rung động đầu đời & thấu hiểu gia đình. |
| | `IV.4` | **Nghệ thuật Tự học sâu, Tập trung & Quản trị bản thân** | Khoa học ghi nhớ, đọc sâu không học vẹt, rèn sự tập trung và kỷ luật tự chủ bền bỉ. |
| **V. Đời sống & Thực hành** (`doi-song-thuc-hanh`) | `V.1` | **Văn hóa Ẩm thực & Chuyện góc bếp** | Khoa học và văn hóa trong từng món ăn, lịch sử muối – trà – gia vị và niềm vui căn bếp ấm. |
| | `V.2` | **Đôi tay Khéo léo, Không gian sống & Thủ công** | Chăm sóc góc riêng, trồng cây, làm đồ thủ công và niềm vui tự tay tạo tác vật dụng đời thường. |
| | `V.3` | **Kỹ năng An toàn, Sinh tồn & Tự lập đời thực** | Sơ cứu cơ bản, ứng phó khẩn cấp, an toàn nước/lửa/di chuyển và kỹ năng xoay xở độc lập. |
| | `V.4` | **Tinh thần Thể thao & Chuyện đẹp trên đấu trường** | Lịch sử các môn thể thao, ý chí vượt giới hạn, tinh thần đồng đội và sự cao thượng. |
| **VI. Tư duy & Triết học** (`tu-duy-triet-hoc`) | `VI.1` | **Triết học nhân sinh & Những câu hỏi lớn** | Đối thoại về hạnh phúc, tự do, công bằng, cái thiện, ý nghĩa sống & lịch sử tư tưởng Đông – Tây. |
| | `VI.2` | **Tư duy phản biện, Logic & Nhận diện ngụy biện** | Thiên kiến nhận thức, các bẫy ngụy biện đám đông, suy luận bằng chứng và tư duy độc lập. |
| | `VI.3` | **Tư duy Toán học, Xác suất & Vẻ đẹp hình mẫu** | Câu chuyện về con số 0, vô cực, mật mã học, tư duy xác suất ra quyết định & hình học tự nhiên. |
| **VII. Văn chương & Nghệ thuật** (`van-chuong-nghe-thuat`) | `VII.1` | **Thần thoại, Sử thi & Cổ tích nguyên bản** | Thần thoại Hy Lạp, Bắc Âu, Ai Cập, Á Đông và sử thi kể lại giàu chiều sâu nhân văn. |
| | `VII.2` | **Văn chương Kinh điển Thế giới & Việt Nam kể đêm** | Truyện ngắn và kiệt tác *Public Domain* Việt Nam & thế giới dịch/biên tập mới cho giờ nghe tối. |
| | `VII.3` | **Thế giới Truyện Hư cấu Độc quyền Đồi Mơ** | Đồng thoại, tiểu thuyết phiêu lưu kỳ ảo và khoa học viễn tưởng nhân văn nguyên bản Đồi Mơ. |
| | `VII.4` | **Vẻ đẹp Tiếng Việt, Thi ca & Nghệ thuật biểu đạt** | Từ nguyên tiếng Việt, nhạc tính thanh điệu, ca dao, thi ca Việt và nghệ thuật lắng nghe – trò chuyện. |
| | `VII.5` | **Âm nhạc, Hội họa, Kiến trúc, Điện ảnh & Thẩm mỹ** | Thường thức âm nhạc, hội họa, kiến trúc, điện ảnh và nghệ thuật màu sắc – phong cách cá nhân (*GU.*). |
| **VIII. Giải trí & Kỳ thú** (`giai-tri-ky-thu`) | `VIII.1` | **Tiếng cười Đêm & Chuyện Hóm hỉnh** | Truyện cười thông minh dân gian Việt Nam – thế giới và chuyện tuổi học trò dí dỏm thư giãn cuối ngày. |
| | `VIII.2` | **Trinh thám Thông minh & Bí ẩn Chưa Lời Giải** | Vụ án suy luận logic thanh lịch (0 máu me kinh dị) và các bí ẩn lịch sử – tự nhiên kỳ thú. |
| | `VIII.3` | **Chòm sao, Cung mệnh & Văn hóa Biểu tượng** | Truyền thuyết 12 chòm sao hoàng đạo, 12 con giáp, lịch tiết khí & sắc màu tính cách văn minh *(0 mê tín)*. |
| | `VIII.4` | **Chuyện Lạ Có Thật & Hậu trường Văn hóa Trẻ** | Phát minh tình cờ, kỷ lục tự nhiên khó tin và hậu trường ra đời Lego, cờ vua, Ghibli, Doraemon... |

---

## PHẦN 3. DANH MỤC CHÍNH THỨC 37 BỘ SÁCH ĐỒI MƠ (`v3.2` — Tinh gọn hư cấu tự sáng tác, chờ bổ sung Kinh điển Văn học Thế giới & Việt Nam)

### Kệ I — Thiên nhiên & Vũ trụ (`5 Bộ`)
1. **`[ĐÃ MỞ XƯỞNG]` Lim và Vacci trong thế giới diệu kỳ** (`lim-va-me-vacci` · `I.3` · `6–10t` Khởi mở): `21/195` tập đồng thoại sinh học thực chứng qua 10 Cuốn tự nhiên.
2. **`[ĐÃ MỞ XƯỞNG]` Những Ngọn Đèn Bên Kia Bầu Trời** (`nhung-ngon-den-ben-kia-bau-troi` · `I.1` · `8–16t`): 20 đêm thiên văn từ Mặt Trăng, Hệ Mặt Trời tới đời sống các vì sao và Ngân Hà.
3. **`[ĐÃ MỞ XƯỞNG]` Mật Mã Hành Tinh Sống** (`mat-ma-hanh-tinh-xanh` · `I.2` · `10–18t`): Lòng Trái Đất, kiến tạo mảng, núi lửa, đại dương sâu, gió mùa và khí hậu hành tinh.
4. **`[ĐÃ MỞ XƯỞNG]` Thế Giới Vi Mô & Quy Luật Vạn Vật** (`the-gioi-vi-mo-va-quy-luat-van-vat` · `I.4` · `10–18t`): Nghịch lý vật lý, hóa học đời thường và **tiểu sử bí mật của những vật dụng nhỏ quanh giường ngủ** (chiếc gối, kính cận, bút chì, khóa kéo...).
5. **`[QUY HOẠCH MÙA 1]` Bốn Tỷ Năm Sự Sống** (`ban-giao-huong-bon-ty-nam` · `I.3` · `10–17t`): Lịch sử tiến hóa kịch tính từ tế bào đầu tiên dưới đáy biển nóng, kỷ nguyên khủng long, mạng lưới nấm rừng già đến chuỗi xoắn DNA.

### Kệ II — Dòng chảy Nhân loại (`6 Bộ`)
6. **`[ĐÃ MỞ XƯỞNG]` Giải Mã Các Nền Văn Minh** (`giai-ma-cac-nen-van-minh` · `II.1` · `11–18t`): Thám hiểm khảo cổ các nền văn minh cổ – trung đại qua những hiện vật ngủ yên dưới lòng đất.
7. **`[ĐÃ MỞ XƯỞNG]` Những Khúc Quanh Lịch Sử** (`nhung-khuc-quanh-lich-su` · `II.2` · `10–18t`): Bước ngoặt định mệnh của lịch sử **Việt Nam (`50%`) & Thế giới (`50%`)** qua bằng chứng khảo cổ, thủy văn và địa chiến lược.
8. **`[ĐÃ MỞ XƯỞNG]` Đèn Lồng Kể Chuyện Đất Việt** (`den-long-ke-chuyen-dat-viet` · `II.3` · `8–14t`): Bốn mùa quê hương, bàn tay nghệ nhân làng nghề cổ, phong tục và huyền tích dân gian Việt.
9. **`[QUY HOẠCH MÙA 1]` Bản Đồ Văn Hóa Năm Châu** (`nhung-mai-nha-duoi-cung-bau-troi` · `II.4` · `9–16t`): Khảo cứu nhân học sống động về nếp nhà, bữa ăn, chợ phiên và lễ hội của các dân tộc từ Bắc Cực, thảo nguyên Mông Cổ tới Andes và Địa Trung Hải.
10. **`[QUY HOẠCH MÙA 1]` Khi Họ Trạc Tuổi Mười Hai** (`khi-ho-trac-tuoi-muoi-hai` · `II.5` · `9–16t`): Tiểu sử nhập vai về tuổi niên thiếu đầy bỡ ngỡ và bước ngoặt tìm thấy lẽ sống của danh nhân **Việt Nam (`50%`: Hải Thượng Lãn Ông, Lê Quý Đôn, Yersin, Đặng Văn Ngữ, Lương Định Của...)** và **Thế giới (`50%`: Faraday, Marie Curie, Da Vinci, Darwin...)**.
11. **`[QUY HOẠCH MÙA 1]` Những Con Đường Nối Thế Giới** (`nhung-con-duong-noi-the-gioi` · `II.1 + II.4` · `11–18t`): Lịch sử giao thương qua Con đường Tơ lụa, Hải trình Gia vị Đông Nam Á, thương cảng Óc Eo – Hội An và những tuyến đường đổi thay bản đồ nhân loại.

### Kệ III — Thế giới Hôm nay (`4 Bộ`)
12. **`[ĐÃ MỞ XƯỞNG]` Chiếc La Bàn Giữa Rừng Thông Tin** (`chiec-la-ban-giua-rung-thong-tin` · `III.1` · `10–16t`): Chuyên sâu thuần khiết về Internet, thuật toán gợi ý, trí tuệ nhân tạo, deepfake, sức đề kháng tin đồn và văn hóa an toàn số.
13. **`[QUY HOẠCH MÙA 1]` Câu Chuyện Của Đồng Tiền** (`tu-chiec-vi-nho-ra-the-gioi-lon` · `III.2` · `9–16t`): Kinh tế học đời thường — lịch sử tiền tệ, giá trị sức lao động, lạm phát, tâm lý tiêu dùng và hành trình chuỗi cung ứng toàn cầu.
14. **`[QUY HOẠCH MÙA 1]` Luật Chơi Của Xã Hội Văn Minh** (`luat-choi-cua-xa-hoi-van-minh` · `III.3` · `10–17t`): Qua những phiên tòa giả định và tình huống thực tế, giải thích bản chất luật pháp, công bằng, quyền trẻ em và trách nhiệm công dân.
15. **`[QUY HOẠCH MÙA 1]` Một Ngày Trong Thế Giới Nghề Nghiệp** (`mot-ngay-trong-the-gioi-nghe-nghiep` · `III.4` · `11–18t`): Theo chân một ca làm việc thật của bác sĩ, kiến trúc sư, kỹ sư cầu đường, nhà khảo cổ, kỹ sư AI, nghệ nhân... để hiểu các nghề nghiệp giải quyết vấn đề gì cho xã hội.

### Kệ IV — Hiểu mình & Trưởng thành (`4 Bộ`)
16. **`[ĐÃ MỞ XƯỞNG]` Mùa Cây Thay Lá Mới** (`mua-cay-thay-la-moi` · `IV.1` · `9–14t`): Chuyên sâu y sinh học ấm áp về cơ thể dậy thì, tái cấu trúc bộ não tuổi 12, đồng hồ sinh học giấc ngủ và bảo vệ sức bền thể chất.
17. **`[QUY HOẠCH MÙA 1]` Thế Giới Bên Trong Mình** (`the-gioi-ben-trong-minh` · `IV.2` · `11–18t`): Tâm lý học thiếu niên không phán xét — đọc tên sự cô đơn, áp lực so sánh, nỗi sợ thất bại, xây dựng lòng tự trọng và bản lĩnh nội tâm.
18. **`[QUY HOẠCH MÙA 1]` Giữa Mình Với Mọi Người** (`nhung-chiec-cau-giua-chung-ta` · `IV.3` · `10–17t`): Kể đa điểm nhìn về tình bạn, áp lực đám đông, cách giữ ranh giới cá nhân, rung động đầu đời và sự thấu hiểu hai thế hệ trong gia đình.
19. **`[QUY HOẠCH MÙA 1]` Nghệ Thuật Tự Học & Tập Trung** (`la-ban-cua-nguoi-tu-chu` · `IV.4` · `10–17t`): Khoa học thần kinh về sự tập trung sâu, cơ chế ghi nhớ dài hạn không học vẹt, cách đặt câu hỏi tự học và rèn thói quen tự chủ.

### Kệ V — Đời sống & Thực hành (`5 Bộ`)
20. **`[ĐÃ MỞ XƯỞNG]` Tiểu Hạt Dẻ Thích Ăn Vụng** (`tieu-hat-de-thich-an-vung` · `V.1` · `8–15t`): `23` tập truyện góc bếp đa văn hóa và hóa lý thực phẩm qua đôi mắt chú mèo tai cụp.
21. **`[QUY HOẠCH MÙA 1]` Lịch Sử Muối, Trà & Gia Vị** (`lich-su-ngon-lanh-cua-muoi-tra-va-gia-vi` · `V.1 + II.4` · `9–17t`): Hành trình văn hóa và hàng hải của muối, trà, tiêu, quế, cacao, nước mắm — những nguyên liệu định hình lịch sử bàn ăn Việt Nam và thế giới.
22. **`[QUY HOẠCH MÙA 1]` Đôi Tay Khéo & Không Gian Sống** (`goc-nho-tinh-tuom-va-doi-tay-tao-tac` · `V.2` · `8–15t`): Niềm vui tự tay trồng cây, sửa vật dụng nhỏ, làm đồ thủ công mộc mạc và sắp xếp góc học tập thoáng đãng.
23. **`[QUY HOẠCH MÙA 1]` Bình Tĩnh Xoay Xở Giữa Đời Thực** (`binh-tinh-xoay-xo-giua-doi-thuc` · `V.3` · `9–16t`): Cẩm nang tình huống về an toàn và tự lập — sơ cứu cơ bản, xử lý khi lạc đường, an toàn điện/lửa/nước, ứng phó thiên tai và tự bảo vệ nơi công cộng.
24. **`[QUY HOẠCH MÙA 1]` Phía Sau Vạch Đích** (`phia-sau-vach-dich` · `V.4` · `9–17t`): Những câu chuyện có thật về ý chí, chiến thuật và lòng cao thượng trên sân cỏ, đường chạy Olympic, đỉnh núi cao và bàn cờ vua.

### Kệ VI — Tư duy & Triết học (`4 Bộ`)
25. **`[ĐÃ MỞ XƯỞNG]` 1001 Chuyện Để Nghĩ** (`1001-chuyen-de-nghi` · `VI.1` · `11–18t`): Radio Đồi Mơ 21:00 cùng Giáo sư Cú giải đáp 50 câu hỏi nhân sinh, đạo đức và lựa chọn không có trong đề thi.
26. **`[QUY HOẠCH MÙA 1]` Đối Thoại Cùng Các Triết Gia** (`nhung-la-thu-tu-khu-vuon-triet-hoc` · `VI.1` · `11–18t`): Hành trình lịch sử tư tưởng đối thoại Đông – Tây từ Đức Phật, Khổng Tử, Lão Tử, Nguyễn Trãi tới Socrates, Aristotle và triết học Khắc kỷ.
27. **`[QUY HOẠCH MÙA 1]` Bẫy Tư Duy & Ngụy Biện** (`chiec-kinh-lup-cua-tri-oc` · `VI.2` · `10–17t`): Giải phẫu các thiên kiến nhận thức và lỗi ngụy biện phổ biến nhất trong trường học, quảng cáo, mạng xã hội và tranh luận đời thường.
28. **`[QUY HOẠCH MÙA 1]` Tư Duy Toán Học & Xác Suất** (`nhung-con-so-ke-chuyen-dem` · `VI.3` · `10–17t`): Vẻ đẹp của toán học không công thức — số 0, mật mã học, hình học tự nhiên, nghịch lý thống kê và tư duy xác suất giúp ra quyết định sáng suốt.

### Kệ VII — Văn chương & Nghệ thuật (`4 Bộ Sách Đồi Mơ + 5 Bộ Đồi Mơ Giới Thiệu = 9 Bộ`)
29. **`[ĐÃ MỞ XƯỞNG · SÁCH ĐỒI MƠ]` Hạt Giống Trong Từng Tiếng Nói** (`hat-giong-trong-tung-tieng-noi` · `VII.4` · `9–16t`): Chuyên sâu từ nguyên tiếng Việt, từ láy, ca dao lục bát, thi ca Việt Nam qua các thời kỳ và nghệ thuật lắng nghe – trò chuyện.
30. **`[ĐÃ MỞ XƯỞNG · SÁCH ĐỒI MƠ]` Thanh Âm, Sắc Màu & Nghệ Thuật Sống** (`thanh-am-sac-mau-va-nghe-thuat-song` · `VII.5` · `10–18t`): Thường thức âm nhạc cổ điển – dân gian, câu chuyện đằng sau các bức danh họa, kiến trúc và điện ảnh.
31. **`[ĐÃ LÊN KỆ PILOT · SÁCH ĐỒI MƠ]` GU. — Thời Trang, Màu Sắc & Nghệ Thuật Phong Cách** (`gu-thoi-trang-va-phong-cach` · `VII.5 + V.2` · `11–18t`): Giáo dục thẩm mỹ cá nhân, quy luật màu sắc – chất liệu, lịch sử trang phục và phong cách sống tinh tế (`8 Phần · 64 Chương`).
32. **`[QUY HOẠCH MÙA 1 · SÁCH ĐỒI MƠ]` Thần Thoại & Sử Thi Thế Giới** (`nhung-huyen-thoai-thuo-binh-minh` · `VII.1` · `9–16t`): Thần thoại Hy Lạp, Bắc Âu, Ai Cập, Ấn Độ và sử thi Đông Nam Á – Việt Nam kể lại bằng ngôn ngữ văn chương sang trọng.
33. **`[ĐỒI MƠ GIỚI THIỆU · HỢP TUYỂN]` Tuyển Tập Truyện Ngắn Kinh Điển** (`den-khuya-doc-truyen-kinh-dien` · `VII.2` · `9–18t`): Tuyển chọn kiệt tác *Public Domain* **Việt Nam (`50%`: Thạch Lam, Nguyễn Dữ, Nguyễn Khuyến, truyện xưa chọn lọc...)** và **Thế giới (`50%`: O. Henry, Andersen, Wilde, Chekhov, Tagore...)** biên tập vừa vặn 18 phút nghe đêm.
38. **`[ĐỒI MƠ GIỚI THIỆU · KINH ĐIỂN VN · MÙA I]` Lá Cờ Thêu Sáu Chữ Vàng** (`la-co-theu-sau-chu-vang` · `VII.2 + II.3` · `9–16t`): Ấn bản đọc đêm toàn văn kiệt tác văn chương lịch sử của **Nguyễn Huy Tưởng** (`1912–1960`) về thiếu niên anh hùng Trần Quốc Toản (`Tập 00` Mở quyển + `12` Đêm).
39. **`[ĐỒI MƠ GIỚI THIỆU · KINH ĐIỂN VN · MÙA I]` Lĩnh Nam Chích Quái — Huyền Tích Đất Việt** (`linh-nam-chich-quai` · `VII.1 + II.3` · `9–18t`): Ấn bản chuyển ngữ văn chương đọc đêm kho tàng huyền sử thế kỷ XIV–XV của **Trần Thế Pháp · Vũ Quỳnh & Kiều Phú** (`Tập 00` Mở quyển + `14` Đêm).
40. **`[ĐỒI MƠ GIỚI THIỆU · KINH ĐIỂN THẾ GIỚI · MÙA I]` Hai Vạn Dặm Dưới Đáy Biển** (`hai-van-dam-duoi-day-bien` · `VII.2 + I.2` · `9–18t`): Ấn bản chuyển ngữ mới từ nguyên tác năm `1870` của **Jules Verne** (`1828–1905`), hải trình trên tàu ngầm *Nautilus* xuyên năm đại dương (`Tập 00` Mở quyển + `18` Đêm).
41. **`[ĐỒI MƠ GIỚI THIỆU · KINH ĐIỂN THẾ GIỚI · MÙA I]` Sherlock Holmes — Những Vụ Suy Luận Kinh Điển** (`sherlock-holmes-nhung-vu-suy-luan-kinh-dien` · `VII.2 + VIII.2 + VI.2` · `10–18t`): Tuyển chọn và chuyển ngữ toàn văn `6` vụ án suy luận trí tuệ thuần khiết, **0 án mạng máu me** của **Arthur Conan Doyle** (`1859–1930`) (`Tập 00` Mở quyển + `12` Đêm).

### Kệ VIII — Giải trí & Kỳ thú (`4 Bộ`)
34. **`[ƯU TIÊN ĐỢT 1]` Tiếng Cười Dưới Tán Sồi** (`tieng-cuoi-duoi-tan-soi` · `VIII.1` · `8–16t`): Truyện cười thông minh dân gian **Việt Nam (`50%`: Trạng Quỳnh, Bác Ba Phi, tiếu lâm trí tuệ, chuyện hóm hỉnh học trò)** và **Thế giới (`50%`: Nasreddin, giai thoại danh nhân dí dỏm)** xả sạch mệt mỏi cuối ngày.
35. **`[QUY HOẠCH MÙA 1]` Hồ Sơ Những Bí Ẩn Chưa Khép Lại** (`ho-so-nhung-bi-an-chua-khep-lai` · `VIII.2 + I.2` · `10–18t`): Giải mã các bí ẩn lịch sử và tự nhiên kỳ thú (Bản thảo Voynich, tượng đá đảo Phục Sinh, cơ chế Antikythera, di chỉ cổ dưới đáy biển...) bằng tư duy khoa học thực chứng.
36. **`[ƯU TIÊN ĐỢT 1]` 12 Chòm Sao & 12 Con Giáp** (`muoi-hai-chom-sao-va-con-giap-ke-chuyen` · `VIII.3` · `9–17t`): Truyền thuyết bầu trời 12 cung hoàng đạo phương Tây, 12 con giáp & 24 tiết khí phương Đông cùng tâm lý học tính cách tích cực giúp thấu hiểu bản thân và bao dung với bạn bè (**0% bói toán mê tín hay hù dọa vận hạn**).
37. **`[QUY HOẠCH MÙA 1]` Thế Giới Thật Kỳ Quặc!** (`the-gioi-that-ky-quac` · `VIII.4` · `8–16t`): Những phát minh tình cờ làm đổi thay đời sống, kỷ lục sinh học khó tin và chuyện hậu trường sinh ra Lego, cờ vua, Doraemon, Studio Ghibli...

---

## PHẦN 4. MA TRẬN ƯU TIÊN SẢN XUẤT "KHO NỀN 60 TẬP AUDIO (`9–15 TUỔI`)"

Để thắp sáng đồng đều cả 8 Kệ trên Sảnh và cân bằng độ tuổi `9–15` (bên cạnh `43` tập Audio hiện có của *Lim và Vacci* & *Tiểu Hạt Dẻ*), kế hoạch đặt hàng sản xuất Đợt 1 phân bổ theo **4 Nhóm Nhu Cầu Buổi Tối**:

| Nhóm Nhu cầu Buổi tối | Tỷ trọng | Bộ sách Mũi nhọn Đặt hàng Xưởng Đợt 1 (`5–8 tập Audio 48kHz/bộ`) | Vai trò Chiến lược |
| :--- | :-: | :--- | :--- |
| **1. Mở Màn Kệ VIII & Văn Chương Kinh Điển** | **`35%`** *(~22 tập)* | • **12 Chòm Sao & 12 Con Giáp (`VIII.3`):** `6` tập<br>• **Tiếng Cười Dưới Tán Sồi (`VIII.1`):** `5` tập<br>• **Hồ Sơ Những Bí Ẩn Chưa Khép Lại (`VIII.2`):** `5` tập<br>• **Tuyển Tập / Đầu sách Kinh điển VH Thế giới & Việt Nam (`VII.2`):** `6` tập | **Phễu thu hút tự nhiên & Xả căng thẳng tối muộn**: Thắp sáng Kệ VIII và đưa các tác phẩm văn chương kinh điển vào phục vụ giờ nghe tối. |
| **2. Khám phá Vũ trụ, Văn minh & Đất Việt** | **`30%`** *(~18 tập)* | • **Những Ngọn Đèn Bên Kia Bầu Trời (`I.1`):** `5` tập<br>• **Giải Mã Các Nền Văn Minh (`II.1`):** nâng lên `6` tập<br>• **Những Khúc Quanh Lịch Sử (`II.2`)** & **Đèn Lồng Đất Việt (`II.3`):** `4` tập/bộ | **Trụ cột Tò mò & Bản sắc**: Kết nối đối thoại Đông – Tây và trải nghiệm nghe chung liên độ tuổi trong gia đình. |
| **3. Hiểu mình, Tư duy & Câu hỏi lớn** | **`20%`** *(~12 tập)* | • **1001 Chuyện Để Nghĩ (`VI.1` — Giáo sư Cú):** nâng lên `8` tập<br>• **Mùa Cây Thay Lá Mới (`IV.1`):** `5` tập đầu | **Điểm tựa Tâm hồn**: Đồng hành tin cậy cùng tuổi dậy thì và chuyển cấp. |
| **4. Thế giới Số & Thẩm mỹ Đương đại** | **`15%`** *(~8 tập)* | • **Chiếc La Bàn Giữa Rừng Thông Tin (`III.1`):** `5` tập đầu (Internet, Thuật toán, AI)<br>• **GU. (`VII.5`):** nghiệm thu Pilot `3` tập + `1` dẫn nhập | **Bản lĩnh Thời đại**: Nuôi dưỡng sức đề kháng thông tin số và gu thẩm mỹ cá nhân. |

---

## PHẦN 5. KIẾN TRÚC 3 NGĂN KỆ VII & ẤN HIỆU XUYÊN KỆ “NHỮNG ĐÊM ĐỌC SÁCH CÙNG ĐỒI MƠ”

> **Triết lý tuyển chọn cốt lõi:** Thư viện Đồi Mơ không ôm đồm toàn bộ sách văn học kinh điển thiếu nhi đại trà, mà chỉ tuyển chọn những tác phẩm **đẹp về văn chương, giàu trí tưởng tượng, sâu sắc về nhân văn, không nặng tính giáo huấn** — có khả năng làm giàu đời sống nội tâm của một đứa trẻ khi được lắng nghe từng chút một mỗi tối trước giờ đi ngủ.

### 5.1. Kiến trúc 3 Ngăn bên trong `Kệ VII — Văn chương & Nghệ thuật` và Cơ chế Liên kệ
1. **Giữ trọn lưới `8 Kệ Toàn Diện` (`2×4` di động · `4×2` máy tính)** trên Sảnh chính; bên trong **Kệ VII (`/halls/van-chuong-nghe-thuat`)** tách bạch thành **3 Ngăn kệ gỗ sồi** theo tư cách tác giả (`classicShelf` trong `KnowledgeMetadata`):
   - **Ngăn I — Tác phẩm Nguyên bản Đồi Mơ (`original`):** Sáng tác hư cấu, vẻ đẹp tiếng Việt, cảm thụ nghệ thuật và các bộ tuyển tập do đội ngũ Đồi Mơ biên soạn.
   - **Ngăn II — Kinh điển Văn chương Việt Nam (`vietnam_classic`):** Trang văn, truyện lịch sử và cổ tích kinh điển Việt Nam thuộc phạm vi công cộng — Đồi Mơ tuyển chọn và đọc đêm toàn văn.
   - **Ngăn III — Kinh điển Văn chương Thế giới (`world_classic`):** Kiệt tác văn chương và minh triết phương Đông – phương Tây thuộc phạm vi công cộng — Đồi Mơ chuyển ngữ mới và đọc đêm toàn văn.
   - *Trạng thái khung kệ chờ tuyển chọn:* Khi Ngăn II hoặc Ngăn III chưa nạp đầu sách cụ thể, giao diện hiển thị tấm thẻ thư phòng trang nhã *“Đang tuyển chọn Mùa I · Những Đêm Đọc Sách Cùng Đồi Mơ”* đặt trên thanh gỗ sồi (0 emoji).
2. **Quy tắc Định vị & Liên kệ cho Sách Lịch sử và Minh triết Kinh điển:**
   - **Văn học lịch sử, dã sử & huyền tích văn chương** *(ví dụ: Nguyễn Huy Tưởng, Lĩnh Nam chích quái, Truyền kỳ mạn lục, tiểu thuyết lịch sử)*: Đặt Kệ chính tại **Kệ VII** (Ngăn II hoặc Ngăn III, `VII.2` / `VII.1`) và gắn dòng phụ `secondaryLines: ['II.2']` hoặc `['II.3']` để hệ thống **tự động hiển thị đồng thời bên Kệ II — Dòng chảy Nhân loại**.
   - **Sử học & Khảo cứu lịch sử kinh điển thuần túy** *(ví dụ: trích tuyển Việt Nam sử lược — Trần Trọng Kim, Câu chuyện Nhân loại — Van Loon)*: Đặt Kệ chính tại **Kệ II — Dòng chảy Nhân loại** (`II.2` / `II.1`).
   - **Minh triết & Triết học cổ điển phương Đông** *(ví dụ: Ngụ ngôn Trang Tử, Liệt Tử, Trà thư)*: Liên thông giữa **Kệ VII (Ngăn III)** và **Kệ VI — Tư duy & Triết học (`VI.1`)**.
3. **Chuyên mục Xuyên kệ theo Mùa ngoài Sảnh chính (`Những Đêm Đọc Sách Cùng Đồi Mơ`):**
   - Mỗi mùa chỉ chọn `2–4` tác phẩm đặc biệt (gắn nhãn `readingSeason`, ví dụ `"Mùa I"` kèm `librarianNote` trong `/admin`), quy tụ xuyên kệ từ Kệ VII, Kệ II, Kệ VI.
   - Khi chưa gắn sách Mùa đọc, dải chuyên mục trên Sảnh chính **tự động ẩn gọn 100%**; ngay khi có đầu sách đầu tiên lên kệ, chuyên mục **tự động bật sáng**.

### 5.2. Chuẩn Ấn bản Toàn văn (`Unabridged 100%`) & Nghi thức “Người Thủ Thư”
1. **Chuyển ngữ & Đọc Toàn văn Nguyên tác 100% (`25–45 đêm/cuốn` với tiểu thuyết dài):**
   - Dịch trọn vẹn câu chữ nguyên tác, tuyệt đối không tóm tắt khô hay cắt lược cốt truyện.
   - Chương nào dài `35–40 phút` được chia thành `Đêm A / Đêm B` tại một **điểm lắng tự nhiên (`Zero Cliffhanger`)** để mỗi đêm vừa vặn `15–20 phút` (`~2.000–3.200 từ`), mặc định `Hết tập dừng êm`.
2. **Nghi thức Người Thủ Thư (Bảo toàn quyền nhân thân tác giả gốc & Điều 1 `GEMINI.md`):**
   - **`Tập 00` — Lời Mở Quyển (`3–4 phút`):** Giới thiệu tác giả, hoàn cảnh ra đời và lý do Đồi Mơ chọn đọc cuốn sách này trong Mùa đọc.
   - **Đầu mỗi đêm (`20–30 giây` · `2–3 câu`):** Đặt đoạn dẫn ngắn in nghiêng ngăn cách bằng dấu `* * *` trước văn bản nguyên tác (nhắc khẽ mạch đêm trước hoặc giải nghĩa trước 1 cổ ngữ/điển tích khó để không ngắt mạch văn).
   - **Cuối mỗi đêm (`0 lời bình`):** Dừng thẳng ở câu văn nguyên tác và hạ âm êm; cấm tuyệt đối phần bình giảng rút bài học hay hộp phụ cuối tập để văn chương tự thực hiện công việc của nó.

### 5.3. Cổng Thẩm định Pháp chế Bản quyền & Đạo đức Tiếp nhận (Điều 6)
1. **Sạch Bản quyền Văn bản, Bản dịch & Nhãn hiệu (`Luật SHTT VN — mốc > 50 năm sau năm tác giả mất`):**
   - Chỉ khai thác nguyên tác đã thuộc *Public Domain* (tác giả mất trước `1976`), giữ nguyên tên tác giả gốc trên trường `author`.
   - **Bắt buộc tự dịch/chuyển ngữ mới từ nguyên tác:** nghiêm cấm dùng các bản dịch tiếng Việt chưa hết 50 năm bảo hộ sau năm dịch giả mất (ví dụ bản dịch của học giả Nguyễn Hiến Lê — mất `1984`, còn bảo hộ đến hết `2034`; hoặc tác phẩm của Thanh Tịnh — mất `1988`).
   - **Tạm gác các đầu sách vướng Nhãn hiệu thương mại (Trademark) quốc tế gắt** (*Hoàng tử bé / Le Petit Prince*, *Thế giới thỏ Peter / Peter Rabbit™*) sang giai đoạn có NXB liên kết chính thức; loại ngay từ vòng chọn sách các cuốn nặng định kiến chủng tộc/tôn giáo xuyên suốt (*The Water-Babies*).
2. **Đặt bối cảnh thời đại & Phân tầng tâm thế buổi tối:**
   - Với kiệt tác có đôi chỗ mang dấu ấn ngôn ngữ thế kỷ 19 hoặc kết cục buồn giàu lòng trắc ẩn (*Oscar Wilde, Andersen, Khu vườn bí mật, Bên kia ngọn gió phương Bắc*): giữ trung thực văn bản toàn văn, dùng 1 câu trong Lời khơi của Thủ thư để đặt bối cảnh lịch sử, gắn dải tuổi *Suy tưởng (`10–18 tuổi`, `curious_evening`)* để không tự động phát ngẫu nhiên vào giờ ngủ của trẻ nhỏ.

### 5.4. Hồ sơ Nguồn Tuyển chọn Dự kiến cho Các Mùa Đọc (Chưa nạp cứng lên DB trước khi mở Mùa)
- **Nhóm Kinh điển & Tinh hoa Việt Nam (Ngăn II · Liên kệ II):** *Thạch Lam* (mất `1942` — vẻ đẹp đời sống bình dị), *Nguyễn Huy Tưởng* (mất `1960` — lịch sử, trí tưởng tượng và tinh thần dân tộc), *Lĩnh Nam chích quái & Truyền kỳ mạn lục* (tuyển chọn các thiên huyền thoại nhân hậu), *Truyện cổ dân gian Việt Nam* (bản văn chương đọc đêm).
- **Nhóm Minh triết & Văn chương Phương Đông (Ngăn III · Liên kệ VI):** *Trăng non (The Crescent Moon)* & *Lời dâng (Gitanjali)* — Rabindranath Tagore (mất `1941`), *Tuyển chọn ngụ ngôn Trang Tử (Nam Hoa Kinh)* & *Liệt Tử* (dịch mới từ cổ văn), *Trà thư (The Book of Tea)* — Okakura Kakuzō (mất `1913`), *Panchatantra*, *Truyện Jataka*, *Truyện cổ Nhật Bản*, *Nghìn lẻ một đêm* (tuyển lọc).
- **Nhóm Tác phẩm Gần Bản sắc Đồi Mơ & Chiều sâu Tâm hồn Phương Tây (Ngăn III):** *Gió qua rặng liễu* — Kenneth Grahame (mất `1932`), *Khu vườn bí mật* & *Công chúa nhỏ* — Frances Hodgson Burnett (mất `1924`), *Tuyển tập truyện cổ tích Oscar Wilde* (mất `1900`), *Heidi* — Johanna Spyri (mất `1901`), *Con chim xanh* — Maurice Maeterlinck (mất `1949`), *Anne tóc đỏ dưới chái nhà xanh* — L.M. Montgomery (mất `1942`), *Bên kia ngọn gió phương Bắc* & *The Light Princess* — George MacDonald (mất `1905`), *Những đứa trẻ đường sắt* — Edith Nesbit (mất `1924`), *The King of the Golden River* — John Ruskin (mất `1900`), *Andersen*, *Những người phụ nữ bé nhỏ* — Louisa May Alcott, *Pollyanna* — Eleanor H. Porter, *Không gia đình* — Hector Malot.
