# Spec 004 — Tinh Gọn Giao Diện Địa Chỉ, Gợi Ý Địa Chỉ Chi Tiết & Kiểm Tra Trùng Khớp Khu Vực

**Feature ID**: 004-address-ui-and-verification  
**Created**: 2026-11-22  
**Status**: Draft (Pending Approval)  
**Target User**: Khách hàng (Customer) khi quản lý Sổ địa chỉ và Thanh toán (Checkout)

---

## 1. Bối Cảnh & Mục Tiêu Nghiệp Vụ

1. **Loại bỏ hiển thị địa chỉ "Cũ" & nhãn `"Gộp từ: ..."` gây rối mắt (Ảnh 1 & Confirm Điểm 1)**:
   - Giao diện Sổ địa chỉ (`AddressBook.jsx`) và Thanh toán (`CheckoutPage.jsx`) hiện đang hiển thị thêm dòng phụ có badge `[Cũ]` kèm danh sách sáp nhập dài dòng `(Gộp từ: ...)` trong hộp xem trước và trên từng thẻ địa chỉ.
   - Bên trong dropdown chọn Phường/Xã cũng đang hiển thị dòng phụ `"Gộp từ: ..."` dưới mỗi tùy chọn. Toàn bộ các phần hiển thị `"Cũ"` và `"Gộp từ: ..."` cần được loại bỏ hoàn toàn để giao diện sạch gọn, chỉ hiển thị địa chỉ hiện hành.
2. **Loại bỏ câu giải thích kỹ thuật sáp nhập 34 Tỉnh/Thành (Ảnh 2)**:
   - Phần đầu modal Thêm/Chỉnh sửa địa chỉ trong `AddressBook.jsx` đang hiển thị câu *"Hệ thống áp dụng mô hình địa chỉ 2 cấp mới (34 Tỉnh/Thành → 3.321 Phường/Xã sau sáp nhập) và tự động đối chiếu thông tin cũ."* gây rườm rà không cần thiết cho người dùng cuối.
3. **Bổ sung gợi ý địa chỉ chi tiết theo ký tự nhập (Confirm Điểm 2 & Ảnh mẫu Shopee)**:
   - Sau khi người dùng đã chọn **Tỉnh/Thành phố** và **Phường/Xã**, khi gõ vào ô **Địa chỉ chi tiết**, hệ thống đề xuất ngay danh sách tên đường, tòa nhà, địa điểm liên quan quanh khu vực đó (tương tự trải nghiệm nhập địa chỉ Shopee) để người dùng chọn nhanh và tránh sai chính tả.
4. **Kiểm tra trùng khớp địa chỉ chi tiết & popup cảnh báo chuẩn Ảnh 4 (Ảnh 3 – Ảnh 4)**:
   - Dù người dùng chọn từ danh sách gợi ý hay tự gõ tay, hệ thống vẫn phải đối chiếu xem địa chỉ chi tiết đó có thực sự nằm trong **Phường/Xã – Tỉnh/Thành phố** đã chọn hay không; nếu sai khu vực thì chặn lưu/đặt hàng và bật popup cảnh báo trực quan chuẩn Ảnh 4.

---

## 2. User Stories & Acceptance Criteria

### US-01 — Tinh Gọn Giao Diện Địa Chỉ (Bỏ Địa Chỉ "Cũ", Bỏ `"Gộp từ: ..."`, Bỏ Mô Tả 34 Tỉnh/Thành)
> **As a** Customer, **I want** giao diện Thêm/Sửa/Xem sổ địa chỉ, dropdown Phường/Xã và Checkout chỉ hiển thị rõ ràng tên địa chỉ hiện hành, không kèm badge `[Cũ]`, dòng `"Gộp từ: ..."` hay mô tả sáp nhập 34 Tỉnh/Thành, **so that** màn hình sạch sẽ, gọn gàng và dễ thao tác.

