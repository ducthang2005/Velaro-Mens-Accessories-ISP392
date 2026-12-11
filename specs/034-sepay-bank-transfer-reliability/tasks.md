# Tasks: SePay Bank Transfer Real-Time & Polling Reliability

- [x] [T001] [US4] Thêm cấu hình `sepay.api.*` trong `velaro-backend/velaro-backend/src/main/resources/application.properties` và triển khai `syncOrderPaymentFromSepay(String orderCode)` (hỗ trợ SePay API v1 & v2 + cooldown chống rate-limit) trong `SepayService.java` & `SepayServiceImpl.java`
- [x] [T002] [US1/US4] Tối ưu `GET /api/payments/sepay/status/{orderCode}` trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/PaymentController.java`: dùng `orderRepository.findByOrderCode(orderCode)`, kiểm tra quyền chủ đơn, gọi `syncOrderPaymentFromSepay` khi đơn còn `pending`, trả `{ status, amount, orderId, orderCode }`
- [x] [T003] [US2] Sửa path `/customer/checkout/bank_transfer` trong `velaro-frontend/src/utils/paymentToast.js` và bổ sung test trong `velaro-frontend/src/utils/__tests__/paymentToast.test.js`
- [x] [T004] [US1/US3] Nâng cấp `velaro-frontend/src/pages/customer/BankTransferPage.jsx`: check trạng thái ngay khi mount, khôi phục `amount` khi F5, rút polling về 3s, thêm nút `"Tôi đã chuyển khoản — Kiểm tra ngay"`, gọi `fetchUnreadCount()`, bổ sung nút xem chi tiết đơn khi thành công
- [x] [T005] [VERIFY] Chạy `mvnw test-compile`, `npm run lint`, `vitest`, `vite build`, khởi động lại Backend daemon trên port 8080 và đánh dấu `[x]`
