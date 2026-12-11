# Feature Specification: Fix VNPay Localhost Return URL, Retry TxnRef Collision & Timezone

**Feature Branch**: `026-vnpay-returnurl-and-retry-fix`
**Created**: 2026-12-11
**Status**: Pending Review Gate

## Overview
Khi thanh toán VNPay từ môi trường local (`http://localhost:3000`), `VnPayService` đang gặp 3 lỗi nối tiếp:
1. Chặn `clientReturnUrl` chứa `localhost:3000` (`!clientReturnUrl.contains("localhost:3000")`) nên tự fallback về URL Vercel production (`https://velaro-mens-accessories.vercel.app/customer/payments/return`). Kết quả là sau khi nhập thẻ NCB thành công trên VNPay Sandbox, trình duyệt bị chuyển hướng sang trang production (và nhảy sang Dashboard Manager do session trên Vercel), không quay lại `localhost:3000/customer/payments/return` để gọi `/api/payments/vnpay/verify`, khiến đơn hàng local vẫn kẹt `pending`.
2. Gửi `vnp_TxnRef = orderCode` nguyên bản không kèm hậu tố timestamp; khi người dùng bấm **"Thử thanh toán lại"**, VNPay phát hiện `vnp_TxnRef` trùng giao dịch cũ và báo lỗi `Error.html?code=01` (*"Giao dịch đang được xử lý hoặc đã quá thời gian thanh toán"*), mặc dù cả `PaymentController.java` và `PaymentReturnPage.jsx` đã viết sẵn logic tách hậu tố `-\d{13}`.
3. Dùng `TimeZone.getTimeZone("Etc/GMT+7")` (UTC-7, ngược dấu) và chưa gán timezone cho `SimpleDateFormat`, đồng thời không báo lỗi rõ khi `vnp_HashSecret` rỗng.

## User Stories

### US1 — Honor Localhost & Production `clientReturnUrl` in VNPay Checkout/Retry
- **Là** Customer (đang test trên `localhost:3000`, `localhost:5173` hoặc chạy trên production), **tôi muốn** VNPay chuyển hướng quay về đúng `origin` mà tôi xuất phát, **để** trang kết quả thanh toán gọi `/api/payments/vnpay/verify` đúng Backend đang sử dụng và cập nhật đơn sang `paid`.
- **Acceptance Criteria**:
  1. `VnPayService.createPaymentUrl` chấp nhận mọi `clientReturnUrl` hợp lệ bắt đầu bằng `http://` hoặc `https://` (gồm cả `http://localhost:3000/customer/payments/return`).

### US2 — Unique `vnp_TxnRef` per Payment Attempt
- **Là** Customer bấm **"Thử thanh toán lại"**, **tôi muốn** mỗi lần thử tạo một mã giao dịch `vnp_TxnRef` riêng biệt, **để** VNPay không báo lỗi trùng giao dịch (`code=01`) mà vẫn đối chiếu đúng `orderCode` khi xác minh kết quả.
- **Acceptance Criteria**:
  1. `vnp_TxnRef` có định dạng `orderCode + "-" + System.currentTimeMillis()` (khớp regex tách hậu tố `-\d{13}` sẵn có tại `PaymentController.java` và `PaymentReturnPage.jsx`).

### US3 — Accurate Vietnam Timezone (`Asia/Ho_Chi_Minh`) & Secret Guard
- **Là** hệ thống thanh toán, **tôi muốn** `vnp_CreateDate` luôn dùng múi giờ `Asia/Ho_Chi_Minh` (UTC+7) và báo lỗi rõ nếu thiếu `VNPAY_HASH_SECRET`, **để** không sinh URL sai giờ hoặc chữ ký rỗng.
- **Acceptance Criteria**:
  1. `SimpleDateFormat` sử dụng `TimeZone.getTimeZone("Asia/Ho_Chi_Minh")`.
  2. Ném `IllegalStateException` rõ ràng nếu `vnp_HashSecret` bị null hoặc rỗng.

## Functional Requirements
- **FR-01**: Backend-only; giữ nguyên API contract của `PaymentController` và không cần sửa Frontend (`PaymentReturnPage.jsx` đã hỗ trợ tách hậu tố `-\d{13}`).

## Success Criteria
- **SC-01**: `mvnw.cmd -f velaro-backend/velaro-backend/pom.xml -B test` pass 100%, bao gồm unit test mới `VnPayServiceTest`.
