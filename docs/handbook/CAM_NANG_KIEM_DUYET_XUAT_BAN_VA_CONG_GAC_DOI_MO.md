# CẨM NANG KIỂM DUYỆT XUẤT BẢN & CỔNG GÁC KÉP PHÂN TẦNG — THƯ VIỆN ĐỒI MƠ (`CD_014`)
### *6 Trụ Cột Chuẩn Nhà Xuất Bản · Phân Luồng Cờ Đỏ / Cờ Vàng (`< 15ms`) · Đối Soát Bản Duyệt `.docx` (`>= 98%`)*

| Thuộc tính Hồ sơ | Định chuẩn Bắt buộc Toàn Hệ Sinh Thái |
| :--- | :--- |
| **Mã chỉ đạo** | **`CD_014`** — *Kiến trúc Kiểm duyệt Xuất bản Kép Phân Tầng (`Shift-Left + 2-Tier Publisher Gate`)* |
| **Đơn vị ban hành** | **Thư viện Đồi Mơ** (*Dream Hill Library · Copyright © Nancy & Liti*) |
| **Phạm vi áp dụng** | Toàn bộ **41 Xưởng sản xuất `SÁCH NÓI LITI`**, Xưởng Kinh điển Toàn văn, Bàn Duyệt Bản Thảo Gốc (`BAN_DUYET_DOI_MO`) và Cửa Kiểm Soát Thư viện (`./guibai`, `_inbox/`, `/api/submissions`) |
| **Tham chiếu Hiến pháp** | [GEMINI.md](../../GEMINI.md) (Điều 1, 4, 5, 6) · [BANG_QUY_DINH_THU_VIEN.md](../../BANG_QUY_DINH_THU_VIEN.md) · [CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md](./CAM_NANG_PHAP_CHE_BAN_QUYEN_VA_PHAT_HANH.md) · [CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md](./CAM_NANG_BIA_SACH_QUOC_TE_FOLIO_DOI_MO.md) |
| **Kỹ năng thực thi** | Skill toàn cục `kiem-duyet-xuat-ban-doi-mo` (`/Users/mac/.gemini/config/skills/kiem-duyet-xuat-ban-doi-mo/SKILL.md`) |

---

## CHƯƠNG 1. TRIẾT LÝ KIẾN TRÚC: VÌ SAO PHẢI "KIỂM DUYỆT KÉP 2 ĐẦU"?

Trong mô hình **41 Xưởng sản xuất độc lập** đẩy thành phẩm 1 chiều về **1 Nền tảng Thư viện**, bài toán kiểm duyệt chính trị, chủ quyền, tôn giáo, lịch sử, an toàn trẻ em và bản quyền không thể giải quyết bằng một cực đoan đơn lẻ:

1. **Vì sao CẤM thả nổi cho Xưởng cứ chốt xong là đẩy thẳng lên Thư viện?**
   - **Trách nhiệm pháp lý đặt tại Nơi Phát Hành:** Theo Điều 10 Luật Xuất bản, Luật Trẻ em, Luật AI `134/2025/QH15` và Nghị định `147/2024/NĐ-CP`, Chủ Thư viện / Đơn vị phát hành chịu chế tài trực tiếp trước cơ quan quản lý, Nhà xuất bản liên kết và phụ huynh. Chỉ cần **01 câu sai chủ quyền lãnh thổ, 01 chi tiết xuyên tạc sử Việt, hay 01 trò nghịch nguy hiểm trẻ em bắt chước** lọt lên kệ là toàn bộ nền tảng chịu rủi ro đình chỉ.
   - **Nguyên tắc `Zero-Trust` ở ranh giới API:** 41 xưởng vận hành bởi nhiều phiên AI Agent khác nhau. Nếu cổng `/api/submissions` chỉ kiểm tra `X-Studio-Token` và định dạng file nhị phân mà mù nội dung, một phiên Agent xưởng quên quy trình hoặc tự ý sửa chữ sau khi Chủ dự án đã duyệt `.docx` sẽ đẩy thẳng lỗi lên kệ Web (đặc biệt khi Thư viện bật `Demo / auto_publish`).

