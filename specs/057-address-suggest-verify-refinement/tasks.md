# Tasks: Tối ưu gợi ý & xác minh địa chỉ chi tiết theo khu vực và địa giới hành chính 2025

**Input**: Design documents from `specs/057-address-suggest-verify-refinement/`  
**Prerequisites**: `spec.md`, `plan.md`

## Phase 1: Backend Core Logic (`AddressVerificationServiceImpl.java`)

- [x] [T001] [US1] Cập nhật `resolveWardCentroid` (trả `null` thay vì hardcode TP.HCM và chỉ cache tọa độ hợp lệ), gắn `searchExtent` (±0.6°) trong `fetchArcGisSuggestions` khi có `centroid`, và bổ sung helper package-private `filterSuggestionsByProvince` để loại bỏ gợi ý ngoài Tỉnh/TP đã chọn trong `suggestAddresses` (áp dụng cho cả ArcGIS và Photon fallback).
- [x] [T002] [US2] Bổ sung fallback truy vấn Nominatim theo tên hành chính cũ trước sáp nhập 2025 (`districtName` + `oldProvinceName` từ `vn-admin-2025.json`) trong `verifyWithGeocoders` khi truy vấn theo tên mới chưa tìm ra ứng viên khớp trong khu vực.
- [x] [T003] [US3] Bổ sung regex `MICRO_RESIDENTIAL_PREFIX_PATTERN` để tách tiền tố dân cư vi mô (`Tổ`, `Khu phố`, `Ấp`, `Thôn`, `Xóm`, `Khóm`, ...) trong `stripLeadingHouseNumber`, đồng thời thêm helper package-private `isMicroResidentialAddress` để trả `MATCH` (`source = "MICRO_ADDRESS_LOCAL"`) khi địa chỉ dân cư vi mô đã qua kiểm tra mâu thuẫn cục bộ và bản đồ chỉ trả `NOT_FOUND`.

## Phase 2: Unit Tests & Verification

- [x] [T004] [US1][US2][US3][US4] Bổ sung unit test trong `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImplTest.java` bao phủ: lọc bỏ gợi ý khác Tỉnh/TP (giữ gợi ý cùng tỉnh khác phường), chuẩn hóa `"Tổ 7 khu phố hưng thịnh"`, nhận diện/fallback địa giới cũ `Phường Bình Long` (`Tỉnh Đồng Nai` / `Bình Phước`), chấp nhận địa chỉ dân cư vi mô không mâu thuẫn, và vẫn chặn `MISMATCH` cũng như chuỗi chỉ có số `"123"` (`NOT_FOUND`).
- [x] [T005] [US4] Chạy `.\mvnw.cmd test -Dtest=AddressVerificationServiceImplTest` và `.\mvnw.cmd compile` trong `velaro-backend/velaro-backend` để xác minh toàn bộ unit test xanh và biên dịch thành công (`BUILD SUCCESS`).
