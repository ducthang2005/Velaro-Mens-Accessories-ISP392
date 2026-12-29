# Implementation Plan: Tối ưu gợi ý & xác minh địa chỉ chi tiết theo khu vực và địa giới hành chính 2025

**Branch**: `057-address-suggest-verify-refinement` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Cải thiện độ chính xác và trải nghiệm của tính năng gợi ý & xác minh địa chỉ chi tiết trên nền các dịch vụ bản đồ **miễn phí** hiện có (ArcGIS World GeocodeServer + OpenStreetMap Nominatim + Photon fallback) và bộ dữ liệu hành chính sáp nhập 2025 (`vn-admin-2025.json`). Toàn bộ thay đổi gói gọn tại **1 service backend** và bộ unit test tương ứng, không thêm API key trả phí, không thêm dependency mới và không cần chỉnh sửa Frontend.

## Technical Context

- **Stack**: Java 17, Spring Boot 3.x (`velaro-backend/velaro-backend`)
- **Kiến trúc tuân thủ**: Giữ nguyên `Controller` (`ShipmentController`) → `Service` (`AddressVerificationService` / `AddressVerificationServiceImpl`) và giữ nguyên toàn bộ DTO (`AddressVerifyRequest`, `AddressVerifyResponse`, `AddressSuggestionResponse`).
- **Tập tin chỉnh sửa**:
  - `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImpl.java`
  - `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImplTest.java`
- **Tập tin không thay đổi (tái sử dụng hành vi sẵn có)**:
  - Frontend: `AddressDetailInput.jsx` (tự ẩn dropdown khi danh sách rỗng), `AddressMismatchModal.jsx`, `AddressBook.jsx`, `CheckoutPage.jsx` (chỉ bật popup khi `status` là `MISMATCH` hoặc `NOT_FOUND`, còn `MATCH` sẽ lưu thẳng).
  - Data: `velaro-backend/velaro-backend/src/main/resources/data/vn-admin-2025.json` (đã chứa `DistrictName`, `ProvinceName`, `oldUnits`, `oldProvinces`).

## Design Details (4 tinh chỉnh tối giản — Ponytail Mode)

### 1. Khóa phạm vi gợi ý theo Tỉnh/TP đã chọn (US1)
- **`resolveWardCentroid(...)`**:
  - Trả về `null` khi không tìm được tọa độ tâm từ Nominatim thay vì hardcode fallback TP.HCM (`10.7769, 106.7009`).
  - Chỉ cache tọa độ hợp lệ (khác `null`) để tránh cache sai và tránh kéo gợi ý các tỉnh khác về TP.HCM.
- **`fetchArcGisSuggestions(...)`**:
  - Nếu `centroid != null`, truyền thêm `location=<lon>,<lat>` và `searchExtent=<lon-0.6>,<lat-0.6>,<lon+0.6>,<lat+0.6>` (hộp bao ±0.6° quanh khu vực đã chọn) cùng `countryCode=VNM`.
  - Nếu `centroid == null`, vẫn giữ `countryCode=VNM` và dựa vào bước lọc cứng bên dưới.
- **`filterSuggestionsByProvince(List<AddressSuggestionResponse> list, ProvinceEntry selectedProv, String fallbackProvName)`** (package-private để unit test trực tiếp):
  - Nếu có `selectedProv` hoặc `fallbackProvName`:
    - Loại bỏ gợi ý nếu `detectedProvinceId` khác `selectedProv.id` hoặc `detectedProvince` chuẩn hóa khác tên tỉnh đã chọn (kể cả khi `oldProvinces` của `selectedProv` không chứa).
    - Trường hợp gợi ý không parse được `detectedProvince`, kiểm tra phần cuối `fullText` xem có nhắc rõ một tỉnh khác trong `allProvinces` không; nếu có thì loại bỏ.
  - Giữ lại gợi ý cùng tỉnh (ưu tiên `inSelectedArea == true` lên đầu, khác phường vẫn giữ nguyên nhãn cảnh báo màu cam từ Frontend).
- Áp dụng `filterSuggestionsByProvince(...)` cho cả kết quả ArcGIS (trước khi quyết định fallback sang Photon) và kết quả Photon fallback (trước khi lưu `suggestCache` và trả về).

### 2. Fallback tên hành chính cũ trước sáp nhập 2025 khi xác minh Nominatim (US2)
- Trong `verifyWithGeocoders(...)`, ngay sau Query A (`coreQuery, selectedWardName, selectedProvName, Việt Nam`) nếu chưa tìm thấy ứng viên khớp trong khu vực:
  - Kiểm tra `selectedWard != null` có `oldProvinceName` khác `selectedProvName` (so sánh chuẩn hóa) hoặc có `districtName` khác `selectedWardName`.
  - Nếu có, ghép truy vấn legacy: `coreQuery` + (`, ` + `districtName` nếu khác rỗng) + (`, ` + `oldProvinceName` nếu khác rỗng) + `, Việt Nam` rồi gọi thêm 1 lần `searchNominatim`.
  - Lưu ý `shortcut`: giới hạn tối đa 1 truy vấn legacy bổ sung để không kéo dài độ trễ theo rate-limit 1 req/s của Nominatim; nâng cấp khi chuyển sang dịch vụ geocoder riêng.