2. **Vì sao CẤM nhồi AI/LLM nặng nề hoặc bộ chặn từ khóa thô vào mỗi Backend Thư viện?**
   - **Bảo toàn Cô lập Lỗi (Điều 4 `GEMINI.md`):** Nếu Hono `backend/` gọi LLM bên ngoài mỗi lần nhận gói, API sẽ chậm, dễ `timeout`, tốn chi phí và tạo điểm gãy phụ thuộc mạng.
   - **Bảo vệ Tinh thần Giáo dục Khai phóng (`8–18 tuổi`):** Đồi Mơ có các kệ *Dòng chảy Nhân loại*, *Tư duy & Triết học*, *Văn chương & Nghệ thuật*, *Giải trí & Kỳ thú*. Bộ chặn từ khóa mù quáng (thấy chữ *"tôn giáo"*, *"chiến tranh"*, *"tử hình Socrates"*, *"vụ án"* là trả lỗi `400`) sẽ chặn oan các tác phẩm khảo cứu và văn chương giá trị.
   - **Chống lãng phí GPU thu âm `48kHz`:** Nếu đợi xưởng thu âm xong `VieNeu-TTS-v3-Turbo` (`15–20 phút`/tập) và vẽ xong tranh `3:4` rồi mới bị cửa Thư viện bắt sửa câu chữ, toàn bộ bản thu âm phải hủy đi làm lại.

3. **Lời giải Tối ưu của Đồi Mơ — Kiến trúc Kép Phân Tầng (`Shift-Left + 2-Tier Gatekeeper`):**
   - **Đầu Thượng nguồn (*Trước khi thu âm & vẽ tranh*):** Quét sâu 6 trụ cột và thẩm định ngữ cảnh ngay trên bản thảo `.docx` tại `BAN_DUYET_DOI_MO`. Chủ dự án duyệt chữ xong mới khóa dấu vân tay văn bản và cho phép thu âm `48kHz`.
   - **Đầu Hạ nguồn (*Ngay tại `./guibai` & `/api/submissions` — Tầng Khử Trùng Thứ 7*):** Chạy thuần thuật toán định sẵn dưới **`15ms`** (`0` gọi LLM), thực hiện **đối soát độ khớp bản duyệt `>= 98%`** và phân luồng thông minh **Cờ Đỏ (`400 Hard-Block`) / Cờ Vàng (`Soft-Flag` tự động rẽ vào Hàng đợi `/admin`) / Cờ Xanh (`Clean Pass`)**.

```mermaid
flowchart LR
    A["1. Ban thao .docx<br/>tai Xuong & BAN_DUYET_DOI_MO"] -->|"Quet 6 Tru cot +<br/>Chu du an duyet mat"| B["Chot Ban Goc<br/>03_DA_DUYET_CHOT_GOC"]
    B -->|"Mo khoa ve tranh 3:4<br/>& thu am 48kHz"| C["2. Goi Thanh Pham<br/>./guibai -> /api/submissions"]
    C --> D{"Tang 7: Publisher Gate<br/>(Deterministic < 15ms)"}
    D -->|"Vi pham Co Do Tuyet Doi"| E["CHAN CUNG 400<br/>Tra ve Xuong sua ngay"]
    D -->|"Cham Co Vang Ngu Canh<br/>hoac lech > 2% ban .docx"| F["GIU VAO HANG DOI /admin<br/>(draft / pendingRevisions)"]
    D -->|"Sach 6/6 Tru cot<br/>& khop >= 98% ban duyet"| G["Theo che do Thu vien:<br/>Demo -> Len ke · Public -> Cho duyet"]
```

---