**Acceptance Criteria:**
- [ ] **Bỏ hẳn hiển thị `"Gộp từ: ..."`** bên dưới từng option trong dropdown chọn Phường/Xã ở cả `AddressBook.jsx` (dòng 462–466) và `CheckoutPage.jsx` (form chính dòng 625–629 & modal thêm địa chỉ dòng 1064–1068). Dropdown Phường/Xã chỉ hiển thị gọn tên phường/xã hiện hành (`WardName`), trong khi vẫn giữ `searchText` ngầm để hỗ trợ gõ tìm không dấu.
- [ ] Xóa hoàn toàn dòng hiển thị `[Cũ]` trong:
  - `AddressBook.jsx`: hộp preview địa chỉ trong modal Thêm/Chỉnh sửa và các thẻ địa chỉ trong danh sách Sổ địa chỉ.
  - `CheckoutPage.jsx`: hộp preview địa chỉ trên form Checkout chính, hộp preview trong modal Thêm địa chỉ mới, và các thẻ địa chỉ trong danh sách Sổ địa chỉ của modal.
- [ ] Đổi nhãn `"Địa chỉ mới:"` thành `"Địa chỉ:"` trong các hộp preview của `AddressBook.jsx` và `CheckoutPage.jsx`.
- [ ] Xóa hoàn toàn đoạn mô tả *"Hệ thống áp dụng mô hình địa chỉ 2 cấp mới (34 Tỉnh/Thành → 3.321 Phường/Xã sau sáp nhập) và tự động đối chiếu thông tin cũ."* ở modal Thêm/Chỉnh sửa địa chỉ trong `AddressBook.jsx`, đồng thời rút gọn subtitle ở header Sổ địa chỉ thành *"Quản lý các địa chỉ nhận hàng của bạn."*
- [ ] **Bảo toàn dữ liệu GHN**: Không xóa hoặc làm mất các trường nội bộ (`DistrictID`, `WardCode`, `oldUnits`, `mergedProvince`) trong dữ liệu địa chỉ để luồng tính phí vận chuyển GHN và tạo đơn GHN tiếp tục hoạt động chính xác 100%.

### US-02 — Gợi Ý Địa Chỉ Chi Tiết Theo Ký Tự Nhập (Detail Address Autocomplete)
> **As a** Customer, **I want** nhận được danh sách địa điểm/tên đường gợi ý liên quan theo từng ký tự tôi gõ sau khi đã chọn Tỉnh/TP và Phường/Xã, **so that** tôi chọn nhanh địa chỉ chính xác mà vẫn được kiểm tra hợp lệ theo khu vực đã chọn.

**Acceptance Criteria:**
- [ ] Sau khi người dùng chọn xong **Tỉnh/Thành phố** và **Phường/Xã**, khi gõ từ ≥ 2 ký tự vào ô `Địa chỉ chi tiết` (debounce 300ms), hệ thống gọi API `GET /api/shipment/suggest-address` và hiển thị dropdown gợi ý ngay bên dưới ô nhập:
  - Tiêu đề phụ trong dropdown: *"Các địa điểm được đề xuất dựa trên địa chỉ bạn nhập vào"*.
  - Mỗi dòng gợi ý hiển thị icon `MapPin`, tên địa điểm/đường chính **in đậm**, phần địa chỉ đường phụ nhạt hơn (kèm nhãn khu vực nhỏ nếu địa điểm đó nằm ngoài phường đang chọn để người dùng nhận biết).
  - Ô nhập có nút `X` xóa nhanh nội dung.
- [ ] Hệ thống sử dụng tọa độ tâm của Phường/Xã đã chọn làm location bias và **ưu tiên xếp các địa điểm thuộc đúng Phường/Xã đã chọn lên đầu danh sách**.
- [ ] Khi người dùng click chọn 1 gợi ý: tự động điền chuỗi địa chỉ chi tiết sạch vào ô nhập (đã loại bỏ phần Phường/Xã, Tỉnh/TP, mã bưu chính 5 số, `, VNM` để tránh lặp thông tin).
- [ ] **Bắt buộc vẫn kiểm tra tính hợp lệ với Phường/Xã & Tỉnh/TP đã chọn**:
  - Nếu gợi ý người dùng vừa chọn thực tế nằm ở Phường/Xã hoặc Tỉnh/TP khác → bật ngay popup cảnh báo không khớp khu vực (US-04).
  - Nếu người dùng chỉnh sửa tay chuỗi sau khi chọn gợi ý → hệ thống xóa metadata gợi ý cũ để đảm bảo khi Lưu / Đặt hàng vẫn chạy kiểm tra đầy đủ theo nội dung mới.

