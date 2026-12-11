# Tasks: Fix VNPay Localhost Return URL, Retry TxnRef Collision & Timezone

- [x] [T001] [US1/US2/US3] Sửa `VnPayService.java`: cho phép `clientReturnUrl` localhost:3000, sinh `vnp_TxnRef` duy nhất dạng `orderCode-<13-digit-timestamp>`, chuẩn hóa múi giờ `Asia/Ho_Chi_Minh`, và báo lỗi rõ nếu thiếu `vnp_HashSecret`
- [x] [T002] [US1/US2/US3] Viết unit test `VnPayServiceTest.java` kiểm chứng `returnUrl` localhost, unique `txnRef`, `verifySignature` và secret guard
- [x] [T003] [VERIFY] Chạy `mvnw.cmd test` (Backend), khởi động lại Backend daemon, và đánh dấu `[x]`
