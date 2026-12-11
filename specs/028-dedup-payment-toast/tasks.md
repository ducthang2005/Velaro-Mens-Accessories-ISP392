# Tasks: Deduplicate Payment Success Toast Notifications

- [x] [T001] [US1] Tạo `velaro-frontend/src/utils/paymentToast.js` quản lý `toastId` theo mã đơn và kiểm tra khử trùng lặp pop-up thanh toán
- [x] [T002] [US1] Cập nhật `PaymentReturnPage.jsx`, `BankTransferPage.jsx` và `NotificationContext.jsx` để không bật trùng pop-up xanh dương SSE khi đã có pop-up kết quả thanh toán (vẫn cập nhật chuông bình thường)
- [x] [T003] [VERIFY] Thêm unit test `paymentToast.test.js`, chạy `lint + test + build`, đánh dấu `[x]`
