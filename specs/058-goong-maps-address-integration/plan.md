# Implementation Plan: Tích hợp Goong Maps API V2 cho gợi ý và xác minh địa chỉ chi tiết Việt Nam

**Branch**: `058-goong-maps-address-integration` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Tích hợp **Goong Maps REST API V2** làm nhà cung cấp gợi ý và xác minh địa chỉ ưu tiên số 1 tại Việt Nam khi có `GOONG_API_KEY`, tận dụng sẵn dữ liệu hành chính mới 2025 (`compound` và `deprecated_compound`). Nếu chưa cấu hình key hoặc Goong lỗi/hết hạn mức, hệ thống tự động fallback về chuỗi **ArcGIS → Nominatim (kèm legacy 2025) → Photon → `MICRO_ADDRESS_LOCAL` / `NOT_FOUND`** đã có. Thay đổi tối giản (Ponytail mode): không thêm dependency mới, không đổi DTO và không sửa Frontend.

## Technical Context

- **Stack**: Java 17, Spring Boot 3.x, `spring-dotenv` đã có sẵn trong `pom.xml` (tự nạp biến từ `velaro-backend/velaro-backend/.env`).
- **Tập tin chỉnh sửa**:
  - `velaro-backend/velaro-backend/src/main/resources/application.properties`
  - `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImpl.java`
  - `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImplTest.java`
- **Tập tin không thay đổi**:
  - Toàn bộ DTO (`AddressVerifyRequest`, `AddressVerifyResponse`, `AddressSuggestionResponse`).
  - `ShipmentController.java`.
  - Toàn bộ mã nguồn Frontend (`AddressDetailInput.jsx`, `AddressMismatchModal.jsx`, `AddressBook.jsx`, `CheckoutPage.jsx`).

## Design Details

### 1. Cấu hình & Bảo mật (`application.properties` + `AddressVerificationServiceImpl`)
- Thêm vào `application.properties`:
  ```properties
  # Goong Maps API V2 (optional primary provider for Vietnam address autocomplete & verification)
  goong.api.key=${GOONG_API_KEY:}
  goong.base-url=${GOONG_BASE_URL:https://rsapi.goong.io}
  ```
- Trong `AddressVerificationServiceImpl`:
  - Tiêm field:
    ```java
    @Value("${goong.api.key:}")
    private String goongApiKey = "";

    @Value("${goong.base-url:https://rsapi.goong.io}")
    private String goongBaseUrl = "https://rsapi.goong.io";
    ```
  - Giữ nguyên constructor không tham số và thêm package-private `configureGoong(String apiKey, String baseUrl)` phục vụ unit test.
  - Helper `boolean isGoongEnabled()` kiểm tra `goongApiKey != null && !goongApiKey.isBlank()`.
  - Helper `String sanitizedGoongBaseUrl()` cắt dấu `/` ở cuối để ghép URL sạch.
  - **Bảo mật log**: helper `static String sanitizeLogError(Exception e)` (hoặc nhận thêm `secret` để thay bằng `***` và regex `api_key=[^&\s"']+` → `api_key=***`) để đảm bảo `GOONG_API_KEY` không bao giờ xuất hiện trong log lỗi của `RestTemplate` / `HttpClient`.

### 2. Goong Autocomplete V2 (`GET {baseUrl}/v2/place/autocomplete`)
- Trong `suggestAddresses(...)`:
  1. Gọi `resolveWardCentroid(...)` (ưu tiên `queryGoongCentroid(...)` trước Nominatim khi `isGoongEnabled()`).
  2. Nếu `isGoongEnabled()`, gọi `fetchGoongSuggestions(...)` rồi lọc qua `filterSuggestionsByProvince(...)`.
  3. Nếu rỗng (hoặc Goong chưa bật/lỗi) → fallback `fetchArcGisSuggestions(...)` + `filterSuggestionsByProvince(...)`.
  4. Nếu vẫn rỗng → fallback `fetchPhotonSuggestions(...)` + `filterSuggestionsByProvince(...)`.
- Tham số Goong Autocomplete V2:
  - `api_key`, `input`, `more_compound=true`, `has_deprecated_administrative_unit=true`, `limit=8`.
  - Nếu `centroid != null && centroid.length == 2`: gắn thêm `location=<lat>,<lng>&radius=50` (format `Locale.ROOT`).
