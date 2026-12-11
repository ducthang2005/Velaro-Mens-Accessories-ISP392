# Feature Specification: SePay Bank Transfer Real-Time & Polling Reliability

**Feature Branch**: `034-sepay-bank-transfer-reliability`  
**Created**: 2026-12-11  
**Status**: Draft  
**Scope**: Backend (`application.properties`, `SepayService`, `SepayServiceImpl`, `PaymentController`) & Frontend (`BankTransferPage.jsx`, `paymentToast.js`, `paymentToast.test.js`)

## Problem Statement

Khi kiểm tra luồng thanh toán chuyển khoản quét QR **SePay** trên `localhost` (`/customer/checkout/bank_transfer/:orderCode`), hệ thống gặp 4 vấn đề chính:
1. **Phụ thuộc hoàn toàn vào Webhook từ SePay (`ngrok` / server public đang thức)**: Trên `localhost`, nếu không bật `ngrok` hoặc server Render Free Tier đang ngủ, SePay không đẩy được webhook vào `localhost:8080`, khiến màn hình chuyển khoản quay mãi dù khách đã chuyển tiền thành công.
2. **Lệch đường dẫn chống trùng toast (`paymentToast.js`)**: `shouldSuppressSsePaymentToast` đang kiểm tra prefix `/customer/checkout/bank-transfer` (dấu gạch ngang) trong khi route thực tế là `/customer/checkout/bank_transfer/:orderCode` (dấu gạch dưới), dễ gây nổ trùng 2 toast khi webhook bắn SSE cùng server.
3. **Polling chậm & mất số tiền khi F5 (`BankTransferPage.jsx`)**: Chờ tới `10 giây/lần` khi SSE kết nối, không check trạng thái ngay lúc mount, mất `amount` (`0₫`) nếu F5 lại trang, thiếu nút **"Tôi đã chuyển khoản — Kiểm tra ngay"**, và chưa gọi `fetchUnreadCount()` để cập nhật badge chuông.
4. **Truy vấn nặng & thiếu kiểm tra chủ đơn (`PaymentController.checkSepayStatus`)**: Endpoint `GET /api/payments/sepay/status/{orderCode}` đang gọi `orderService.getAllOrders().stream().filter(...)` tải toàn bộ đơn hàng toàn hệ thống mỗi nhịp poll và chưa kiểm tra quyền sở hữu tài khoản.

## User Stories

### US1 — Xác nhận thanh toán SePay nhanh và chính xác kể cả trên Localhost (Priority: P1)
Là Khách hàng, sau khi quét QR SePay thành công, màn hình chuyển khoản phải tự động hiển thị giao diện **Thanh toán thành công!** và toast duy nhất trong tối đa ~3 giây (hoặc ngay lập tức khi F5 / bấm **"Tôi đã chuyển khoản — Kiểm tra ngay"**).

### US2 — Không nổ trùng toast khi SSE và trang chuyển khoản cùng kích hoạt (Priority: P1)
Là Khách hàng, khi nhận xác nhận thanh toán qua SSE trên trang `/customer/checkout/bank_transfer/:orderCode`, chỉ hiển thị duy nhất 1 toast xanh `"Thanh toán thành công! Cảm ơn bạn."`, không bị nổ thêm toast xanh dương từ SSE notification listener.

### US3 — Khôi phục số tiền & xem thẳng chi tiết đơn hàng (Priority: P2)
Là Khách hàng, nếu tải lại trang (F5) ở màn hình quét QR SePay, số tiền và mã QR vẫn giữ nguyên không bị về `0₫`; sau khi thanh toán thành công có thể bấm xem ngay chi tiết đơn hàng vừa thanh toán.

### US4 — Tự động đối soát giao dịch SePay không cần ngrok/webhook (Priority: P1)
Là Developer/Manager, tôi muốn Backend **chủ động kéo lịch sử giao dịch mới nhất từ SePay API** (Outbound Pull Sync) mỗi khi kiểm tra trạng thái đơn còn `pending` nếu đã cấu hình `SEPAY_API_TOKEN`, để thanh toán QR thật trên `localhost` hoạt động tự động 100% mà không bao giờ cần mở `ngrok` hay kích hoạt lại webhook.

## Functional Requirements

- **FR-001**: Thêm cấu hình SePay Pull Sync vào `application.properties`:
  - `sepay.api.token=${SEPAY_API_TOKEN:}`
  - `sepay.api.url=${SEPAY_API_URL:https://my.sepay.vn/userapi/transactions/list}`
  - `sepay.account-number=${SEPAY_ACCOUNT_NUMBER:0967567061}`
  - `sepay.api.sync-cooldown-ms=${SEPAY_API_SYNC_COOLDOWN_MS:4000}`
- **FR-002**: Thêm `syncOrderPaymentFromSepay(String orderCode)` trong `SepayService` / `SepayServiceImpl`:
  - Khi `SEPAY_API_TOKEN` rỗng: bỏ qua êm ái và trả `false`.
  - Áp dụng cooldown tối thiểu `syncCooldownMs` (mặc định 4000ms) giữa các lần gọi SePay API để tôn trọng giới hạn rate-limit của SePay (3 req/s).
  - Hỗ trợ parse linh hoạt JSON response của cả SePay API v1 (`transactions[]`) lẫn v2 (`data[]`), lọc giao dịch tiền vào (`amount_in > 0`) có nội dung khớp `orderCode` (không phân biệt gạch ngang/hoa thường), dựng `SepayWebhookRequest` rồi gọi tái sử dụng `processWebhook(...)` (đã idempotent, ghi `OrderStatusHistory`, bắn SSE `payment_confirmed` + email).
- **FR-003**: Tối ưu `GET /api/payments/sepay/status/{orderCode}` trong `PaymentController.java` để tìm trực tiếp qua `orderRepository.findByOrderCode(orderCode)`, kiểm tra đơn thuộc `authentication.getName()` (hoặc `MANAGER`/`STAFF`/`ADMIN`), gọi `sepayService.syncOrderPaymentFromSepay(orderCode)` nếu đơn đang `pending`, rồi trả `{ status, amount, orderId, orderCode }`.
- **FR-004**: Sửa `shouldSuppressSsePaymentToast` trong `paymentToast.js` nhận diện cả `/customer/checkout/bank_transfer` và `/customer/checkout/bank-transfer`; bổ sung unit test trong `paymentToast.test.js`.
- **FR-005**: Cập nhật `BankTransferPage.jsx`: check trạng thái ngay khi mount để khôi phục `amount` & `orderId` khi F5, rút polling về `3000ms`, thêm nút **"Tôi đã chuyển khoản — Kiểm tra ngay"**, gọi `fetchUnreadCount()` khi thành công và thêm nút dẫn thẳng tới chi tiết đơn hàng.

## Success Criteria

- **SC-001**: Khi `SEPAY_API_TOKEN` được cấu hình trong `.env`, chuyển khoản SePay trên `localhost` tự động xác nhận đơn `paid`, gửi email + chuông + đổi màn hình thành công mà **không cần ngrok hay webhook inbound**.
- **SC-002**: Khi `SEPAY_API_TOKEN` để trống, mọi luồng khác hoạt động bình thường không lỗi.
- **SC-003**: `GET /api/payments/sepay/status/{orderCode}` chỉ chạy lookup theo `orderCode` (không còn `getAllOrders()`), chặn 403 khi user không sở hữu đơn, và trả đầy đủ `status`, `amount`, `orderId`, `orderCode`.
- **SC-004**: `mvnw test-compile`, `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` pass 100%.
