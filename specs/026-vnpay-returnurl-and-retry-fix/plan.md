# Implementation Plan: Fix VNPay Localhost Return URL, Retry TxnRef Collision & Timezone

**Feature**: `026-vnpay-returnurl-and-retry-fix`
**Spec**: [spec.md](./spec.md)

## Scope
- **Backend-only**: Chỉ sửa `VnPayService.java` và bổ sung `VnPayServiceTest.java`. Không cần sửa Frontend vì `PaymentReturnPage.jsx` và `PaymentController.java` đã có sẵn logic tách hậu tố `-\d{13}` từ `vnp_TxnRef`.

## Backend Design
1. **`velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/VnPayService.java`**:
   - Kiểm tra `vnp_HashSecret` không null/blank (ném `IllegalStateException("VNPAY_HASH_SECRET chưa được cấu hình")` nếu trống).
   - Chấp nhận `clientReturnUrl` khi không null/blank và bắt đầu bằng `http://` hoặc `https://` (gỡ điều kiện loại trừ `!clientReturnUrl.contains("localhost:3000")`).
   - Sinh `String txnRef = orderCode + "-" + System.currentTimeMillis();` gán vào `vnp_TxnRef`.
   - Chuẩn hóa thời gian `vnp_CreateDate` bằng `TimeZone.getTimeZone("Asia/Ho_Chi_Minh")` gán trực tiếp lên `SimpleDateFormat`.
   - Làm sạch `ipAddress` (nếu có dấu phẩy từ `X-FORWARDED-FOR` thì lấy IP đầu tiên; fallback `127.0.0.1` nếu là IPv6 loopback `0:0:0:0:0:0:0:1` hoặc `::1`).
2. **`velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/VnPayServiceTest.java`**:
   - Test giữ nguyên `http://localhost:3000/customer/payments/return` trong `vnp_ReturnUrl`.
   - Test `vnp_TxnRef` có định dạng `orderCode-<13 chữ số>` và `verifySignature` xác nhận đúng chữ ký URL vừa sinh.
   - Test ném `IllegalStateException` khi `vnp_HashSecret` rỗng.

## Verification
- Chạy `.\velaro-backend\velaro-backend\mvnw.cmd -f velaro-backend/velaro-backend/pom.xml -B test`.
- Khởi động lại Spring Boot backend daemon để áp dụng bản fix.