- Helper package-private `parseGoongPrediction(JsonNode prediction, ProvinceEntry selectedProv, WardEntry selectedWard, String fallbackProvName, String fallbackWardName)`:
  - Đọc `place_id`, `description`, `structured_formatting.main_text`, `structured_formatting.secondary_text`.
  - Đọc `compound` (`province`, `commune`, `district`) và `deprecated_compound` (`province`, `commune`, `district`).
  - Xác định `detectedProv`: thử `compound.province` → `deprecated_compound.province` → phân đoạn cuối của `description`.
  - Xác định `detectedWard` trong `scopeProv` (`detectedProv != null ? detectedProv : selectedProv`): thử `compound.commune` → `deprecated_compound.commune` → `compound.district` → `deprecated_compound.district`.
  - Dọn sạch phần phường/tỉnh lặp lại ở cuối `secondaryText` khi ghép `detailAddress` (giữ `primaryText` làm tiêu đề chính).
  - Gán `magicKey = placeId.isBlank() ? "" : "goong:" + placeId` để phân biệt hoàn toàn với `magicKey` của ArcGIS mà **không cần sửa DTO hay Frontend**.
  - Tính `inSelectedArea` dựa trên `provMatches && wardMatches`.

### 3. Goong Centroid (`GET {baseUrl}/v2/geocode`) & Place Detail V2 (`GET {baseUrl}/v2/place/detail`)
- **`queryGoongCentroid(String addressQuery, ProvinceEntry expectedProv)`**:
  - Gọi `GET {baseUrl}/v2/geocode?address=<encoded>&has_deprecated_administrative_unit=true&api_key=<encoded>`.
  - Kiểm tra khớp `expectedProv` (nếu có) qua `compound.province` / `deprecated_compound.province` rồi lấy `geometry.location.lat` / `lng`.
  - Khi `isGoongEnabled()` và Goong trả về tọa độ hợp lệ → trả ngay, không tốn thời gian chờ Nominatim.
- **`verifyWithGoongPlaceDetail(AddressVerifyRequest request, ProvinceEntry selectedProv, WardEntry selectedWard, String selectedProvName, String selectedWardName)`**:
  - Trong `verifyAddress(...)`, kiểm tra:
    - Nếu `request.getMagicKey()` bắt đầu bằng `"goong:"`:
      - Nếu `isGoongEnabled()`, gọi `verifyWithGoongPlaceDetail(...)` với `place_id` đã bỏ tiền tố `"goong:"` và `has_deprecated_administrative_unit=true`.
      - Parse `result.compound` & `result.deprecated_compound`, `result.formatted_address`, `result.geometry.location.{lat,lng}`.
      - Trả `MATCH` hoặc `MISMATCH` với `source = "GOONG_PLACE_DETAIL"`.
      - Nếu Goong lỗi/không tìm thấy → fallback tiếp xuống luồng kiểm tra tự do bên dưới (không gọi nhầm ArcGIS với `place_id` của Goong).
    - Ngược lại (không bắt đầu bằng `"goong:"`): giữ nguyên `verifyWithArcGisMagicKey(...)`.

### 4. Goong Geocode V2 (`GET {baseUrl}/v2/geocode`) trong `verifyWithGeocoders(...)`
- Helper package-private `searchGoongGeocode(String address)` (gọi `GET {baseUrl}/v2/geocode?address=...&has_deprecated_administrative_unit=true&api_key=...`, trả mảng `results` hoặc `null` nếu lỗi).
- Khi `isGoongEnabled()`, gọi `verifyWithGoongGeocoder(...)` trước Nominatim:
  - Query 1: `coreQuery + ", " + selectedWardName + ", " + selectedProvName` → khớp (`isRelevantMatch`) và trong khu vực trả `MATCH` (`source = "GOONG"`).
  - Query 2: `coreQuery + ", " + selectedProvName` → khớp trong khu vực trả `MATCH`, lệch phường trả `MISMATCH` (`source = "GOONG"`).
  - Query 3 (khi `coreTokens.size() >= 2`): `coreQuery` → khớp trong khu vực trả `MATCH`, lệch tỉnh/phường trả `MISMATCH` (`source = "GOONG"`).
  - Nếu Goong trả kết quả có phản hồi (`anyProviderResponded = true`) nhưng không có ứng viên đạt ngưỡng khớp → vẫn cho phép fallback xuống Nominatim/Photon/legacy 2025 để tăng tỷ lệ tìm thấy trước khi kết luận `NOT_FOUND` (hoặc `MICRO_ADDRESS_LOCAL`).
  - Nếu Goong lỗi (429/403/timeout) → ghi warning đã sanitize `api_key`, không dừng luồng, tự động rơi xuống Nominatim/Photon.

## Security & Compatibility Check

- Không lưu khóa `GOONG_API_KEY` trong code hay `application.properties`.
- Toàn bộ URL chứa `api_key` không bao giờ được in ra log (ẩn bằng `sanitizeLogError`).
- Không thay đổi cấu hình JWT/RBAC, không mở thêm endpoint mới.
- Tương thích ngược 100% khi không có biến môi trường `GOONG_API_KEY`.

## Verification Strategy

- Unit test: `.\mvnw.cmd test -Dtest=AddressVerificationServiceImplTest`
- Build gate Backend: `.\mvnw.cmd compile`
- Sau khi triển khai, người dùng thêm `GOONG_API_KEY=<key>` vào `velaro-backend/velaro-backend/.env` rồi restart backend để test live.
