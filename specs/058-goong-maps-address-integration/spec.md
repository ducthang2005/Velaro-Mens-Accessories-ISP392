# Feature Specification: Tích hợp Goong Maps API V2 cho gợi ý và xác minh địa chỉ chi tiết Việt Nam

**Feature Branch**: `058-goong-maps-address-integration`  
**Created**: 2026-12-28  
**Status**: Draft  
**Input**: Tích hợp Goong Maps REST API V2 làm nhà cung cấp bản đồ ưu tiên cho tính năng gợi ý và xác minh địa chỉ chi tiết tại Việt Nam (không cần thẻ Billing cho gói miễn phí), giữ nguyên cơ chế fallback sang ArcGIS / Nominatim / Photon hiện có khi chưa có key hoặc lỗi/hết hạn mức.

---

## Bối cảnh & Mục tiêu

Các nguồn bản đồ quốc tế miễn phí hiện tại (ArcGIS World GeocodeServer, OpenStreetMap/Nominatim, Photon) có độ phủ hạn chế đối với hẻm, ngõ, khu phố và đường nhỏ ở tuyến huyện/thị xã tại Việt Nam, đồng thời cập nhật chậm địa giới hành chính sau sáp nhập 2025.

**Goong Maps REST API V2** được xây dựng chuyên cho Việt Nam, hỗ trợ trực tiếp dữ liệu hành chính mới 2025 (`compound` + `deprecated_compound`) và cung cấp gói miễn phí không yêu cầu thẻ tín dụng. Tính năng này tích hợp Goong V2 làm **nguồn ưu tiên số 1** khi có `GOONG_API_KEY`, đồng thời bảo toàn hoàn toàn chuỗi fallback hiện tại để hệ thống luôn ổn định.

---

## User Scenarios & Testing

### User Story 1 - Gợi ý địa chỉ chi tiết chuẩn Việt Nam bằng Goong Autocomplete V2 (Priority: P1)

Là khách hàng đang nhập hoặc chỉnh sửa địa chỉ giao hàng, tôi muốn nhận gợi ý tên đường, ngõ, hẻm, khu phố và địa điểm tại Việt Nam sát với khu vực đã chọn hơn so với bản đồ quốc tế.

**Why this priority**: Cải thiện trực tiếp chất lượng đề xuất địa chỉ ở cả thành phố lớn lẫn thị xã/huyện sau sáp nhập 2025.

**Independent Test**: Khi bật `GOONG_API_KEY`, chọn Tỉnh/TP và Phường/Xã rồi gõ địa chỉ chi tiết, xác nhận hệ thống gọi Goong Autocomplete V2, bóc tách đúng `compound`/`deprecated_compound` về địa giới 2025, chỉ giữ gợi ý trong Tỉnh/TP đã chọn và xếp gợi ý cùng Phường/Xã lên đầu.

**Acceptance Scenarios**:

1. **Given** hệ thống có cấu hình `GOONG_API_KEY` hợp lệ, **When** người dùng gõ từ khóa địa chỉ chi tiết sau khi chọn Tỉnh/TP và Phường/Xã, **Then** hệ thống ưu tiên lấy gợi ý từ Goong Autocomplete V2 kèm tọa độ tâm & bán kính khu vực.
2. **Given** kết quả Goong có chứa `compound` hoặc `deprecated_compound`, **When** hệ thống phân tích gợi ý, **Then** hệ thống ánh xạ chính xác về Tỉnh/TP và Phường/Xã 2025 tương ứng và loại bỏ gợi ý thuộc tỉnh khác.
3. **Given** người dùng chọn một gợi ý từ Goong, **When** dữ liệu được gửi về Frontend, **Then** mã định danh địa điểm (`place_id`) được gắn tiền tố phân biệt để bước xác minh sử dụng đúng Goong Place Detail V2.

---

### User Story 2 - Xác minh địa chỉ nhanh & chính xác bằng Goong Place Detail V2 và Geocode V2 (Priority: P1)

