# Tasks: Xóa Đoạn Chat Ticket Hỗ Trợ (Customer) & Gia Hạn Voucher Hết Hạn

**Input**: Design documents from `specs/046-customer-ticket-delete-and-voucher-extension/`  
**Prerequisites**: [spec.md](file:///c:/Users/GIGABYTE/Documents/SEMESTER5/ISP392/My%20project/Velaro-Mens-Accessories-ISP392/specs/046-customer-ticket-delete-and-voucher-extension/spec.md), [plan.md](file:///c:/Users/GIGABYTE/Documents/SEMESTER5/ISP392/My%20project/Velaro-Mens-Accessories-ISP392/specs/046-customer-ticket-delete-and-voucher-extension/plan.md)

---

## Phase 1: Database Migration (Foundational)

- [x] [T001] Tạo file Flyway migration `velaro-backend/velaro-backend/src/main/resources/db/migration/V8__support_ticket_customer_delete_and_extend_vouchers.sql`: thêm cột `"customerDeletedAt"` + index trên `"SupportTicket"`, và gia hạn toàn bộ `"Voucher"` hết hạn (trừ `inactive` và hết lượt) đến `2027-12-31 23:59:59` với `status = 'active'`.

---

## Phase 2: User Story 1 — Customer Xóa Đoạn Chat Ticket (P1)

### Backend
- [x] [T002] [US1] Thêm field `customerDeletedAt` (`LocalDateTime`) vào entity `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/entity/SupportTicket.java`.
- [x] [T003] [US1] Thêm các query method lọc `customerDeletedAt IS NULL` vào `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/repository/SupportTicketRepository.java`.
- [x] [T004] [US1] Cập nhật `getMyTickets`, `getTicketDetail`, và bổ sung `deleteTicketByCustomer`, `deleteClosedTicketsByCustomer` trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/SupportTicketService.java`.
- [x] [T005] [US1] Thêm endpoints `DELETE /api/support/tickets/{id}` và `DELETE /api/support/tickets/my/closed` trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/SupportTicketController.java`.
- [x] [T006] [US1] Bổ sung các JUnit 5 test cases cho luồng customer xóa mềm 1 ticket, xóa hàng loạt ticket `CLOSED`, bảo toàn view Staff và giữ nguyên rate-limit 48h trong `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/SupportTicketServiceTest.java`.

### Frontend
- [x] [T007] [US1] Thêm `SUPPORT_TICKET_DELETE` và `SUPPORT_TICKETS_DELETE_CLOSED` vào `velaro-frontend/src/constants/apiEndpoints.js`.
- [x] [T008] [US1] Thêm `deleteMyTicket` và `deleteClosedTickets` vào `velaro-frontend/src/services/supportService.js`.
- [x] [T009] [US1] Cập nhật `velaro-frontend/src/pages/customer/MySupportTickets.jsx`: thêm nút xóa trên từng item danh sách, nút **"Xóa đoạn chat"** ở header chi tiết, nút **"Xóa mục đã đóng (N)"**, hộp thoại `ConfirmModal` và thông báo `toast`.

---

## Phase 3: User Story 2 — Gia Hạn Voucher Hết Hạn & Nút Gia Hạn Nhanh Cho Manager (P1)

### Backend
- [x] [T010] [US2] Tạo DTO `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/dto/request/ExtendVoucherRequest.java` (`newEndDate`, `extendDays`).
- [x] [T011] [US2] Khai báo và triển khai `extendVoucher` & `extendAllExpiredVouchers` trong `VoucherService.java` và `VoucherServiceImpl.java`.
- [x] [T012] [US2] Thêm `PUT /api/vouchers/{id:\d+}/extend` và `PUT /api/vouchers/extend-expired` trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/VoucherController.java` (`@PreAuthorize("hasAnyRole('MANAGER','ADMIN')")`).
- [x] [T013] [US2] Bổ sung unit/integration test cho `VoucherServiceImpl` (`VoucherServiceExtendTest.java`) kiểm tra gia hạn 1 voucher, gia hạn hàng loạt voucher hết hạn và bỏ qua voucher `inactive`/hết lượt.

### Frontend
- [x] [T014] [US2] Thêm `extendVoucher` và `extendAllExpired` vào `velaro-frontend/src/services/voucherService.js`.
- [x] [T015] [US2] Cập nhật `velaro-frontend/src/pages/manager/VoucherManagePage.jsx`: thêm nút **"Gia hạn"** cho voucher hết hạn (desktop + mobile), nút **"Gia hạn mã hết hạn (N)"** ở header và modal chọn nhanh `+30 ngày` / `+90 ngày` / `+1 năm` hoặc chọn ngày tùy chỉnh.

---

## Phase 4: User Story 3 — Polish Trang Kho Voucher Khách Hàng (P2)

- [x] [T016] [US3] Sửa `velaro-frontend/src/pages/customer/MyVouchersPage.jsx`: sửa fallback `voucherService.getAllVouchers()` và map đúng `minOrderValue ?? minOrderAmount`, `maxDiscount ?? maxDiscountAmount`.

---

## Phase 5: Verification & Build Check

- [x] [T017] Chạy full Backend test suite `.\mvnw.cmd -B test` tại `velaro-backend\velaro-backend` xác nhận Flyway `V1`–`V8` và toàn bộ tests pass `0` lỗi.
- [x] [T018] Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` xác nhận `0` errors và build thành công.