### 3. Chuẩn hóa tiền tố dân cư vi mô (`Tổ / Khu phố / Ấp / Thôn / Xóm / Khóm`) (US3)
- Thêm regex `MICRO_RESIDENTIAL_PREFIX_PATTERN` để bóc tách cụm tiền tố dân cư vi mô ở đầu chuỗi trong `stripLeadingHouseNumber(...)`, ví dụ:
  - `tổ 7`, `tổ dân phố 7`, `khu phố 3`, `khu dân cư 2`, `ấp 4`, `thôn 2`, `xóm 1`, `khóm 5`, `buôn ...`, `bản ...` khi đi kèm số/mã ngắn hoặc đứng trước tên đường/khu vực.
- **Không** đưa các từ đơn dễ trùng tên đường (`dan`, `ban`, `tieu`) vào `GENERIC_STOP_TOKENS`.
- Đảm bảo bảo toàn nguyên vẹn kết quả các test hiện có:
  - `"454 – 456 đường 30/4"` → `["30", "thang", "4"]`
  - `"Chùa Lam Sơn Tịnh Độ"` → không khớp nhầm `"Chùa Lam Sơn"`
  - `"101 Nguyễn Chí Thanh"` → không khớp nhầm `"Nguyễn Trãi"`
  - `"Đại học FPT"` → khớp `"Trường Đại học FPT Thành phố Hồ Chí Minh"`

### 4. Chấp nhận lưu thẳng địa chỉ dân cư vi mô khi không có mâu thuẫn (US3 & US4)
- Thêm helper package-private `isMicroResidentialAddress(String detailAddress)`:
  - Kiểm tra sau khi chuẩn hóa không dấu: khớp một trong các mẫu dân cư vi mô (`\bto\s+dan\s+pho\b`, `\bto\s+\d+[a-z]?\b`, `\bkhu\s+pho\b`, `\bkhu\s+dan\s+cu\b`, `\bkdc\b`, `\bap\b`, `\bthon\b`, `\bxom\b`, `\bkhom\b`, `\bbuon\b`, `\bban\b`, `\bhem\s+\d+`, `\bngo\s+\d+`, `\bngach\s+\d+`).
  - Yêu cầu chuỗi gốc có tối thiểu 2 token có nghĩa (sau `normalizeForCompare`) để tránh chấp nhận các chuỗi quá cụt như `"123"` hoặc chỉ `"to 7"`.
- Giữ nguyên thứ tự kiểm tra trong `verifyAddress(...)`:
  1. Layer 1 (`checkLocalAdminContradiction`) — vẫn chặn ngay `MISMATCH` nếu ghi nhầm phường/tỉnh khác.
  2. Layer 2 (`verifyWithGeocoders`) — kiểm tra bản đồ với Nominatim (kèm legacy 2025 fallback) và Photon.
  3. Chỉ khi kết quả là `NOT_FOUND` (không phải `MISMATCH` và không phải `SERVICE_UNAVAILABLE`) **và** `isMicroResidentialAddress(detail)` là `true` → trả `AddressVerifyResponse` với:
     - `status = "MATCH"`
     - `valid = true`
     - `source = "MICRO_ADDRESS_LOCAL"`
     - `selectedProvince = selectedProvName`
     - `selectedWard = selectedWardName`
     - `detectedProvince = selectedProvName`
     - `detectedProvinceId = selectedProv != null ? selectedProv.id : null`
     - `detectedWard = selectedWardName`
     - `detectedWardCode = selectedWard != null ? selectedWard.code : null`
     - `message = "Địa chỉ khu dân cư hợp lệ với khu vực đã chọn."`

## Security & Compatibility Check

- Không mở thêm endpoint, không đổi rule JWT/RBAC trong `SecurityConfig`.
- Không ghi log thông tin nhạy cảm, không thêm secret hay biến môi trường mới.
- Các caller hiện tại (`AddressBook.jsx`, `CheckoutPage.jsx`) xử lý sẵn mọi `status` khác `MISMATCH`/`NOT_FOUND` theo hướng cho lưu tiếp.

## Verification Strategy

- Chạy unit test:
  ```powershell
  .\mvnw.cmd test -Dtest=AddressVerificationServiceImplTest
  ```
- Chạy build gate Backend:
  ```powershell
  .\mvnw.cmd compile
  ```
  (tại thư mục `velaro-backend/velaro-backend`).
