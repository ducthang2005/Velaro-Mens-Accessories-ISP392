# Feature Specification: Tối ưu gợi ý & xác minh địa chỉ chi tiết theo khu vực và địa giới hành chính 2025

**Feature Branch**: `057-address-suggest-verify-refinement`  
**Created**: 2026-12-28  
**Status**: Draft  
**Input**: Tối ưu logic gợi ý và xác minh địa chỉ miễn phí hiện có (ArcGIS + Nominatim/Photon) để không đề xuất địa chỉ ngoài Tỉnh/TP đã chọn, hỗ trợ đối chiếu tên hành chính cũ trước sáp nhập 2025, tách tiền tố tổ/khu phố/ấp/thôn/xóm/khóm và cho phép lưu thẳng địa chỉ dân cư vi mô khi không có mâu thuẫn khu vực.

---

## Bối cảnh & Vấn đề

Khi người dùng chọn Tỉnh/TP và Phường/Xã theo địa giới hành chính mới 2025 (ví dụ: `Tỉnh Đồng Nai` – `Phường Bình Long`, sáp nhập từ `Thị xã Bình Long, Tỉnh Bình Phước`) rồi nhập địa chỉ dân cư vi mô (ví dụ: `"Tổ 7 khu phố hưng thịnh"`):

1. Hệ thống gợi ý hiện chỉ ưu tiên theo tọa độ tâm phường chứ chưa khóa phạm vi theo Tỉnh/TP đã chọn, dẫn đến khi không tìm thấy địa điểm trong khu vực sẽ đề xuất hàng loạt địa chỉ ở tỉnh khác (như Hà Nội).
2. Khi bản đồ bên ngoài chưa cập nhật địa giới sáp nhập 2025, bước xác minh không thử đối chiếu lại bằng tên Quận/Huyện và Tỉnh cũ, dễ trả về `NOT_FOUND`.
3. Các tiền tố dân cư vi mô kèm số (như `Tổ 7`) chưa được tách hợp lý khi chuẩn hóa từ khóa đối chiếu, làm rớt ngưỡng khớp.
4. Người dùng bị chặn bởi popup cảnh báo `"Chưa xác định được vị trí trên bản đồ"` (`NOT_FOUND`) với cả các địa chỉ dân cư vi mô hợp lệ không hề mâu thuẫn khu vực đã chọn.

---

## User Scenarios & Testing

### User Story 1 - Gợi ý địa chỉ không nhảy lạc sang tỉnh khác (Priority: P1)

Là khách hàng đang nhập hoặc chỉnh sửa địa chỉ giao hàng, tôi chỉ muốn thấy các gợi ý địa điểm thuộc đúng Tỉnh/TP mà tôi đã chọn, để không bị rối bởi các gợi ý lạc sang tỉnh khác.

**Why this priority**: Đây là nguyên nhân trực tiếp gây trải nghiệm khó hiểu và mất niềm tin khi nhập địa chỉ.

**Independent Test**: Chọn `Tỉnh Đồng Nai` – `Phường Bình Long` rồi gõ `"Tổ 7 khu phố hưng thịnh"`, xác nhận không xuất hiện gợi ý thuộc Hà Nội hay tỉnh khác; nếu không có kết quả phù hợp trong tỉnh thì dropdown không hiển thị.

**Acceptance Scenarios**:

1. **Given** người dùng đã chọn `Tỉnh/TP` và `Phường/Xã`, **When** nhập từ khóa địa chỉ chi tiết, **Then** danh sách gợi ý chỉ chứa các địa điểm thuộc Tỉnh/TP đã chọn (gợi ý đúng Phường/Xã xếp trước; gợi ý cùng tỉnh nhưng khác Phường/Xã vẫn hiển thị kèm cảnh báo khu vực).
2. **Given** dịch vụ bản đồ chỉ trả về các địa điểm nằm ngoài Tỉnh/TP đã chọn, **When** hệ thống xử lý kết quả gợi ý, **Then** toàn bộ gợi ý ngoài tỉnh bị loại bỏ và dropdown không hiển thị.
3. **Given** không xác định được tọa độ tâm của Phường/Xã đã chọn, **When** lấy gợi ý địa chỉ, **Then** hệ thống không âm thầm dùng tọa độ TP.HCM để kéo kết quả gợi ý về sai khu vực.

