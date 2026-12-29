# Feature Specification: Tùy chọn nhận thông báo tự do cho Buyer

**Feature Branch**: `052-optional-notification-preferences`  
**Created**: 2026-12-28  
**Status**: Draft (Awaiting Review Gate)  
**Input**: User request: *"các vấn đề thông báo đâu cần bắt buôc đau, cái này có thể buyer chọn nhé"* (kèm ảnh màn hình trang Cài đặt thông báo của khách hàng).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Buyer tự bật/tắt mọi nhóm thông báo (Priority: P1)

Là khách hàng (Buyer), tôi muốn tự bật hoặc tắt từng kênh **In-App** và **Email** cho tất cả 7 nhóm thông báo (`Đơn hàng`, `Thanh toán`, `Vận chuyển`, `Đổi trả & Hoàn tiền`, `Hỗ trợ`, `Khuyến mãi & Voucher`, `Hệ thống`), thay vì bị khóa cứng với nhãn **"Bắt buộc"**.

**Why this priority**: Đây là yêu cầu trực tiếp của người dùng; hiện 6/7 nhóm bị khóa disabled trên UI và backend bỏ qua tùy chọn khi event có `mandatory=true`.

**Independent Test**: Mở `/customer/profile` → tab **Thông báo**, xác nhận cả 7 nhóm đều hiển thị checkbox In-App và Email có thể click được (không còn badge "Bắt buộc"), tắt thử một vài nhóm/kênh, nhấn **Lưu cài đặt**, reload trang và kiểm tra trạng thái lưu giữ đúng.

**Acceptance Scenarios**:

1. **Given** Buyer đã đăng nhập và mở cài đặt thông báo, **When** trang tải xong, **Then** cả 7 nhóm (`ORDER`, `PAYMENT`, `SHIPPING`, `RETURN`, `SUPPORT`, `PROMOTION`, `SYSTEM`) đều trả về `optOutEligible: true` và mọi checkbox In-App/Email đều bật tương tác (mặc định ban đầu vẫn là `true` nếu chưa từng chỉnh sửa).
2. **Given** Buyer bỏ chọn Email của `ORDER` hoặc In-App của `SHIPPING` và nhấn **Lưu cài đặt**, **When** tải lại trang, **Then** hệ thống giữ đúng trạng thái đã lưu.
3. **Given** Banner hướng dẫn phía trên danh sách, **When** hiển thị cho Buyer, **Then** nội dung thông tin rõ ràng: Buyer toàn quyền bật/tắt các nhóm thông báo qua In-App và Email; riêng **mã OTP bảo mật** vẫn luôn gửi qua email để đảm bảo an toàn tài khoản.

---

### User Story 2 - Hệ thống tôn trọng tùy chọn khi gửi thông báo cho Buyer (Priority: P1)

Là hệ thống Backend, khi phát sinh thông báo gửi tới Buyer (đơn hàng, thanh toán, vận chuyển, đổi trả/hoàn tiền, phản hồi hỗ trợ, khuyến mãi, hệ thống), hệ thống phải kiểm tra cấu hình `NotificationPreference` của Buyer trước khi tạo notification In-App hoặc đưa email vào hàng đợi gửi.

**Why this priority**: Nếu chỉ mở checkbox ở UI mà giữ `.mandatory(true)` ở backend thì việc tắt của Buyer sẽ không có tác dụng thực tế.

**Independent Test**: Tắt kênh In-App/Email của `ORDER`, `PAYMENT`, `SHIPPING`, `RETURN`, hoặc `SUPPORT` cho một tài khoản test → gọi `NotificationDispatchService.enqueue(...)` (qua sự kiện tương ứng hoặc test tự động) → xác nhận kênh đã tắt không tạo bản ghi `Notification` / `NotificationDelivery`, còn kênh vẫn bật vẫn được tạo bình thường.

**Acceptance Scenarios**:

1. **Given** Buyer đã tắt `emailEnabled` cho `ORDER` nhưng giữ `inAppEnabled = true`, **When** đơn hàng được xác nhận COD, **Then** chuông thông báo In-App vẫn nhận được nhưng không tạo email delivery.
2. **Given** Buyer đã tắt `inAppEnabled` và `emailEnabled` cho `PAYMENT` / `SHIPPING` / `RETURN` / `SUPPORT`, **When** phát sinh sự kiện tương ứng cho Buyer, **Then** cả hai kênh đều bị bỏ qua.
3. **Given** thông báo nội bộ cho Staff/Manager/Admin (`notifyStaffAndManagersNewOrder`, `AiRecommendationController`, `ContactController`, `SupportTicketService` phía staff) hoặc email **OTP**, **When** phát sinh sự kiện, **Then** vẫn luôn gửi bình thường (không bị ảnh hưởng bởi tùy chọn của Buyer).
4. **Given** `NotificationDispatchService.enqueue(...)` nhận một event vẫn gắn `mandatory(true)` (ví dụ nội bộ staff hoặc `CampaignFanoutBatchService` đã kiểm tra preference từ map batch), **When** xử lý, **Then** cơ chế bypass `mandatory(true)` vẫn hoạt động nguyên vẹn để không làm hỏng luồng nội bộ/campaign.

