# Feature Specification: Deduplicate Payment Success Toast Notifications

**Feature Branch**: `028-dedup-payment-toast`
**Created**: 2026-12-11
**Status**: In Progress (Pre-approved)

## Overview
Khi thanh toán thành công qua VNPay hoặc SePay, người dùng hiện thấy **2 pop-up thông báo chồng lên nhau** ở góc dưới bên phải:
1. Pop-up xanh lá (`toast.success`) do trang kết quả thanh toán (`PaymentReturnPage.jsx` / `BankTransferPage.jsx`) hiển thị.
2. Pop-up xanh dương (`toast.info`) do `NotificationContext.jsx` bật khi nhận sự kiện SSE `PAYMENT_SUCCESS` từ Backend sau khi xác minh đơn hàng.

Cần khử trùng lặp để **chỉ hiển thị duy nhất 1 pop-up xanh lá** ở màn hình kết quả thanh toán, trong khi vẫn cập nhật đầy đủ chuông thông báo và số lượng chưa đọc (`unreadCount`), đồng thời giữ nguyên pop-up SSE nếu khách đang ở trang khác lúc webhook xác nhận về muộn.

## User Stories

### US1 — Single Payment Confirmation Toast on Return / Bank Transfer Pages
- **Là** Customer vừa hoàn tất thanh toán VNPay hoặc SePay, **tôi muốn** chỉ thấy một pop-up thành công màu xanh lá kèm màn hình xác nhận và chuông thông báo mới, **để** không bị rối mắt bởi 2 pop-up liên tiếp khác màu.
- **Acceptance Criteria**:
  1. Ở `PaymentReturnPage.jsx` và `BankTransferPage.jsx`, pop-up kết quả thanh toán dùng chung `toastId` theo mã đơn (`payment-result-${orderCode}`) và đánh dấu thời điểm vừa hiển thị trong `sessionStorage` (TTL 15 giây).
  2. Trong `NotificationContext.jsx`, khi nhận sự kiện SSE thuộc nhóm thanh toán (`PAYMENT` / `PAYMENT_SUCCESS` / `PAYMENT_FAILED`), hệ thống vẫn cộng `unreadCount` và thêm thông báo vào danh sách chuông, nhưng bỏ qua `toast.info` nếu người dùng đang ở trang `/customer/payments/return`, `/customer/checkout/bank-transfer`, hoặc đơn hàng đó vừa có pop-up kết quả thanh toán trong 15 giây gần đây.
  3. Nếu khách đã chuyển sang trang khác ngoài luồng thanh toán và không có pop-up trước đó (VD: webhook SePay về muộn), pop-up SSE vẫn hiển thị bình thường.

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test` (bao gồm unit test cho `paymentToast.js`), và `npm --prefix velaro-frontend run build` pass (exit code 0).
