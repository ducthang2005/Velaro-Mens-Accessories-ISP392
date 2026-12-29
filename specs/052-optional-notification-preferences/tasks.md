# Tasks: Tùy chọn nhận thông báo tự do cho Buyer

**Input**: Design documents from `specs/052-optional-notification-preferences/`  
**Prerequisites**: `spec.md`, `plan.md`

## Phase 1: Backend Core (Enum & Dispatch Callers)

- [x] [T001] [US1] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/notification/enums/NotificationCategory.java` để đặt `optOutEligible = true` cho cả 7 nhóm (`ORDER`, `PAYMENT`, `SHIPPING`, `RETURN`, `SUPPORT`, `PROMOTION`, `SYSTEM`).
- [x] [T002] [US2] Chuyển các thông báo hướng tới Buyer từ `.mandatory(true)` sang `.mandatory(false)` trong `OrderServiceImpl.java` (8 chỗ), `OrderScheduler.java` (1 chỗ), `DeliverySimulationScheduler.java` (2 chỗ), `SepayServiceImpl.java` (1 chỗ), `ReturnService.java` (1 chỗ), `SupportTicketService.java` (1 chỗ customer reply — giữ nguyên staff alert ở dòng 361), và `NotificationServiceImpl.java` (1 chỗ).

## Phase 2: Frontend UI Update

- [x] [T003] [US1] Cập nhật `velaro-frontend/src/components/profile/NotificationPreferencesPanel.jsx`: đổi nội dung banner sang thông điệp cho phép Buyer tự chọn bật/tắt (riêng OTP bảo mật vẫn luôn gửi qua email), áp dụng quy tắc typography tiếng Việt (`text-balance`, `text-pretty`, `whitespace-nowrap`, chống rớt từ lẻ).

## Phase 3: Tests & Verification

- [x] [T004] [US2] Bổ sung test case trong `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/notification/NotificationDispatchServiceTest.java` kiểm chứng tắt riêng từng kênh In-App / Email cho nhóm `ORDER` hoặc `PAYMENT` với `mandatory(false)`.
- [x] [T005] [US1] Chạy kiểm tra build: `mvnw.cmd test-compile` (và chạy test `NotificationDispatchServiceTest` nếu DB test khả dụng) ở Backend và `npm run build` ở Frontend.
