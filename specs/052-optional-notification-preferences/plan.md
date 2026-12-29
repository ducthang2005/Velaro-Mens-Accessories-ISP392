# Implementation Plan: Tùy chọn nhận thông báo tự do cho Buyer

**Branch**: `052-optional-notification-preferences` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Cho phép khách hàng (Buyer) tự bật/tắt cả 2 kênh **In-App** và **Email** cho toàn bộ 7 nhóm thông báo (`ORDER`, `PAYMENT`, `SHIPPING`, `RETURN`, `SUPPORT`, `PROMOTION`, `SYSTEM`) mà không bị khóa cứng **"Bắt buộc"**. Giải pháp tối giản theo **Ponytail mode**: tái sử dụng hoàn toàn bảng `NotificationPreference`, API `GET/PUT /api/notifications/preferences`, và cờ `optOutEligible` / `mandatory` có sẵn — **không** đổi DB schema, **không** thêm API mới, **không** thêm dependency mới.

## Technical Context

- **Backend**: Java 17+, Spring Boot 3.3.5 (`velaro-backend/velaro-backend`)
- **Frontend**: React 19, Vite 8, Tailwind CSS v4 (`velaro-frontend`)
- **Database**: PostgreSQL (không cần migration mới)
- **Affected layers**: Enum → Service callers → Unit Test → React component

## Design Changes

### 1. Backend

1. **`NotificationCategory.java`**
   - Chuyển `optOutEligible` từ `false` → `true` cho 6 nhóm: `ORDER`, `PAYMENT`, `SHIPPING`, `RETURN`, `SUPPORT`, `SYSTEM` (`PROMOTION` đã là `true`).
   - API `GET /api/notifications/preferences` tự động trả `optOutEligible: true` cho tất cả 7 nhóm.
   - `NotificationPreferenceServiceImpl.updatePreferences(...)` đã lưu `inAppEnabled`/`emailEnabled` cho mọi category hợp lệ → không cần sửa.

2. **Chuyển các điểm gửi thông báo cho Buyer từ `.mandatory(true)` → `.mandatory(false)`**:
   - `OrderServiceImpl.java`: 8 điểm (lines ~162, 252, 309, 648, 693, 803, 870, 898).
   - `OrderScheduler.java`: 1 điểm (line ~113).
   - `DeliverySimulationScheduler.java`: 2 điểm (lines ~84, 107).
   - `SepayServiceImpl.java`: 1 điểm (line ~178).
   - `ReturnService.java`: 1 điểm (line ~244).
   - `SupportTicketService.java`: 1 điểm (line ~297 — phản hồi hỗ trợ cho Buyer).
   - `NotificationServiceImpl.java`: 1 điểm (line ~37 — helper `createNotification`).

3. **Giữ nguyên `.mandatory(true)` (ngoài phạm vi opt-out của Buyer)**:
   - `NotificationDispatchServiceImpl.notifyStaffAndManagersNewOrder` (line ~206 — cảnh báo đơn mới cho Staff/Manager/Admin).
   - `AiRecommendationController.java` (line ~64 — yêu cầu tư vấn gửi Staff/Admin/Manager).
   - `ContactController.java` (line ~40 — form liên hệ gửi email Admin).
   - `SupportTicketService.java` (line ~361 — ticket mới gửi Staff/Admin/Manager).
   - `CampaignFanoutBatchService.java` (line ~104 — đã kiểm tra preference từ map preload).

4. **Test (`NotificationDispatchServiceTest.java`)**:
   - Giữ test `preferenceOptOutSkipsOptionalPromotionsButMandatoryBypasses` (xác nhận event nội bộ `mandatory(true)` vẫn bypass).
   - Bổ sung test xác nhận khi Buyer tắt `ORDER`/`PAYMENT` (từng kênh riêng lẻ In-App hoặc Email), event `mandatory(false)` sẽ bỏ qua đúng kênh đã tắt và vẫn gửi kênh còn bật.

### 2. Frontend

1. **`NotificationPreferencesPanel.jsx`**:
   - Cập nhật banner đầu trang cho đúng nghiệp vụ mới:
     - Tiêu đề: *"Tùy chỉnh thông báo theo nhu cầu của bạn"* (`text-balance`).
     - Nội dung: *"Bạn có thể bật hoặc tắt thông báo In-App và Email cho từng nhóm bên dưới. Riêng mã OTP bảo mật vẫn luôn được gửi qua email để đảm bảo an toàn tài khoản."* (`text-pretty`, dùng `\u00A0` nối từ ghép cuối câu nếu cần).
   - Chuẩn hóa mô tả từng dòng & badge (`whitespace-nowrap` nếu vẫn hiển thị fallback badge `!pref.optOutEligible`). Giữ cơ chế render theo `pref.optOutEligible` từ backend để không nhân đôi logic.
   - Đảm bảo nút `"Lưu cài đặt"` có `whitespace-nowrap`.

### 3. Security & Compatibility Check

- API `GET/PUT /api/notifications/preferences` vẫn yêu cầu xác thực (`Authentication`) và chỉ đọc/ghi đúng `accountId` của người đang đăng nhập.
- Email OTP (`AuthService` / `AccountService`) không đi qua `NotificationDispatchService`, nên không bao giờ bị Buyer tắt nhầm.
- Dữ liệu cũ chưa có row trong `NotificationPreference` mặc định `inAppEnabled = true`, `emailEnabled = true`.

## Non-Goals (Ponytail Discipline)

- Không xóa cột `isMandatory` trong bảng `Notification` hay trường `optOutEligible` trong DTO (tránh phá tương thích API và vẫn dùng cho thông báo nội bộ/campaign).
- Không tạo Flyway migration mới.
- Không thêm nút "Chọn tất cả / Bỏ chọn tất cả" hay toast/modal thừa ngoài yêu cầu.
