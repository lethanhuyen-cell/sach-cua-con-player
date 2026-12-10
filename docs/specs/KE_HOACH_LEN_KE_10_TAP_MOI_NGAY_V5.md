# KẾ HOẠCH XUẤT BẢN & LÊN KỆ `>= 10` TẬP MỚI MỖI NGÀY — THƯ VIỆN ĐỒI MƠ (`v5.0`)

- **Ngày ban hành:** `2026-12-10`
- **Tài liệu nền tảng:** [GEMINI.md](../../GEMINI.md) · [SO_NHAC_VIEC_DOI_MO.md](../handbook/SO_NHAC_VIEC_DOI_MO.md) · [KE_HOACH_DAT_HANG_41_BO_SACH_VA_THU_PHI_V4.md](./KE_HOACH_DAT_HANG_41_BO_SACH_VA_THU_PHI_V4.md)
- **Công cụ điều hành tự động:** `./xuatban ke-hoach`, `./xuatban giao-ban --emit-orders`, `./xuatban tong-ket-ngay --save-report`

---

## PHẦN 1. KIỂM TOÁN THỰC CHỨNG KHO THƯ VIỆN (`10/12/2026 · 00:50 GMT+7`)

1. **Tổng quan hiện trạng trên Web (`data/library_db.json`):**
   - **Tổng bộ sách đang xuất bản:** **`42` bộ sách** (`36` bộ *Sách Đồi Mơ* + `06` bộ *Đồi Mơ Giới thiệu* gồm 05 bộ Kệ VII và *Ba Gã Cùng Thuyền* tại Khu 09).
   - **Bìa sách & quyền nộp:** Đủ **`42/42` bìa bộ sách dọc `3:4`** chuẩn Quốc tế Folio (`CD_005`) và **`42/42` `Studio Token`**.
   - **Tổng tập trên kệ:** **`74` tập** đã xuất bản (`65` tập đã có Audio `48kHz` với `90` bản thu; `9` tập mới chỉ có chữ gồm `3` chương `GU-01, GU-07, GU-21` và `6` Lời mở đầu `Tập 00`).
   - **Độ phủ theo nhóm tiến độ (`42` bộ):**
     - **Nhóm A — Đã đạt `>= 3` tập có Audio (`4` bộ):** *Lim và Vacci* (`21`), *Tiểu Hạt Dẻ* (`23` tập / `22` Audio — thiếu Audio `THD-00`), *1001 Chuyện Để Nghĩ* (`3`), *Ba Gã Cùng Thuyền* (`3` tập Audio song giọng).
     - **Nhóm B — Đã có `2` tập có Audio (`1` bộ):** *Giải Mã Các Nền Văn Minh* (`Tập 01, 02` Audio + `Tập 00` chữ).
     - **Nhóm C — Đã có `1` tập có Audio (`14` bộ):** *Những Khúc Quanh Lịch Sử*, *Chiếc La Bàn Giữa Rừng Thông Tin*, *Những Ngọn Đèn Bên Kia Bầu Trời*, *Đèn Lồng Kể Chuyện Đất Việt*, *Mật Mã Hành Tinh Sống*, *Thế Giới Vi Mô & Quy Luật Vạn Vật*, *Khi Họ Trạc Tuổi Mười Hai*, *Câu Chuyện Của Đồng Tiền*, *Thế Giới Bên Trong Mình*, *Mùa Cây Thay Lá Mới* (`MCTL-01` vừa lên kệ lúc `00:50` ngày `10/12`), *Tiếng Cười Dưới Tán Sồi*, *Hồ Sơ Những Bí Ẩn Chưa Khép Lại*, *12 Chòm Sao & 12 Con Giáp*, *Thế Giới Thật Kỳ Quặc!*.
     - **Nhóm D — Đã có chữ trên kệ, thiếu Audio (`2` bộ):** *GU. — Thời Trang, Màu Sắc & Nghệ Thuật Phong Cách* (`03` chương `01, 07, 21` đã duyệt `.docx` trong `03_DA_DUYET_CHOT_GOC`, chờ thu Audio `48kHz`), *Thanh Âm, Sắc Màu & Nghệ Thuật Sống* (`Tập 00` chữ; riêng `TASM-01` đã duyệt, chờ lượt TTS đêm nay).
     - **Nhóm E — Đang `0` tập trên kệ (`21` bộ):**
       - `3` bộ **đã duyệt `.docx` trong `03_DA_DUYET_CHOT_GOC` và đang chờ lượt TTS đêm nay (`10/12`)**: *Hạt Giống Trong Từng Tiếng Nói* (`HGTT-01`), *Bẫy Tư Duy & Ngụy Biện* (`BTD-01`), *Bốn Tỷ Năm Sự Sống* (`BTN-01`).
       - `5` bộ tuyến *Đồi Mơ Giới thiệu* **đã có bản thảo `.docx` Tập 01 chờ duyệt trong `01_CHO_DUYET/`** (và `5` file kế tiếp nằm sẵn ở hàng đợi Kệ VII): *Tuyển Tập Truyện Ngắn Kinh Điển* (`DKD-01, DKD-02`), *Hai Vạn Dặm Dưới Đáy Biển* (`HVD-01, HVD-00`), *Lá Cờ Thêu Sáu Chữ Vàng* (`LCT-01, LCT-00`), *Lĩnh Nam Chích Quái* (`LNC-01, LNC-00`), *Sherlock Holmes* (`SHK-01, SHK-00`).
       - `13` bộ cuối cùng chưa có `.docx` trên Bàn Duyệt (nhưng Nhà máy `SÁCH NÓI LITI` đã đạt `43/43 PASS (12/12)` cấu trúc và đang chạy động cơ cào `GT_100 SHA-256` xuyên đêm đạt `113+/862` tập).