### US-03 — API Backend Xác Minh Trùng Khớp Địa Chỉ Chi Tiết Với Phường/Xã & Tỉnh/TP
> **As a** System, **I want** cung cấp endpoint xác minh địa chỉ chi tiết có thuộc Phường/Xã – Tỉnh/TP đã chọn hay không với độ chính xác cao, **so that** Frontend chặn được các địa chỉ sai khu vực mà không gây báo nhầm cho địa danh nhỏ.

**Acceptance Criteria:**
- [ ] Cung cấp API Backend `POST /api/shipment/verify-address` nhận `{ provinceId, provinceName, wardCode, wardName, detailAddress, magicKey?, suggestedFullText? }` và kiểm tra theo kiến trúc:
  - **Đường nhanh cho gợi ý có `magicKey`**: Nếu địa chỉ vừa được chọn từ gợi ý có `magicKey`, tra cứu trực tiếp tọa độ & cấp hành chính từ ArcGIS `findAddressCandidates`, ánh xạ về `vn-admin-2025.json` để xác định `MATCH` hoặc `MISMATCH` tức thì.
  - **Tầng 1 (Kiểm tra mâu thuẫn hành chính cục bộ — 0ms)**: Dựa trên `vn-admin-2025.json` tại Backend, phát hiện ngay nếu trong `detailAddress` có ghi tên Phường/Xã hoặc Tỉnh/Thành phố thuộc khu vực khác (đồng thời nhận diện đúng các `oldUnits` / `oldProvinces` đã sáp nhập vào khu vực đang chọn để không báo lỗi nhầm).
  - **Tầng 2 (Đối chiếu địa lý bản đồ — OpenStreetMap Nominatim + fallback Photon)**:
    - Áp dụng **Strict Token Relevance Filter**: chuẩn hóa tiếng Việt không dấu + chuẩn hóa tên đường dạng ngày tháng (ví dụ `30/4` ↔ `30 thang 4`, `3/2` ↔ `3 thang 2`, `2/9` ↔ `2 thang 9`), loại bỏ số nhà/tiền tố thông thường, yêu cầu khớp ≥ 75% từ khóa lõi (≥ 80% khi có ≥ 3 từ khóa) để chống dương tính giả (ví dụ `Nguyễn Chí Thanh` không bị khớp nhầm sang `Nguyễn Trãi`, `Chùa Lam Sơn Tịnh Độ` không bị khớp nhầm sang `Chùa Lam Sơn` ở Lâm Đồng).
    - Ánh xạ kết quả bản đồ về chuẩn 2 cấp mới (`vn-admin-2025.json`) để trả về đúng `detectedWard` và `detectedProvince` (kèm `detectedProvinceId`, `detectedWardCode`).
- [ ] API trả về 4 trạng thái rõ ràng: `MATCH`, `MISMATCH`, `NOT_FOUND`, `SERVICE_UNAVAILABLE`.

### US-04 — Popup Cảnh Báo Không Khớp Khu Vực (Chuẩn Ảnh 4 Demo)
> **As a** Customer, **I want** nhận được thông báo popup rõ ràng đúng mẫu Ảnh 4 khi địa chỉ chi tiết không nằm trong Phường/Xã hoặc Tỉnh/TP đã chọn, **so that** tôi dễ dàng nhận biết sai lệch và điều chỉnh lại trước khi lưu hoặc đặt hàng.

