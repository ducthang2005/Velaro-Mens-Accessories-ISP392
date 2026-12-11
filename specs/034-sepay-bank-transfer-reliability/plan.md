# Implementation Plan: SePay Bank Transfer Real-Time & Polling Reliability

**Branch**: `034-sepay-bank-transfer-reliability` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Technical Context
- **Backend**: `application.properties`, `SepayService.java`, `SepayServiceImpl.java`, `PaymentController.java` (Spring Boot 3, Java 17).
- **Frontend**: `paymentToast.js`, `paymentToast.test.js`, `BankTransferPage.jsx` (React 19, Vite 8, Vitest).

## Architecture & Changes

1. **Configuration (`velaro-backend/velaro-backend/src/main/resources/application.properties`)**:
   - Thêm:
     ```properties
     sepay.api.token=${SEPAY_API_TOKEN:}
     sepay.api.url=${SEPAY_API_URL:https://my.sepay.vn/userapi/transactions/list}
     sepay.account-number=${SEPAY_ACCOUNT_NUMBER:0967567061}
     sepay.api.sync-cooldown-ms=${SEPAY_API_SYNC_COOLDOWN_MS:4000}
     ```
2. **Backend Pull Sync (`SepayService.java` & `SepayServiceImpl.java`)**:
   - Thêm method `boolean syncOrderPaymentFromSepay(String orderCode);`.
   - Trong `SepayServiceImpl`:
     - Dùng `AtomicLong lastSyncAtMs = new AtomicLong(0)` để giữ khoảng cách tối thiểu `syncCooldownMs` (4000ms) giữa các lần gọi outbound API tới SePay (chống vượt rate-limit 3 req/s).
     - Nếu `sepayApiToken` null/blank ➔ return `false`.
     - Dựng URL gọi `GET`: nếu `sepayApiUrl` chưa có dấu `?`, nối `?account_number={accountNumber}&limit=20` (với v1) hoặc tương thích `per_page=20` nếu URL chứa `/v2/`. Dùng `RestTemplate` / `java.net.http.HttpClient` kèm header `Authorization: Bearer {sepayApiToken}`, `Accept: application/json`, timeout 5s.
     - Parse JSON bằng `ObjectMapper` (Jackson): đọc mảng `transactions` (v1) hoặc `data` (v2).
     - Chuẩn hóa `orderCode` thành chuỗi bỏ gạch ngang viết hoa (VD: `VLR261211DB6A`). Duyệt các giao dịch có `amount_in > 0` và nội dung `transaction_content` (bỏ dấu `-`, uppercase) chứa `normalizedCode`.
     - Khi khớp, tạo `SepayWebhookRequest` (`id`, `referenceCode`, `transactionContent`, `amountIn`) và gọi `processWebhook(req)` rồi return `true`.
     - Bọc `try/catch` log `System.err.println` để mọi lỗi mạng/timeout của SePay không làm fail endpoint `/sepay/status/{orderCode}`.
3. **Backend Status Endpoint (`PaymentController.java`)**:
   - Inject `OrderRepository` vào `PaymentController`.
   - Trong `GET /api/payments/sepay/status/{orderCode}`:
     - Trả `401` nếu `authentication == null`.
     - Tra `orderRepository.findByOrderCode(orderCode)`, trả `404` nếu không có.
     - Kiểm tra quyền sở hữu (`order.getAccount().getEmail().equalsIgnoreCase(authentication.getName())` hoặc role `ADMIN`/`MANAGER`/`STAFF`), trả `403` nếu không hợp lệ.
     - Nếu trạng thái đơn chưa phải `paid` và chưa phải `completed`: gọi `sepayService.syncOrderPaymentFromSepay(orderCode)`, nếu trả `true` thì đọc lại `order` mới nhất từ `orderRepository`.
     - Trả về `Map.of("status", ..., "amount", ..., "orderId", ..., "orderCode", ...)`.
4. **Frontend (`paymentToast.js` & `paymentToast.test.js`)**:
   - Sửa `shouldSuppressSsePaymentToast` hỗ trợ cả `/customer/checkout/bank_transfer` và `/customer/checkout/bank-transfer`.
   - Thêm unit test kiểm tra đúng đường dẫn `/customer/checkout/bank_transfer/VLR-261211-DB6A`.
5. **Frontend (`BankTransferPage.jsx`)**:
   - Lấy thêm `fetchUnreadCount` từ `useNotifications()`.
   - Khởi tạo `orderId` và `checkingNow`; khi mount gọi ngay `/payments/sepay/status/${orderCode}` để phục hồi `amount` (nếu F5) hoặc chuyển thành công ngay nếu đã `paid`.
   - Rút chu kỳ polling trên trang chờ chuyển khoản xuống `3000ms`.
   - Thêm nút **"Tôi đã chuyển khoản — Kiểm tra ngay"** (gọi manual check ngay lập tức) và nút **"Xem Chi tiết Đơn hàng"** trên màn hình thành công.

## Verification Plan
- `.\velaro-backend\velaro-backend\mvnw.cmd -f velaro-backend/velaro-backend/pom.xml test-compile`
- `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`
- Khởi động lại Spring Boot backend daemon trên cổng `8080`.