Là khách hàng bấm Lưu địa chỉ hoặc Thanh toán, tôi muốn hệ thống xác minh địa chỉ bằng dữ liệu bản đồ Việt Nam chính xác và nhanh hơn, giảm tình trạng báo không tìm thấy địa chỉ có thật.

**Why this priority**: Giảm độ trễ (không bị rate-limit 1 giây/request của Nominatim khi Goong hoạt động) và nâng cao độ chính xác kiểm tra lệch khu vực.

**Independent Test**: Kiểm tra cả 2 luồng: chọn gợi ý từ Goong (gọi Place Detail V2) và nhập tự do (gọi Geocode V2), xác nhận trả về `MATCH` khi đúng khu vực, `MISMATCH` khi lệch phường/tỉnh, và vẫn tôn trọng Layer 1 kiểm tra cục bộ cũng như chấp nhận địa chỉ dân cư vi mô không mâu thuẫn.

**Acceptance Scenarios**:

1. **Given** người dùng chọn một gợi ý từ Goong và bấm Lưu, **When** backend xác minh, **Then** hệ thống gọi Goong Place Detail V2 để đối chiếu chính xác Tỉnh/TP và Phường/Xã (trả `MATCH` hoặc `MISMATCH`).
2. **Given** người dùng tự nhập địa chỉ tự do và bấm Lưu, **When** địa chỉ qua Layer 1 kiểm tra mâu thuẫn cục bộ, **Then** hệ thống đối chiếu qua Goong Geocode V2 với bộ lọc khớp từ khóa trước khi fallback sang Nominatim/Photon.
3. **Given** địa chỉ dân cư vi mô (`Tổ`, `Khu phố`, `Ấp`, `Thôn`, `Xóm`, ...) không mâu thuẫn khu vực và cả Goong lẫn các nguồn fallback đều không báo `MISMATCH`, **When** bấm Lưu, **Then** hệ thống vẫn cho phép lưu thẳng theo quy tắc đã duyệt.

---

### User Story 3 - Tự động Fallback an toàn & Bảo mật khóa API (Priority: P1)

Là vận hành viên hệ thống, tôi muốn hệ thống vẫn hoạt động bình thường khi chưa cấu hình `GOONG_API_KEY` hoặc khi Goong hết hạn mức/lỗi mạng, đồng thời khóa API tuyệt đối không bị lộ trong mã nguồn hay log.

**Why this priority**: Đảm bảo tính sẵn sàng cao (zero downtime) và tuân thủ bảo mật của dự án.

**Independent Test**: Khi `GOONG_API_KEY` trống hoặc API Goong trả lỗi/timeout/429, xác nhận hệ thống tự động chuyển về ArcGIS/Nominatim/Photon mà không trả lỗi 500 và không in giá trị `api_key` ra log.

**Acceptance Scenarios**:

1. **Given** `GOONG_API_KEY` chưa được cấu hình hoặc để trống, **When** người dùng gọi API gợi ý/xác minh địa chỉ, **Then** hệ thống bỏ qua Goong và chạy trực tiếp chuỗi ArcGIS → Nominatim → Photon hiện có.
2. **Given** Goong trả lỗi HTTP (403/429/5xx) hoặc timeout, **When** hệ thống ghi log cảnh báo, **Then** chuỗi `api_key` bị ẩn khỏi nội dung log và luồng xử lý tự động fallback sang nhà cung cấp tiếp theo.
3. **Given** khóa API Goong, **When** triển khai mã nguồn, **Then** khóa chỉ được đọc từ biến môi trường `GOONG_API_KEY`, tuyệt đối không hardcode trong repository.

---

### User Story 4 - Tương thích ngược hoàn toàn với Frontend & DTO hiện có (Priority: P2)