**Acceptance Criteria:**
- [ ] Khi người dùng chọn một gợi ý ngoài khu vực, hoặc bấm **Lưu địa chỉ** (`AddressBook.jsx`), **Lưu & Sử dụng** (modal Thêm địa chỉ trong `CheckoutPage.jsx`), hoặc **Hoàn tất đặt hàng** (nếu địa chỉ trên form Checkout thay đổi và chưa được xác minh):
  - Nút hành động hiển thị trạng thái đang kiểm tra (`"Đang kiểm tra địa chỉ..."`).
  - Nếu `MATCH`: điền/lưu địa chỉ hoặc tiếp tục thanh toán bình thường.
  - Nếu `MISMATCH`: **chặn lưu / chặn đặt hàng** và bật Modal cảnh báo chuẩn Ảnh 4:
    - Tiêu đề: `Ui, địa điểm này không nằm trong khu vực bạn đã chọn`
    - Dòng 1: `Địa điểm này: {detectedWard}` *(kèm `, {detectedProvince}` nếu khác Tỉnh/TP)*
    - Dòng 2: `Khu vực bạn đã chọn: {selectedWard}` *(kèm `, {selectedProvince}` nếu khác Tỉnh/TP)*
    - Dòng 3: `Bạn hãy kiểm tra lại khu vực đã chọn hoặc địa chỉ chi tiết nhé!`
    - Nút chính: **`Đồng ý`** (đóng modal, giữ nguyên form để người dùng tự kiểm tra/chỉnh sửa).
    - Nút phụ tiện ích (hiển thị khi ánh xạ được sang `vn-admin-2025.json`): **`Đổi sang {detectedWard}`** (tự động cập nhật lại dropdown Tỉnh/TP và Phường/Xã theo khu vực phát hiện được).
  - Nếu `NOT_FOUND` (hẻm nhỏ, nhà mới, địa danh địa phương như `Chùa Lam Sơn Tịnh Độ` chưa có trên bản đồ OSM và không mâu thuẫn tên hành chính): hiển thị modal cảnh báo mềm cho phép người dùng chọn **`Kiểm tra lại`** hoặc **`Địa chỉ đúng, vẫn lưu`** để không chặn oan khách hàng ở vùng sâu/hẻm nhỏ.
  - Nếu `SERVICE_UNAVAILABLE` (timeout hoặc mất kết nối dịch vụ bản đồ): fail-open an toàn (không làm gián đoạn trải nghiệm đặt hàng, vẫn đảm bảo Tầng 1 kiểm tra cục bộ đã chạy).

---

## 3. Edge Cases & Success Criteria

- **Kiểm soát luồng Autocomplete**: Debounce 300ms + `AbortController` hủy các request gợi ý cũ khi người dùng gõ nhanh; cache kết quả gợi ý 15 phút và cache tọa độ tâm Phường/Xã lâu dài trên Backend.
- **Gợi ý không tự động hợp thức hóa sai lệch**: Việc chọn gợi ý nằm ngoài phường hoặc tự sửa chuỗi sau khi chọn gợi ý đều phải đi qua kiểm tra khu vực (không bỏ qua bước xác minh).
- **Tuyến đường dài đi qua nhiều phường** (ví dụ: Cách Mạng Tháng Tám, Nguyễn Văn Quá, Nguyễn Chí Thanh): chỉ cần tồn tại ít nhất 1 đoạn/địa điểm phù hợp nằm trong Phường/Xã & Tỉnh/TP đang chọn thì kết luận là `MATCH`.
- **Tên đường dạng ngày tháng** (`454 đường 30/4` vs `Đường 30 Tháng 4`): chuẩn hóa tương đương hai chiều để không xảy ra mismatch giả.
- **Hiệu năng & tuân thủ chính sách bản đồ**: Cache in-memory TTL 24 giờ cho kết quả xác minh, giới hạn tốc độ gọi Nominatim (≥ 1.05 giây giữa các request chưa cache) và timeout 4 giây (verify) / 3 giây (suggest) để đạt phản hồi < 500ms với cache hit và < 4 giây với cache miss.
- **Tương thích dữ liệu cũ**: Không xóa hoặc làm hỏng các bản ghi địa chỉ cũ đang lưu trong `localStorage` của người dùng; không ảnh hưởng logic tính phí vận chuyển GHN và tạo vận đơn GHN.