2. **Điểm nghẽn vừa phát hiện & hướng tháo gỡ tức thì:**
   - Khay `~/Desktop/BAN_DUYET_DOI_MO/01_CHO_DUYET/` hiện đặt trần `12` file, trong đó `7/12` suất đang bị chiếm bởi bản biên tập nâng cấp tập cũ của *Tiểu Hạt Dẻ* (`THD-08..14`, bộ đã có `22` Audio trên kệ), chỉ còn `5/12` suất cho tập mới (`DKD-01, HVD-01, LCT-01, LNC-01, SHK-01`).
   - **Giải pháp tách hạn ngạch:** Tách khay `01_CHO_DUYET` thành **`15` suất Tập Mới + `5` suất Nâng cấp Tập Cũ = `20` file tối đa**, bảo đảm luôn có tối thiểu **`12` bản thảo Tập Mới đã duyệt nằm sẵn trong `03_DA_DUYET_CHOT_GOC` làm đệm `T+1`**, không bao giờ đứt nguồn thu âm `48kHz`.

---

## PHẦN 2. CƠ CHẾ ĐƯỜNG ỐNG 3 TẦNG BẢO ĐẢM CỨNG `>= 10` TẬP MỚI / NGÀY

```mermaid
flowchart LR
    T1["Tầng 1: Xưởng Sách Nói Liti\nĐặt hàng gối đầu 12 bản thảo/ngày\nGT_100 + 3 vòng CD_002 + CD_014\n-> BAN_DUYET_DOI_MO/01_CHO_DUYET"] --> T2["Tầng 2: Chủ Thư Viện Duyệt Chữ\nDuyệt mỗi sáng 10-12 file Tập Mới\n-> 03_DA_DUYET_CHOT_GOC\n(Luôn giữ đệm T+1 >= 12 tập)"]
    T2 --> T3["Tầng 3: Thu Âm 48kHz & ./guibai\nCông suất 18-24 tập/ngày (20-25p/tập)\nChốt KPI >= 10 tập mới/ngày\n-> Tự động lên kệ & Vercel Cloud"]
```

---

## PHẦN 3. LỊCH LÊN KỆ CỤ THỂ TỪNG NGÀY (`10/12/2026` -> `19/12/2026` + VÒNG `4`)

*Lịch trình dưới đây được đồng bộ động từ `data/library_db.json` và `~/Desktop/BAN_DUYET_DOI_MO` thông qua `./xuatban ke-hoach`:*