---

### User Story 2 - Hỗ trợ đối chiếu địa danh theo tên hành chính cũ trước sáp nhập 2025 (Priority: P1)

Là khách hàng ở khu vực vừa sáp nhập hành chính năm 2025, tôi muốn hệ thống vẫn nhận diện được địa chỉ của mình ngay cả khi bản đồ bên ngoài còn lưu theo tên Quận/Huyện và Tỉnh cũ.

**Why this priority**: Nhiều địa điểm ở các tỉnh sáp nhập chưa được bản đồ mở cập nhật tên hành chính mới.

**Independent Test**: Xác minh địa chỉ thuộc `Phường Bình Long, Tỉnh Đồng Nai` (dữ liệu cũ: `Thị xã Bình Long, Tỉnh Bình Phước`); khi truy vấn theo tên mới không ra ứng viên khớp, hệ thống tự động thử thêm 1 truy vấn bằng tên cũ trước khi kết luận `NOT_FOUND`.

**Acceptance Scenarios**:

1. **Given** Phường/Xã đã chọn có thông tin địa giới cũ (`DistrictName`, `ProvinceName`) khác với tên mới 2025, **When** tra cứu theo tên mới không tìm thấy ứng viên phù hợp, **Then** hệ thống thực hiện thêm một lượt tra cứu bằng tên hành chính cũ tương ứng.
2. **Given** kết quả tra cứu theo tên cũ khớp từ khóa và nằm trong cùng địa bàn sáp nhập, **When** hoàn tất xác minh, **Then** hệ thống chấp nhận địa chỉ là hợp lệ.

---

### User Story 3 - Lưu mượt địa chỉ dân cư vi mô khi không có mâu thuẫn (Priority: P1)

Là khách hàng sống ở tổ dân phố, khu phố, ấp, thôn, xóm, khóm, buôn, bản, hẻm hoặc ngõ chưa có đầy đủ trên bản đồ, tôi muốn lưu được địa chỉ ngay mà không bị popup cảnh báo làm phiền nếu địa chỉ không mâu thuẫn với khu vực đã chọn.

**Why this priority**: Loại bỏ cảnh báo giả (`NOT_FOUND`) phổ biến nhất ở Việt Nam mà không làm mất khả năng chặn nhập sai khu vực.

**Independent Test**: Nhập `"Tổ 7 khu phố hưng thịnh"` với khu vực `Phường Bình Long, Tỉnh Đồng Nai` (không có mâu thuẫn hành chính trong chuỗi nhập và bản đồ không báo `MISMATCH`), bấm Lưu và xác nhận hệ thống chấp nhận lưu thẳng mà không hiện popup `NOT_FOUND`.

**Acceptance Scenarios**:

1. **Given** địa chỉ có dạng dân cư vi mô (`Tổ`, `Tổ dân phố`, `Khu phố`, `Khu dân cư`, `KDC`, `Ấp`, `Thôn`, `Xóm`, `Khóm`, `Buôn`, `Bản`, `Hẻm`, `Ngõ`, `Ngách`) và có đủ nội dung mô tả (tối thiểu 2 từ khóa, không chỉ có số nhà trơ trọi), **When** không có mâu thuẫn hành chính và bản đồ không phát hiện `MISMATCH` mà chỉ trả `NOT_FOUND`, **Then** hệ thống cho phép lưu thẳng.
2. **Given** địa chỉ dân cư vi mô có chứa tên Phường/Xã hoặc Tỉnh/TP khác với khu vực đã chọn, **When** bấm Lưu, **Then** hệ thống vẫn phát hiện và trả cảnh báo `MISMATCH` như cũ.

---

### User Story 4 - Bảo toàn phát hiện sai khu vực và tương thích ngược (Priority: P2)

Là quản trị viên hệ thống, tôi muốn đảm bảo các trường hợp nhập nhầm khu vực hoặc nhập quá sơ sài vẫn bị cảnh báo đúng và không làm ảnh hưởng đến các luồng hiện có.

**Why this priority**: Đảm bảo cải tiến không tạo kẽ hở bỏ qua kiểm tra sai địa chỉ.

