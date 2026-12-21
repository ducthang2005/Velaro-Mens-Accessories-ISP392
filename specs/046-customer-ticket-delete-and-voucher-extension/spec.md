# Feature Specification: Xóa Đoạn Chat Ticket Hỗ Trợ (Customer) & Gia Hạn Voucher Hết Hạn

**Feature Branch**: `046-customer-ticket-delete-and-voucher-extension`  
**Created**: 2026-12-18  
**Status**: Draft — Chờ Review Gate  

---

## 1. Auto-Paraphrase (Chuẩn Hóa Yêu Cầu Kỹ Thuật)

- **Mục tiêu nghiệp vụ**:
  1. Cho phép khách hàng (Buyer / Customer) dọn dẹp danh sách **Yêu cầu hỗ trợ của tôi** bằng cách xóa từng đoạn chat ticket không còn cần thiết (hoặc xóa nhanh toàn bộ các ticket đã đóng), nhưng vẫn bảo toàn lịch sử đối soát cho Staff/Manager/Admin và không làm hỏng giới hạn chống spam tạo ticket trong 48 giờ.
  2. Tự động gia hạn các voucher đang ở trạng thái hết hạn (`Expired` hoặc `endDate < hiện tại`, không phải `inactive` thủ công và còn lượt sử dụng) qua Flyway migration để khách hàng có thể tiếp tục sưu tầm & sử dụng ngay, đồng thời trang bị cho Manager công cụ gia hạn nhanh từng voucher hoặc hàng loạt voucher hết hạn ngay trên giao diện **Quản lý voucher**, kèm sửa lỗi hiển thị điều kiện giảm giá trên trang **Kho Voucher** của khách hàng.
- **Người dùng đích**:
  - **Customer (Khách hàng)**: Quản lý danh sách đoạn chat ticket cá nhân gọn gàng hơn; xem đúng điều kiện và hạn sử dụng voucher trong **Kho Voucher**.
  - **Manager / Admin**: Gia hạn nhanh các mã giảm giá đã hết hạn trực tiếp trên trang quản lý thay vì phải chỉnh tay ngày giờ từng mã.
  - **Staff**: Vẫn xem được lịch sử ticket trong cổng nhân viên khi cần tra cứu/đối soát dù khách hàng đã ẩn khỏi danh sách cá nhân.
- **Phạm vi tác động**:
  - **Database (Flyway `V8`)**: Bổ sung cột `customerDeletedAt` (soft-delete phía khách hàng) + index cho bảng `"SupportTicket"`, và cập nhật gia hạn hạn sử dụng cho các voucher hết hạn đủ điều kiện trong `"Voucher"`.
  - **Backend (Spring Boot 3 / Java 17)**:
    - Cập nhật `SupportTicket`, `SupportTicketRepository`, `SupportTicketService`, `SupportTicketController`, `SupportTicketServiceTest`.
    - Bổ sung `ExtendVoucherRequest`, cập nhật `VoucherService`, `VoucherServiceImpl`, `VoucherController`.
  - **Frontend (React 19 / Tailwind CSS)**:
    - Cập nhật `apiEndpoints.js`, `supportService.js`, `MySupportTickets.jsx`.
    - Cập nhật `voucherService.js`, `VoucherManagePage.jsx`, `MyVouchersPage.jsx`.

---

## 2. User Scenarios & Testing

### User Story 1 — Customer xóa đoạn chat ticket không cần nữa (Priority: P1)
Khách hàng có nhiều ticket cũ (ví dụ các yêu cầu đã đóng hoặc tạo nhầm) trong trang `/customer/support` muốn xóa bớt để danh sách bên trái gọn gàng và dễ theo dõi các yêu cầu còn hiệu lực.

**Why this priority**: Người dùng yêu cầu trực tiếp để giải quyết danh sách ticket dài khó theo dõi trên màn hình hỗ trợ.

**Independent Test**: Có thể kiểm thử độc lập bằng cách đăng nhập tài khoản Customer, tạo/mở 2 ticket (1 ticket `OPEN`, 1 ticket `CLOSED`), bấm xóa từng ticket và bấm **"Xóa mục đã đóng"**, kiểm tra danh sách & chi tiết biến mất hoàn toàn ở phía khách hàng trong khi dữ liệu vẫn tồn tại ở Staff và bộ đếm rate-limit 48h không bị reset.