## CHƯƠNG 2. SÁU TRỤ CỘT KIỂM DUYỆT CHUẨN NHÀ XUẤT BẢN (`6 PUBLISHER PILLARS`)

Mọi tác phẩm đưa vào Thư viện Đồi Mơ bắt buộc được rà soát qua **6 Trụ cột** (căn cứ Điều 10 Luật Xuất bản, Luật Trẻ em, Luật SHTT sửa đổi `2026`, Luật AI `134/2025/QH15` và Hiến pháp `GEMINI.md`):

| Trụ cột | Nội dung Bảo vệ Cốt lõi | Ranh giới Khai phóng (Được phép & Khuyến khích) | Vùng Cấm Tuyệt đối (`Zero-Tolerance`) |
| :--- | :--- | :--- | :--- |
| **1. Chính trị, Chủ quyền & Lịch sử Quốc gia** | Chủ quyền lãnh thổ, biển đảo Việt Nam (Hoàng Sa, Trường Sa, Biển Đông), thể chế, biên giới, danh nhân lịch sử dân tộc. | Kể chuyện lịch sử Việt Nam & thế giới hào hùng, nhân văn, đa chiều dựa trên sử liệu chính thống; phân tích bước ngoặt văn minh. | Dùng tên gọi phi pháp về Biển Đông/Hoàng Sa/Trường Sa/đường lưỡi bò; xuyên tạc chính sử Việt Nam; để AI tự vẽ bản đồ địa lý, biên giới, hải đảo, quốc kỳ, quốc huy, huy hiệu chính trị/quân sự hoặc chân dung giả định lãnh tụ (`CD_013`). |
| **2. Tôn giáo, Tín ngưỡng & 54 Dân tộc** | Quyền tự do tín ngưỡng, sự tôn nghiêm của các tôn giáo, bản sắc văn hóa 54 dân tộc Việt Nam và các nền văn hóa thế giới. | Giới thiệu lịch sử tôn giáo, triết học phương Đông – phương Tây, thần thoại, lễ hội, kiến trúc thánh đường/chùa/đình dưới góc nhìn văn hóa học khách quan; khai thác 12 chòm sao & 12 con giáp như biểu tượng văn hóa tích cực. | Truyền đạo cực đoan, phỉ báng đức tin/giáo chủ, vẽ chân dung giáo chủ nhạy cảm (`CD_013`); định kiến sắc tộc/vùng miền; lai tạp Hán phục cổ trang phim ảnh/Tử Cấm Thành/Thỏ Ngọc vào sử Việt & 12 con giáp Việt; **bói toán mê tín hù dọa vận hạn, ma quỷ, bùa chú**. |
| **3. Thực chứng Khoa học & Khảo cổ** | Tính xác thực của tri thức tự nhiên, y sinh, vật lý, vũ trụ và niên đại khảo cổ. | Giả tưởng khoa học (*Sci-Fi* như *Trạm Không Gian Số 9*), đồng thoại nhân hóa loài vật có ranh giới hư cấu rõ ràng nhưng đúng bản năng sinh học thật. | Ngụy khoa học, thuyết âm mưu phản thực chứng, gán ghép sai niên đại khảo cổ (vd ghép kiến trúc lệch hàng thiên niên kỷ), bịa ký tự cổ vật giả hoặc thiếu tối thiểu 03 nguồn học thuật cấp 1 cho sách khảo cứu. |
| **4. An toàn Trẻ em & Tâm lý Trước Giờ Ngủ** | An toàn thể chất ngoài đời thực và sự bình an tâm lý buổi tối của độc giả `8–18 tuổi`. | Trinh thám suy luận logic không máu me (*Câu Lạc Bộ Thám Tử Đêm Khuya*), phiêu lưu kỳ thú có điểm hạ cánh ấm áp, kết thúc trọn vẹn (`Zero Cliffhanger`). | Hành vi nguy hiểm trẻ dễ bắt chước (nếm thử nấm rừng/quả dại/lá lạ, nghịch lửa/điện/hóa chất, trốn nhà đi đêm, mẹo chữa bệnh dân gian phản y học); hướng dẫn/gợi ý tự hại; miêu tả máu me, xác chết biến dạng, kinh dị giật gân gây ác mộng. |
| **5. Chuẩn mực Ngôn từ & Nhân phẩm** | Sự trong sáng, giàu đẹp của tiếng Việt văn học và tôn trọng phẩm giá con người. | Hài hước thông minh, hóm hỉnh, châm biếm thói hư tật xấu tinh tế (*Tiếng Cười Dưới Tán Sồi*), ngôn ngữ đời thường gần gũi tuổi thiếu niên. | Từ ngữ tục tĩu, chửi thề, ẩn ý khiêu dâm/dung tục; miệt thị ngoại hình (*body shaming*), miệt thị giới tính, khuyết tật hoặc hoàn cảnh gia đình. |
| **6. Bản quyền, Tác quyền & Giấy phép AI** | Chuỗi nguồn gốc bản quyền thể nhân (`Chain of Title`), quyền sở hữu trí tuệ và dữ liệu sinh trắc học giọng nói. | Sáng tác gốc qua >= 03 vòng điểm mù; dịch mới 100% từ nguyên tác *Public Domain* (tác giả mất `> 50` năm, không vướng Trademark); thu âm bằng `VieNeu-TTS-v3-Turbo` (`Apache-2.0`). | Đạo văn, phóng tác hoặc dùng AI *"viết lại / đổi tên nhân vật"* từ sách còn bản quyền (như tác giả mất sau năm `1975`); dùng checkpoint TTS phi thương mại (`CC BY-NC 4.0`), cắt ghép giọng người thật không giấy đồng ý; đưa tên họa sĩ còn sống/thương hiệu bảo hộ vào prompt ảnh; lấy ảnh mẫu từ Pinterest/Freepik/fanart (`CD_013`). |

