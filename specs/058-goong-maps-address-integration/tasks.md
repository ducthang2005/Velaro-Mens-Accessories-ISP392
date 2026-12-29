# Tasks: Tích hợp Goong Maps API V2 cho gợi ý và xác minh địa chỉ chi tiết Việt Nam

**Input**: Design documents from `specs/058-goong-maps-address-integration/`  
**Prerequisites**: `spec.md`, `plan.md`

## Phase 1: Configuration & Security

- [x] [T001] [US3] Thêm cấu hình `goong.api.key=${GOONG_API_KEY:}` và `goong.base-url=${GOONG_BASE_URL:https://rsapi.goong.io}` vào `velaro-backend/velaro-backend/src/main/resources/application.properties`; tiêm `@Value`, thêm `configureGoong(...)`, `isGoongEnabled()` và `sanitizeLogError(...)` (ẩn `api_key` khỏi log) trong `AddressVerificationServiceImpl.java`.

## Phase 2: Goong Autocomplete V2 & Centroid

- [x] [T002] [US1][US3] Triển khai `queryGoongCentroid(...)` (ưu tiên trong `resolveWardCentroid` trước Nominatim), `fetchGoongSuggestions(...)`, và helper package-private `parseGoongPrediction(...)` (bóc tách `compound` + `deprecated_compound`, gán `magicKey = "goong:" + placeId`), tích hợp vào `suggestAddresses(...)` kèm lọc `filterSuggestionsByProvince` và fallback tự động sang ArcGIS → Photon.

## Phase 3: Goong Place Detail V2 & Geocode V2 Verification

- [x] [T003] [US2][US3] Triển khai `verifyWithGoongPlaceDetail(...)` cho `magicKey` có tiền tố `"goong:"` (không gọi nhầm ArcGIS) và `verifyWithGoongGeocoder(...)` (tái sử dụng `isRelevantMatch`) ưu tiên trước Nominatim trong `verifyWithGeocoders(...)`, đảm bảo fallback mượt sang Nominatim (kèm legacy 2025) → Photon → `MICRO_ADDRESS_LOCAL` / `NOT_FOUND`.

## Phase 4: Unit Tests & Verification

- [x] [T004] [US1][US2][US3][US4] Bổ sung unit tests deterministic trong `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImplTest.java` cho: `parseGoongPrediction` (bóc tách `compound` / `deprecated_compound`, prefix `"goong:"`), `verifyWithGoongPlaceDetail` / `verifyWithGoongGeocoder` (`MATCH` & `MISMATCH`), `sanitizeLogError` không lộ `api_key`, và fallback khi chưa cấu hình key hoặc Goong lỗi.
- [x] [T005] [US4] Chạy `.\mvnw.cmd test -Dtest=AddressVerificationServiceImplTest` và `.\mvnw.cmd compile` trong `velaro-backend/velaro-backend` để xác minh xanh toàn bộ unit test và `BUILD SUCCESS`.