**Acceptance Scenarios**:
1. **Given** khách hàng đang xem danh sách ticket trên `/customer/support`, **When** bấm biểu tượng thùng rác ở một dòng ticket hoặc bấm **"Xóa đoạn chat"** ở header khung chi tiết và xác nhận trong `ConfirmModal`, **Then** hệ thống gọi `DELETE /api/support/tickets/{id}`, đánh dấu `customerDeletedAt`, tự động chuyển trạng thái thành `CLOSED` nếu ticket chưa đóng, ẩn ticket khỏi danh sách của khách hàng và đóng khung chi tiết nếu đang chọn ticket đó.
2. **Given** khách hàng có ít nhất 1 ticket ở trạng thái `CLOSED`, **When** bấm **"Xóa mục đã đóng (N)"** và xác nhận, **Then** hệ thống gọi `DELETE /api/support/tickets/my/closed`, ẩn toàn bộ ticket `CLOSED` của khách hàng đó và thông báo số lượng đã xóa.
3. **Given** khách hàng đã xóa mềm một ticket, **When** khách hàng gửi `GET /api/support/tickets/{id}/detail` hoặc cố xóa ticket không thuộc quyền sở hữu, **Then** hệ thống trả về `404 Not Found` (với ticket đã tự xóa) hoặc `403 Forbidden` (với ticket của người khác), đồng thời Staff/Manager vẫn xem được ticket đó trong `GET /api/support/tickets`.

---

### User Story 2 — Gia hạn ngay các voucher đã hết hạn & hỗ trợ gia hạn nhanh cho Manager (Priority: P1)
Toàn bộ các voucher bị chuyển `Expired` (hoặc quá `endDate` dù chưa bị `inactive` thủ công) được tự động gia hạn để hoạt động trở lại trên hệ thống, đồng thời Manager có nút gia hạn nhanh trên từng dòng voucher hết hạn hoặc gia hạn hàng loạt trên trang **Quản lý voucher**.

**Why this priority**: Người dùng yêu cầu gia hạn lại các voucher đã hết hạn để sử dụng tiếp trên cửa hàng và tránh lỗi hết hạn lặp lại.

**Independent Test**: Có thể kiểm thử độc lập bằng migration `V8` trên DB test/local và gọi `PUT /api/vouchers/{id}/extend` hoặc `PUT /api/vouchers/extend-expired` dưới quyền `MANAGER`, kiểm tra `status` trở thành `active` và `endDate` được cập nhật về tương lai.

**Acceptance Scenarios**:
1. **Given** cơ sở dữ liệu có các voucher `status = 'Expired'` hoặc `endDate < CURRENT_TIMESTAMP` (không phải `inactive` thủ công và còn lượt dùng), **When** ứng dụng khởi động chạy Flyway migration `V8`, **Then** các voucher đó được gia hạn `endDate` đến `2027-12-31 23:59:59` và cập nhật `status = 'active'`.
2. **Given** Manager đang ở trang **Quản lý voucher**, **When** bấm nút **"Gia hạn"** ở một voucher hết hạn hoặc **"Gia hạn mã hết hạn (N)"** ở header rồi chọn mốc gia hạn (`+30 ngày`, `+90 ngày`, `+1 năm` hoặc chọn ngày giờ tùy chỉnh), **Then** hệ thống cập nhật `endDate` mới, đổi trạng thái sang `active` và hiển thị ngay trên bảng/thẻ mobile.

---

### User Story 3 — Đồng bộ hiển thị dữ liệu Kho Voucher khách hàng (Priority: P2)
Trang **Kho Voucher** (`/customer/vouchers`) hiển thị chính xác giá trị đơn tối thiểu, mức giảm tối đa và fallback danh sách voucher khi chưa có kết quả từ `/vouchers/available`.

**Why this priority**: Sửa lỗi mapping tên trường (`minOrderValue` vs `minOrderAmount`, `maxDiscount` vs `maxDiscountAmount`) và tên hàm fallback (`getAllVouchers`) để tránh mất thông tin hoặc lỗi runtime khi người dùng vào Kho Voucher.

**Independent Test**: Mở `/customer/vouchers`, kiểm tra các voucher hiển thị đúng thông tin đơn tối thiểu và mức giảm tối đa khớp với cấu hình Manager đã tạo, không phát sinh lỗi console.

**Acceptance Scenarios**:
1. **Given** một voucher có `minOrderValue = 2000000` và `maxDiscount = 200000`, **When** khách hàng xem trên `/customer/vouchers`, **Then** thẻ voucher hiển thị đúng *"tối đa 200.000 ₫"* và *"Đơn tối thiểu 2.000.000 ₫"* thay vì *"Mọi giá trị đơn hàng"*.
2. **Given** API `/vouchers/available` rỗng hoặc lỗi xác thực tạm thời, **When** `MyVouchersPage` chạy nhánh fallback, **Then** gọi đúng `voucherService.getAllVouchers()` thay vì hàm không tồn tại `voucherService.getAll()`.