---

## CHƯƠNG 3. CƠ CHẾ PHÂN LUỒNG 2 MỨC (`CỜ ĐỎ` VS. `CỜ VÀNG`) & ĐỐI SOÁT BẢN DUYỆT `.DOCX`

Điểm cốt lõi giúp Thư viện Đồi Mơ **vừa an toàn tuyệt đối như một Nhà xuất bản, vừa không bao giờ chặn oan sách Khai phóng hay làm chậm tiến độ lấp kệ** nằm ở sự phân tách rạch ròi giữa **Cờ Đỏ** và **Cờ Vàng** tại **Tầng Khử Trùng Thứ 7 (`Publisher Compliance Gate`)**:

### 3.1. Cờ Đỏ (`RED_BLOCK` -> Trả lỗi `400 Bad Request`, chặn cứng ngay lập tức)
Chỉ kích hoạt trước các vi phạm **rõ ràng 100%, không có bất kỳ ngoại lệ ngữ cảnh văn học/lịch sử nào**:
1. **Từ vựng xâm phạm chủ quyền quốc gia:** Tên gọi phi pháp đối với Biển Đông, Hoàng Sa, Trường Sa (*"Tam Sa"*, *"Nam Hải"* theo nghĩa chủ quyền nước ngoài, *"Tây Sa"*, *"Nam Sa"*, *"đường chín đoạn / đường lưỡi bò"* không nằm trong mệnh đề bác bỏ phi pháp...).
2. **Ngôn từ tục tĩu, khiêu dâm, kích động bạo lực / tự hại trực tiếp:** Các cụm từ chửi thề thô tục, khiêu dâm, hướng dẫn tự sát/tự gây thương tích, hoặc công thức chế thuốc nổ/độc chất.
3. **Xúi giục hành vi nguy hiểm trực tiếp cho trẻ nhỏ:** Câu hướng dẫn trực tiếp kiểu *"hãy nếm thử nấm/lá lạ trong rừng"*, *"mẹo đắp lá chữa bỏng/rắn cắn khỏi cần đi viện"*.
4. **Vi phạm cứng về Giấy phép & Nguồn tư liệu trong `manifest.json` / `scenes.json`:**
   - Khai báo model/checkpoint TTS chứa `CC BY-NC`, `0.3B-GGUF` phi thương mại hoặc `narratorName` mạo danh nghệ sĩ thật.
   - Đường dẫn tư liệu ảnh chứa tên miền rác bị cấm theo `CD_013` (`pinterest.`, `freepik.`, `shutterstock.`, `deviantart.`, `artstation.`, `midjourney.`).