**Independent Test**: Kiểm tra lại các ca `"123 Lê Lợi, Phường Bến Thành"` ở `Phường Tăng Nhơn Phú` vẫn báo `MISMATCH`, chuỗi chỉ có số `"123"` vẫn báo `NOT_FOUND`, và toàn bộ unit test cũ vẫn xanh.

**Acceptance Scenarios**:

1. **Given** người dùng chỉ nhập số nhà như `"123"` không kèm tên đường hoặc địa điểm, **When** bấm Lưu, **Then** hệ thống vẫn trả `NOT_FOUND`.
2. **Given** người dùng nhập địa chỉ có tên đường/phường/tỉnh thuộc khu vực khác, **When** bấm Lưu hoặc chọn gợi ý, **Then** hệ thống vẫn trả `MISMATCH`.
3. **Given** các màn hình Sổ địa chỉ và Thanh toán đang dùng API hiện tại, **When** nâng cấp backend, **Then** không cần thay đổi cấu trúc request/response hay giao diện Frontend.

---

## Functional Requirements

- **FR-001**: Gợi ý địa chỉ MUST giới hạn vùng tìm kiếm quanh tọa độ tâm khu vực đã chọn (nếu có) và MUST lọc bỏ mọi gợi ý thuộc Tỉnh/TP khác với Tỉnh/TP đã chọn.
- **FR-002**: Khi tra cứu tọa độ tâm Phường/Xã thất bại, hệ thống MUST không fallback sang tọa độ cứng của TP.HCM.
- **FR-003**: Gợi ý cùng Tỉnh/TP nhưng khác Phường/Xã vẫn được giữ lại, xếp sau gợi ý cùng Phường/Xã, để hỗ trợ người dùng phát hiện khi chọn nhầm phường lân cận.
- **FR-004**: Khi xác minh địa chỉ bằng tên hành chính mới không tìm thấy kết quả khớp trong khu vực và dữ liệu sáp nhập có tên Quận/Huyện hoặc Tỉnh cũ khác tên mới, hệ thống MUST thử thêm tối đa 1 truy vấn bằng tên hành chính cũ.
- **FR-005**: Bước chuẩn hóa địa chỉ MUST tách các tiền tố dân cư vi mô kèm số ở đầu chuỗi (như `Tổ 7`, `Khu phố 3`, `Ấp 2`, `Thôn 4`, `Xóm 5`, `Khóm 1`) mà không làm hỏng kết quả chuẩn hóa của tên đường dạng ngày tháng (như `đường 30/4`) hay các địa danh thông thường.
- **FR-006**: Khi địa chỉ thuộc dạng dân cư vi mô có nội dung có nghĩa, đã vượt qua kiểm tra mâu thuẫn hành chính cục bộ và bản đồ không trả `MISMATCH` mà chỉ trả `NOT_FOUND`, hệ thống MUST trả kết quả hợp lệ để người dùng lưu thẳng.
- **FR-007**: Hệ thống MUST giữ nguyên định dạng API request/response hiện có, bảo toàn khả năng báo `MISMATCH` khi lệch khu vực và `NOT_FOUND` khi chỉ nhập số nhà trơ trọi.

---

## Success Criteria

- **SC-001**: 0% gợi ý địa chỉ hiển thị thuộc Tỉnh/TP khác với Tỉnh/TP đã chọn trong các kịch bản kiểm thử đơn vị và sử dụng thực tế.
- **SC-002**: Địa chỉ dạng dân cư vi mô hợp lệ (ví dụ: `"Tổ 7 khu phố hưng thịnh"` tại `Phường Bình Long, Tỉnh Đồng Nai`) được xác minh lưu thẳng không hiện popup `NOT_FOUND` khi không có mâu thuẫn.
- **SC-003**: 100% ca kiểm thử phát hiện sai khu vực (`MISMATCH`) và chuỗi không đủ dữ liệu (`"123"` → `NOT_FOUND`) giữ nguyên kết quả chính xác.
- **SC-004**: Toàn bộ unit test `AddressVerificationServiceImplTest` đạt 100% pass và backend biên dịch thành công (`BUILD SUCCESS`), không phát sinh thêm chi phí dịch vụ hay dependency mới.