---

### Edge Cases

- Tài khoản chưa từng lưu dòng nào trong bảng `NotificationPreference`: mặc định `inAppEnabled = true` và `emailEnabled = true` cho tất cả 7 nhóm (không mất thông báo với user cũ/mới).
- Buyer tắt hoàn toàn cả In-App và Email cho mọi nhóm: lưu thành công bình thường; OTP đăng ký/quên mật khẩu/đổi mật khẩu vẫn gửi email vì đi qua luồng Auth/Account riêng.
- `SupportTicketService` trả lời cho khách vãng lai (guest, `customerAccount == null`): vẫn gửi email vì không có `accountId` để tra `NotificationPreference`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tất cả 7 giá trị trong `NotificationCategory` (`ORDER`, `PAYMENT`, `SHIPPING`, `RETURN`, `SUPPORT`, `PROMOTION`, `SYSTEM`) phải có `optOutEligible = true`.
- **FR-002**: Tất cả các điểm dispatch thông báo hướng tới **Buyer** đang hardcode `.mandatory(true)` phải chuyển sang `.mandatory(false)` để `NotificationDispatchServiceImpl` tôn trọng `NotificationPreference`:
  - `OrderServiceImpl` (8 chỗ: tạo đơn, VNPAY, COD, đang giao, đã giao, buyer hủy, GHN hủy, GHN hoàn về)
  - `OrderScheduler` (1 chỗ: tự động hủy đơn quá hạn 15 phút)
  - `DeliverySimulationScheduler` (2 chỗ: giao thất bại/thành công giả lập)
  - `SepayServiceImpl` (1 chỗ: thanh toán thành công SePay)
  - `ReturnService` (1 chỗ: hoàn tiền thành công)
  - `SupportTicketService` (1 chỗ: phản hồi hỗ trợ cho customer; giữ nguyên `.mandatory(true)` cho thông báo gửi tới staff)
  - `NotificationServiceImpl.createNotification(...)` (1 chỗ: helper chung)
- **FR-003**: Giữ nguyên `.mandatory(true)` đối với:
  - Thông báo nội bộ cho Staff/Manager/Admin (`NotificationDispatchServiceImpl.notifyStaffAndManagersNewOrder`, `AiRecommendationController`, `ContactController`, `SupportTicketService` staff alert)
  - `CampaignFanoutBatchService` (đã tự tra `NotificationPreference` theo batch map)
- **FR-004**: Cập nhật `NotificationPreferencesPanel.jsx`:
  - Sửa banner phía trên từ thông báo "luôn được bật / bắt buộc" sang thông báo cho phép Buyer tự chọn bật/tắt In-App và Email theo từng nhóm (lưu ý riêng mã OTP bảo mật vẫn luôn gửi qua email).
  - Loại bỏ hiển thị ép buộc / chuẩn hóa mô tả ngắn & giữ logic `optOutEligible` từ API (có fallback thân thiện, không rớt chữ lẻ tiếng Việt theo quy tắc Typography: `text-balance`, `text-pretty`, `whitespace-nowrap`, `\u00A0` nếu cần).
- **FR-005**: Không thay đổi schema DB (bảng `NotificationPreference` đã hỗ trợ lưu cả 7 nhóm; `NotificationPreferenceServiceImpl.updatePreferences` đã lưu cho mọi category hợp lệ).
- **FR-006**: Cập nhật / bổ sung unit test cho `NotificationDispatchServiceTest` để kiểm chứng cơ chế tôn trọng `NotificationPreference` trên nhóm giao dịch (như `ORDER` / `PAYMENT`) khi `mandatory = false`, đồng thời vẫn giữ test chứng minh event `mandatory = true` (nội bộ) bypass preference.

### Key Entities

- `NotificationCategory` (enum): Định nghĩa 7 nhóm thông báo và cờ `optOutEligible`.
- `NotificationPreference` (entity có sẵn): Lưu `accountId`, `category`, `inAppEnabled`, `emailEnabled`.
- `NotificationRequestedEvent` (event có sẵn): Cờ `mandatory` quyết định có bypass preference hay không.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% (7/7) nhóm thông báo hiển thị ở trang cài đặt Buyer đều cho phép bật/tắt độc lập kênh In-App và Email; không còn nhóm nào bị khóa disabled với nhãn "Bắt buộc".
- **SC-002**: 100% (15/15) điểm dispatch thông báo hướng tới Buyer đều dùng `mandatory(false)` và tôn trọng cài đặt `NotificationPreference` đã lưu.
- **SC-003**: Thông báo nội bộ Staff/Manager/Admin, fanout campaign, và email OTP giữ nguyên hành vi hiện tại (không hồi quy).
- **SC-004**: `mvn test-compile` (và chạy `NotificationDispatchServiceTest` nếu profile test hoạt động offline) + `npm run build` đều PASS.