### 3.2. Cờ Vàng (`YELLOW_REVIEW` -> Không chặn lỗi `400`, tự động giữ vào Hàng đợi `/admin`)
Kích hoạt khi gói thành phẩm hợp lệ về kỹ thuật nhưng chạm vào **vùng nhạy cảm cần mắt người xác nhận ngữ cảnh**:
1. **Từ khóa nhạy cảm theo ngữ cảnh 6 Trụ cột:**
   - *Chính trị – Lịch sử – Quân sự:* Đề cập xung đột biên giới, triều đại tranh chấp, đảo chính, chiến tranh hiện đại, lãnh tụ chính trị.
   - *Tôn giáo – Tín ngưỡng – Tâm linh:* Đề cập giáo lý, thánh chiến, tà đạo, ma quỷ, kiếp nạn, vận hạn, bói toán, giải hạn.
   - *Tâm lý – Trinh thám – Y sinh:* Đề cập án mạng, tử hình, đầu độc (trong cốt truyện trinh thám/lịch sử cổ đại), trầm cảm, tang chế, nấm độc/hóa chất (dù ở ngữ cảnh cảnh báo khoa học).
   - *Tác quyền nhạy cảm:* Đề cập tên các tác phẩm/nhân vật kinh điển dễ vướng Trademark hoặc chưa hết hạn bảo hộ (*Hoàng tử bé*, *Peter Rabbit / Thỏ Peter*, *Harry Potter*, *Doraemon*, tác giả mất sau `1975`...).
2. **Độ lệch văn bản so với Bản thảo `.docx` đã chốt duyệt (`Approval Drift Check`):**
   - Hệ thống chuẩn hóa cả bản `.docx` trong `BAN_DUYET_DOI_MO/03_DA_DUYET_CHOT_GOC/` và bản `story.md` trong gói nộp (chuyển chữ thường `NFC`, bỏ dấu câu và ký tự điều tiết nhịp thở TTS) rồi đo tỷ lệ khớp từ vựng (`Token Overlap / Sequence Similarity`):
     - **Khớp `>= 98%`:** Hợp lệ hoàn toàn (cho phép 2% biên độ tinh chỉnh dấu câu, phiên âm đọc TTS hậu kỳ).
     - **Khớp `< 98%` hoặc chưa tìm thấy tệp `.docx` đối chiếu trong `03_DA_DUYET_CHOT_GOC/`:**
       - Ở **Chế độ Demo (`auto_publish`)**: Không chặn chết dây chuyền, nhưng **tự động bật Cờ Vàng (`APPROVAL_DRIFT` / `UNVERIFIED_MANUSCRIPT`)** để bẻ lái tập đó vào Hàng đợi `/admin` (`draft` / `pendingRevisions`) chờ Chủ thư viện xác nhận.
       - Ở **Chế độ Công khai (`review_draft`)**: Bắt buộc `100%` phải có hồ sơ bản duyệt gốc kèm thông tin trích đoạn Cờ Vàng hiển thị ngay trên giao diện duyệt `/admin`.

### 3.3. Bảng Hành vi Tổng hợp theo Chế độ Thư viện

