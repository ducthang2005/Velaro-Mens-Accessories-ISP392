# Implementation Plan: Deduplicate Payment Success Toast Notifications

**Feature**: `028-dedup-payment-toast`
**Spec**: [spec.md](./spec.md)

## Design (Frontend-only)
1. **Helper `velaro-frontend/src/utils/paymentToast.js`**:
   - `getPaymentToastId(orderCode)` -> `payment-result-${orderCode}`.
   - `markRecentPaymentToast(orderCode)` -> lưu `{ orderCode, at: Date.now() }` vào `sessionStorage` (an toàn try/catch).
   - `shouldSuppressSsePaymentToast(notification, pathname)` -> trả `true` khi sự kiện thuộc `PAYMENT` / `PAYMENT_SUCCESS` / `PAYMENT_FAILED` và thỏa ít nhất một điều kiện:
     - Đang ở `/customer/payments/return` hoặc `/customer/checkout/bank-transfer`.
     - Toast `getPaymentToastId(referenceId)` đang active hoặc vừa được đánh dấu trong `sessionStorage` (< 15 giây).
2. **`PaymentReturnPage.jsx` & `BankTransferPage.jsx`**:
   - Gắn `toastId: getPaymentToastId(orderCode)` và gọi `markRecentPaymentToast(orderCode)` khi hiển thị toast kết quả thanh toán.
3. **`NotificationContext.jsx`**:
   - Gọi `shouldSuppressSsePaymentToast(incoming, window.location.pathname)` trước khi gọi `toast.info(...)` trong listener `es.addEventListener("notification", ...)`. Vẫn giữ nguyên `setUnreadCount` và `setNotifications`.
4. **Unit Test**:
   - `velaro-frontend/src/utils/__tests__/paymentToast.test.js` kiểm tra logic khử trùng lặp trên trang payment, TTL 15s và non-payment notifications.

## Verification
- `npm --prefix velaro-frontend run lint`
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`