---

## 3. Functional Requirements & Success Criteria

### Functional Requirements
- **FR-001**: Bảng `"SupportTicket"` phải có cột `"customerDeletedAt"` (`TIMESTAMP(6)`, nullable) và index `"ix_SupportTicket_account_customerDeletedAt"`.
- **FR-002**: API `GET /api/support/tickets/my` chỉ trả về các ticket của tài khoản hiện tại có `customerDeletedAt IS NULL`.
- **FR-003**: API `GET /api/support/tickets/{id}/detail` phải trả về `404` nếu người gọi không phải Staff/Manager/Admin và `customerDeletedAt != null`.
- **FR-004**: API `DELETE /api/support/tickets/{id}` xác thực đúng chủ sở hữu ticket (trả `403` nếu sai chủ, `404` nếu không tồn tại hoặc đã xóa), tự đóng ticket nếu chưa `CLOSED`, ghi `customerDeletedAt = now()`.
- **FR-005**: API `DELETE /api/support/tickets/my/closed` xóa mềm hàng loạt toàn bộ ticket `CLOSED` (`customerDeletedAt IS NULL`) thuộc tài khoản hiện tại và trả về `{ "deletedCount": <số lượng> }`.
- **FR-006**: Thao tác xóa mềm phía khách hàng không làm mất dữ liệu trong `GET /api/support/tickets` của Staff/Manager và không làm giảm số lượng trong bộ đếm giới hạn 48 giờ (`countByAccountAccountIdAndCreatedAtAfter`).
- **FR-007**: Giao diện `MySupportTickets.jsx` cung cấp nút xóa ở từng dòng danh sách, nút **"Xóa đoạn chat"** ở header khung chi tiết, nút **"Xóa mục đã đóng (N)"** khi có ticket đã đóng, và xác nhận qua `ConfirmModal` thay cho `window.confirm()`.
- **FR-008**: Flyway migration `V8__support_ticket_customer_delete_and_extend_vouchers.sql` tự động gia hạn các voucher hết hạn (`Expired` hoặc `endDate < CURRENT_TIMESTAMP`, trừ `inactive`, và còn lượt sử dụng) đến `2027-12-31 23:59:59` với `status = 'active'`.
- **FR-009**: Backend bổ sung endpoint `PUT /api/vouchers/{id}/extend` và `PUT /api/vouchers/extend-expired` (quyền `MANAGER` / `ADMIN`) cho phép gia hạn theo số ngày (`extendDays`, mặc định `90`) hoặc mốc `newEndDate` cụ thể ở tương lai.
- **FR-010**: Trang `VoucherManagePage.jsx` hỗ trợ gia hạn nhanh từng mã hết hạn và gia hạn hàng loạt mã hết hạn trên cả giao diện bảng desktop lẫn thẻ mobile.
- **FR-011**: Trang `MyVouchersPage.jsx` sửa fallback `voucherService.getAllVouchers()` và map đúng `minOrderValue`/`minOrderAmount`, `maxDiscount`/`maxDiscountAmount`.

### Measurable Success Criteria
- **SC-001**: 100% test suite Backend (`.\mvnw.cmd -B test`, bao gồm `FlywayMigrationTest` từ `V1`–`V8` và các test mới trong `SupportTicketServiceTest`) chạy pass với `0` failures, `0` errors.
- **SC-002**: 100% test suite Frontend (`npm --prefix velaro-frontend test`), `npm --prefix velaro-frontend run lint` (`0` errors) và `npm --prefix velaro-frontend run build` hoàn tất với exit code `0`.
- **SC-003**: Sau khi xóa một ticket ở màn hình Customer, ticket biến mất ngay khỏi danh sách `tickets` và dừng polling chi tiết nếu đang mở ticket đó.
- **SC-004**: Staff vẫn xem được ticket đã xóa mềm ở cổng Staff (`getAllTickets`), và giới hạn chống spam 3 ticket/48h vẫn đếm đủ ticket đó.
- **SC-005**: Tất cả voucher hết hạn đủ điều kiện trong DB được chuyển về `active` với `endDate = 2027-12-31 23:59:59` sau khi chạy Flyway `V8`, và Manager có thể gia hạn nhanh chỉ với 2 click trên UI.
- **SC-006**: Thẻ voucher trên `/customer/vouchers` hiển thị chính xác mức giảm tối đa và giá trị đơn tối thiểu của toàn bộ các voucher hiện có.