Là lập trình viên Frontend, tôi muốn tích hợp Goong phía Backend mà không phải sửa bất kỳ component, service hay định dạng API nào đang chạy ổn định ở Sổ địa chỉ và Thanh toán.

**Why this priority**: Giữ thay đổi tối giản, an toàn và dễ rollback.

**Independent Test**: Kiểm tra schema DTO request/response của `/api/shipment/suggest-address` và `/api/shipment/verify-address` giữ nguyên 100%, không cần build lại hay chỉnh sửa Frontend.

**Acceptance Scenarios**:

1. **Given** các màn hình `AddressBook` và `CheckoutPage` hiện tại, **When** Backend chuyển sang ưu tiên Goong V2, **Then** không có bất kỳ thay đổi bắt buộc nào ở Frontend.
2. **Given** bộ unit test địa chỉ hiện có (11 test cũ), **When** bổ sung tích hợp Goong, **Then** toàn bộ test cũ vẫn xanh 100%.

---

## Functional Requirements

- **FR-001**: Hệ thống MUST đọc khóa Goong từ biến môi trường `GOONG_API_KEY` (qua `application.properties`) và URL gốc từ `GOONG_BASE_URL` (mặc định `https://rsapi.goong.io`), không hardcode secret.
- **FR-002**: Khi `GOONG_API_KEY` có giá trị, hệ thống MUST ưu tiên gọi Goong Autocomplete V2 để lấy gợi ý địa chỉ, sử dụng tọa độ tâm và bán kính khu vực (nếu có) và bật trả `compound` cùng `deprecated_compound`.
- **FR-003**: Hệ thống MUST bóc tách `compound` / `deprecated_compound` trong phản hồi Goong để ánh xạ về đơn vị hành chính 2025 và MUST lọc bỏ mọi gợi ý ngoài Tỉnh/TP đã chọn.
- **FR-004**: Khi xác định tọa độ tâm Phường/Xã (`centroid`) và Goong đang bật, hệ thống MUST ưu tiên tra cứu qua Goong Geocode V2 trước Nominatim.
- **FR-005**: Khi người dùng chọn gợi ý từ Goong (`place_id` gắn tiền tố `goong:` trong trường `magicKey`), hệ thống MUST xác minh bằng Goong Place Detail V2; các `magicKey` không có tiền tố `goong:` MUST tiếp tục dùng ArcGIS như cũ.
- **FR-006**: Khi xác minh địa chỉ tự do và Goong đang bật, hệ thống MUST ưu tiên Goong Geocode V2 với bộ lọc `isRelevantMatch` trước khi fallback sang Nominatim (kèm legacy 2025) → Photon → `MICRO_ADDRESS_LOCAL` / `NOT_FOUND`.
- **FR-007**: Mọi lỗi gọi Goong (mạng, timeout, 403/429/5xx) hoặc khi không có key MUST fallback an toàn sang nhà cung cấp tiếp theo và MUST ẩn hoàn toàn `api_key` trong mọi thông điệp log.
- **FR-008**: Hệ thống MUST giữ nguyên contract DTO hiện tại và không yêu cầu chỉnh sửa mã nguồn Frontend.

---

## Success Criteria

- **SC-001**: Khi `GOONG_API_KEY` được cấu hình, 100% request gợi ý và xác minh (ngoài Layer 1) ưu tiên đi qua Goong V2 trước các nguồn quốc tế.
- **SC-002**: Khi `GOONG_API_KEY` trống hoặc Goong gặp lỗi/quota, 100% luồng gợi ý và xác minh tự động fallback về ArcGIS/Nominatim/Photon mà không phát sinh HTTP 500.
- **SC-003**: 0 trường hợp rò rỉ giá trị `GOONG_API_KEY` trong mã nguồn, cấu hình commit hoặc log lỗi.
- **SC-004**: Toàn bộ unit test `AddressVerificationServiceImplTest` (gồm test cũ và test mới cho Goong) pass 100% và `mvnw compile` đạt `BUILD SUCCESS`.