| Ngày | Mục tiêu | Nguồn thực thi & Danh sách tập đưa lên kệ | Mốc lũy kế cuối ngày |
| :-: | :-: | :--- | :--- |
| **10/12/2026** | **`11` tập** *(+4 tập rạng sáng = `15` tập trong ngày)* | **100% đã duyệt sẵn trong `03_DA_DUYET_CHOT_GOC`:** `HGTT-01`, `BTD-01`, `TASM-01`, `BTN-01` (4 tập cuối Lô 03–04 đang chờ lượt TTS) + `GU-01, GU-07, GU-21` (thu Audio 48kHz cho 3 chương `GU.`) + `VM-03, VM-04, VM-05` (*Giải Mã Văn Minh* Tập `03, 04, 05`) + `THD-00` (bù Audio *Tiểu Hạt Dẻ* Tập `00`). | **`24/42` bộ có Audio** · **`76` tập Audio** (`6/42` bộ đạt `>= 3` tập) |
| **11/12/2026** | **`10` tập** | **Trọn bộ tuyến Đồi Mơ Giới thiệu (`05` đang chờ duyệt `01_CHO_DUYET` + `05` chờ nạp ở cửa Kệ VII):** `DKD-01` (*Gió Lạnh Đầu Mùa*), `HVD-01`, `LCT-01`, `LNC-01`, `SHK-01`, `DKD-02` (*Chiếc Lá Cuối Cùng*), `HVD-00`, `LCT-00`, `LNC-00`, `SHK-00`. | **`29/42` bộ có Audio** · **`86` tập Audio** (Sáng đèn 100% tuyến *Đồi Mơ Giới thiệu*) |
| **12/12/2026** | **`10` tập** | **Xóa trắng `10/13` bộ trống cuối cùng (Vòng 1 — Tập `01`):** `BDV-01`, `NCD-01`, `LCC-01`, `MNT-01`, `GMM-01`, `NTT-01`, `LSM-01`, `DTK-01`, `BTX-01`, `PSV-01`. | **`39/42` bộ có Audio** · **`96` tập Audio** |
| **13/12/2026** | **`10` tập** | **`3` bộ trống cuối cùng (`DTC-01`, `TDT-01`, `TTS-01`) + `7` Tập `02` mở màn Vòng 2:** *Những Khúc Quanh Lịch Sử*, *Những Ngọn Đèn Bên Kia Bầu Trời*, *Mật Mã Hành Tinh Sống*, *Thế Giới Vi Mô*, *Đèn Lồng Đất Việt*, *Khi Họ Trạc Tuổi Mười Hai*, *Chiếc La Bàn*. | **CÁN ĐÍCH `42/42` BỘ CÓ AUDIO (`0` BỘ TRỐNG!)** · **`106` tập Audio** |
| **14/12 – 16/12/2026** | **`30` tập** (`10`/ngày) | **Hoàn tất trọn vẹn Vòng 2 (`Tập 02`)** cho toàn bộ các bộ còn lại trên cả 8 Kệ (mỗi ngày `10` tập đồng đều). | **`42/42` bộ có `>= 2` tập Audio** · **`136` tập Audio** |
| **17/12 – 19/12/2026** | **`30` tập** (`10`/ngày) | **Hoàn tất trọn vẹn Vòng 3 (`Tập 03`)** cho toàn bộ `42/42` bộ sách trên cả 8 Kệ. | **CÁN ĐÍCH `42/42` BỘ ĐẠT `>= 3` TẬP SHOWCASE (`166` tập Audio)** |
| **20/12/2026+** | **`>= 10` tập/ngày** | Bắt đầu **Vòng 4 (`Tập 04+`)** cho các bộ hạt nhân `9–15 tuổi` & Kinh điển Toàn văn; kết hợp triển khai nút `Quan tâm` (`NV-09`) đo nhu cầu thật. | Duy trì `>= 10` tập mới mỗi ngày |

---

## PHẦN 4. TỰ ĐỘNG HÓA 2 CA GIAO BAN HẰNG NGÀY (`07:30` SÁNG & `21:30` TỐI)

1. **Ca Sáng `07:30` (`Giao ban sáng & Lệnh đặt hàng Xưởng Đồi Mơ`):**
   - Chạy `./xuatban giao-ban --emit-orders`: kiểm toán tồn kho đầu ngày, chốt danh sách `>= 10` tập mới phải lên kệ trong ngày, nhắc các file chờ duyệt trong `01_CHO_DUYET/` và việc `P0/P1`, đồng thời **tự động phát Phiếu Lệnh Chỉ Huy Đặt Hàng `12` bản thảo gối đầu cho ngày mai** sang `LENH_DAT_HANG_TU_THU_VIEN/` tại Nhà máy `SÁCH NÓI LITI` và `BAN_DUYET_DOI_MO/00_GIAO_BAN_VA_BAO_CAO_NGAY/`.
2. **Ca Tối `21:30` (`Báo cáo cuối ngày & Kế hoạch ngày mai Đồi Mơ`):**
   - Chạy `./xuatban tong-ket-ngay --save-report`: đối soát thực chứng từ `ingestLogs` xem hôm nay đã làm được những việc gì, lên kệ được bao nhiêu tập mới so với chỉ tiêu `>= 10` tập/ngày, kiểm tra đệm dự trữ bản thảo đã duyệt trong `03_DA_DUYET_CHOT_GOC`, và chốt danh sách đích danh `>= 10` tập phải lên kệ ngày mai.