| Kết quả Quét Tầng 7 | Khi Thư viện bật `Demo (auto_publish)` | Khi Thư viện bật `Công khai (review_draft)` |
| :--- | :--- | :--- |
| **Cờ Đỏ (`RED_BLOCK`)** | **Chặn cứng `400`** — Không ghi DB, không đẩy Cloud. | **Chặn cứng `400`** — Không ghi DB, không vào Hàng đợi. |
| **Cờ Vàng (`YELLOW_REVIEW`)** | **Tự động rẽ vào Hàng đợi `/admin`** (`draft` cho tập mới, `pendingRevisions` cho bản cập nhật) kèm thẻ trích đoạn cảnh báo để Chủ thư viện duyệt 1 chạm. | Vào Hàng đợi `/admin` kèm thẻ trích đoạn cảnh báo nổi bật màu hổ phách. |
| **Cờ Xanh (`CLEAN_PASS`)** | **Lên kệ trực tiếp** (`published`) & tự đồng bộ Vercel Cloud như hiện hành (`0` thao tác thừa). | Vào Hàng đợi `/admin` với huy hiệu xác nhận **`Sạch 6/6 Trụ cột & Khớp bản duyệt`**. |

---

## CHƯƠNG 4. ĐẶC TẢ KỸ THUẬT ĐẤU NỐI HỆ THỐNG (LỘ TRÌNH TRIỂN KHAI NGAY TRƯỚC LÔ 03)

Tài liệu này khóa sẵn thiết kế kỹ thuật để triển khai gọn trong **4 điểm chạm** mà không phá vỡ bất kỳ API hiện hữu nào:

1. **Tại Skill Toàn cục (`kiem-duyet-xuat-ban-doi-mo` — Đã đóng gói sẵn sàng):**
   - Cung cấp công cụ độc lập `python3 /Users/mac/.gemini/config/skills/kiem-duyet-xuat-ban-doi-mo/scripts/audit_publisher_gate.py` (không phụ thuộc thư viện ngoài, đọc trực tiếp cả `.md` và `.docx` chuẩn XML, thời gian chạy `< 15ms`).
   - Hỗ trợ quét 6 trụ cột + đối soát `--approved-docx` cho mọi Agent xưởng trước khi trình duyệt bản thảo và trước khi gọi `./guibai`.
2. **Tại Bàn Duyệt Thượng nguồn (`ban_duyet_doi_mo.py`):**
   - Gọi `audit_publisher_gate.py` trước khi xuất file `.docx` vào `01_CHO_DUYET/`: nếu dính **Cờ Đỏ** thì buộc Agent xưởng sửa ngay không được trình; nếu chạm **Cờ Vàng** thì tự động in dòng lưu ý vào khung thông tin đầu trang A4 để Chủ dự án đọc kiểm tra đúng đoạn đó.
3. **Tại Công cụ Nộp bài `./guibai` ([gui_thanh_pham.py](../../scripts/gui_thanh_pham.py)):**
   - Chạy kiểm tra sơ bộ (*Pre-flight Check*) ngay ở `--dry-run` và trước khi upload media lên R2/Server để báo sớm cho Agent xưởng nếu dính Cờ Đỏ (tiết kiệm băng thông upload audio `60MB`).
4. **Tại Cửa Kiểm Soát Backend ([sanitizer.ts](../../backend/src/lib/sanitizer.ts), [submissions.ts](../../backend/src/routes/submissions.ts), [repository.ts](../../backend/src/lib/repository.ts)):**
   - Thêm mô-đun thuần TypeScript `backend/src/lib/publisherGate.ts` (đồng bộ cùng bộ quy tắc với `audit_publisher_gate.py`).
   - Trong `submissions.ts`: nếu `report.verdict === 'RED_BLOCK'` -> trả `400 Bad Request` kèm danh sách lỗi cụ thể; nếu `report.verdict === 'YELLOW_REVIEW'` -> ghi `moderationFlags` vào gói dữ liệu và ép `effectivePublishMode = 'review_draft'` cho riêng lần nộp đó để giữ an toàn trong Hàng đợi `/admin`.
