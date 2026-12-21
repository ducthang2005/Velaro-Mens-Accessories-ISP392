# Implementation Plan: Xóa Đoạn Chat Ticket Hỗ Trợ & Gia Hạn Voucher Hết Hạn

**Branch**: `046-customer-ticket-delete-and-voucher-extension` | **Date**: 2026-12-18  
**Spec**: [spec.md](file:///c:/Users/GIGABYTE/Documents/SEMESTER5/ISP392/My%20project/Velaro-Mens-Accessories-ISP392/specs/046-customer-ticket-delete-and-voucher-extension/spec.md)

---

## 1. Technical Context & Constitution Check

- **Backend**: Spring Boot 3.3.5, Java 17+, Spring Security (`@PreAuthorize`, `SecurityConfig`), Spring Data JPA, Flyway migrations (`V1`–`V8`, tương thích PostgreSQL 17 & H2 `MODE=PostgreSQL` khi chạy `ddl-auto=validate`).
- **Frontend**: React 19, Tailwind CSS, Axios (`services/api.js`), React Toastify (`toast`), Lucide Icons, `ConfirmModal.jsx` dùng chung.
- **Tuân thủ Hiến pháp Velaro**:
  - Controller chỉ nhận/trả DTO hoặc `Map`, không expose JPA Entity trực tiếp.
  - Mọi endpoint xác thực quyền sở hữu (`SupportTicket`) hoặc phân quyền `@PreAuthorize("hasAnyRole('MANAGER','ADMIN')")` (`Voucher`).
  - Migration đánh số kế tiếp `V8`, tương thích cả PostgreSQL thực tế và H2 in-memory trong bộ JUnit 5 test.

---

## 2. Database Design (`V8__support_ticket_customer_delete_and_extend_vouchers.sql`)

```sql
-- ============================================================================
-- V8: Support Ticket Customer Soft-Delete & Extend Expired Vouchers
-- Compatible with PostgreSQL 17 and H2 MODE=PostgreSQL (ddl-auto=validate)
-- ============================================================================

ALTER TABLE "SupportTicket"
    ADD COLUMN IF NOT EXISTS "customerDeletedAt" TIMESTAMP(6);

CREATE INDEX IF NOT EXISTS "ix_SupportTicket_account_customerDeletedAt"
    ON "SupportTicket" ("accountId", "customerDeletedAt");

UPDATE "Voucher"
SET "endDate" = TIMESTAMP '2027-12-31 23:59:59',
    "status" = 'active'
WHERE (
        LOWER(COALESCE("status", '')) = 'expired'
        OR ("endDate" IS NOT NULL AND "endDate" < CURRENT_TIMESTAMP AND LOWER(COALESCE("status", '')) <> 'inactive')
      )
  AND ("usageLimit" IS NULL OR "usedCount" < "usageLimit");
```

**Lý do thiết kế**:
1. Soft-delete bằng `customerDeletedAt` giữ nguyên bảng `"SupportTicketMessage"`, khóa ngoại từ thông báo/audit và giữ chính xác kết quả đếm spam 48h `countByAccountAccountIdAndCreatedAtAfter`.
2. Migration `UPDATE "Voucher"` loại trừ `status = 'inactive'` (tắt thủ công bởi Manager) và loại trừ các mã đã dùng hết lượt (`usedCount >= usageLimit`).

---

## 3. Backend Architecture & API Contracts

### 3.1 Support Ticket Soft-Delete
| Method & Endpoint | Auth | Service Method | Response |
|---|---|---|---|
| `GET /api/support/tickets/my` | Authenticated | `getMyTickets(email)` (lọc `customerDeletedAt IS NULL`) | `200 OK` `List<SupportTicketResponse>` |
| `GET /api/support/tickets/{id}/detail` | Authenticated | `getTicketDetail(email, id)` (chặn customer xem ticket đã xóa `404`) | `200 OK` `SupportTicketResponse` |
| `DELETE /api/support/tickets/{id}` | Authenticated (Owner) | `deleteTicketByCustomer(email, id)` (`403` nếu không phải chủ, `404` nếu không tồn tại/đã xóa; tự đóng nếu chưa `CLOSED`) | `200 OK` `{"message": "Đã xóa cuộc trò chuyện hỗ trợ"}` |
| `DELETE /api/support/tickets/my/closed` | Authenticated | `deleteClosedTicketsByCustomer(email)` (xóa mềm toàn bộ ticket `CLOSED`) | `200 OK` `{"deletedCount": int}` |

- **Entity**: Thêm `private LocalDateTime customerDeletedAt;` vào `SupportTicket.java`.
- **Repository**: Thêm `findByAccountAccountIdAndCustomerDeletedAtIsNullOrderByLastMessageAtDescCreatedAtDesc(int accountId)` và `findByAccountAccountIdAndStatusAndCustomerDeletedAtIsNull(int accountId, String status)` vào `SupportTicketRepository.java`.
- **Exception Handling**: Sử dụng `ResponseStatusException` (`HttpStatus.NOT_FOUND`, `HttpStatus.FORBIDDEN`) trong `SupportTicketService` và giữ `SupportTicketController` đồng bộ trả HTTP status chuẩn xác.

### 3.2 Voucher Extension
| Method & Endpoint | Auth | Request Body (`ExtendVoucherRequest`) | Response |
|---|---|---|---|
| `PUT /api/vouchers/{id:\d+}/extend` | `MANAGER`, `ADMIN` | `{ "extendDays": 90, "newEndDate": null }` (hoặc `newEndDate` ISO datetime) | `200 OK` `VoucherResponse` |
| `PUT /api/vouchers/extend-expired` | `MANAGER`, `ADMIN` | `{ "extendDays": 90, "newEndDate": null }` | `200 OK` `{"extendedCount": int}` |

- **Logic `VoucherServiceImpl`**:
  - Nếu `newEndDate != null`: kiểm tra phải ở sau `LocalDateTime.now()` (nếu không ném `400 Bad Request`).
  - Nếu `newEndDate == null`: dùng `extendDays` (phải `>= 1`, mặc định `90`), tính `targetEndDate = LocalDateTime.now().plusDays(days)` (hoặc nếu `endDate` hiện tại còn lớn hơn `now` thì cộng tiếp hoặc lấy max hợp lý — với voucher hết hạn lấy `now.plusDays(days).withHour(23).withMinute(59).withSecond(59)` để đồng nhất cuối ngày).
  - Nếu voucher có `startDate != null && startDate.isAfter(targetEndDate)` -> không hợp lệ (`400 Bad Request`).
  - Cập nhật `voucher.setEndDate(targetEndDate)`; nếu `status` đang là `Expired` (hoặc khác `inactive`), đặt `voucher.setStatus("active")`.
  - Với `extendAllExpiredVouchers`: lọc tất cả voucher đang hết hạn (`"expired".equalsIgnoreCase(status)` hoặc `endDate != null && endDate.isBefore(now)` nhưng `!"inactive".equalsIgnoreCase(status)`) và còn lượt (`usageLimit == null || usedCount < usageLimit`), cập nhật đồng loạt và trả về số lượng đã gia hạn.
- **Security**: `SecurityConfig.java` đã cho phép `PUT /api/vouchers/**` với `hasAnyRole("ADMIN", "MANAGER")`; đồng bộ annotation trên `VoucherController` thành `@PreAuthorize("hasAnyRole('MANAGER','ADMIN')")` cho các hàm quản trị để khớp `SecurityConfig`.

---

## 4. Frontend Architecture

### 4.1 `apiEndpoints.js` & `supportService.js` & `MySupportTickets.jsx`
- Thêm constants trong `velaro-frontend/src/constants/apiEndpoints.js`:
  - `SUPPORT_TICKET_DELETE: (id) => \`/support/tickets/${id}\``
  - `SUPPORT_TICKETS_DELETE_CLOSED: "/support/tickets/my/closed"`
- Thêm methods trong `velaro-frontend/src/services/supportService.js`:
  - `deleteMyTicket(id)` (`api.delete(API_ENDPOINTS.SUPPORT_TICKET_DELETE(id))`)
  - `deleteClosedTickets()` (`api.delete(API_ENDPOINTS.SUPPORT_TICKETS_DELETE_CLOSED)`)
- Cập nhật `velaro-frontend/src/pages/customer/MySupportTickets.jsx`:
  - Chuyển các lời gọi API danh sách/chi tiết/reply/close sang dùng `supportService` hoặc giữ chuẩn Bearer token nhất quán và bổ sung:
    - Nút thùng rác nhỏ (`Trash2`) trên từng thẻ ticket bên trái (`e.stopPropagation()`) để xóa nhanh từng đoạn chat.
    - Nút **"Xóa mục đã đóng (N)"** ngay đầu cột danh sách trái khi có ít nhất 1 ticket `CLOSED`.
    - Nút **"Xóa đoạn chat"** cạnh badge trạng thái ở header khung chi tiết bên phải.
    - Hộp thoại `ConfirmModal` xác nhận trước khi xóa 1 ticket (cảnh báo thêm nếu ticket đang `OPEN`/`IN_PROGRESS` sẽ tự đóng) hoặc xóa tất cả ticket đã đóng.
    - Khi ticket đang mở bị xóa: reset `selectedId(null)`, `detail(null)` và hiện thông báo `toast.success(...)`.

### 4.2 `voucherService.js`, `VoucherManagePage.jsx` & `MyVouchersPage.jsx`
- `velaro-frontend/src/services/voucherService.js`:
  - Thêm `extendVoucher(id, payload)` -> `api.put(\`/vouchers/${id}/extend\`, payload)`
  - Thêm `extendAllExpired(payload)` -> `api.put('/vouchers/extend-expired', payload)`
- `velaro-frontend/src/pages/manager/VoucherManagePage.jsx`:
  - Tính `expiredVouchers` (`status === 'Expired'` hoặc `endDate < now` và `status !== 'inactive'`).
  - Thêm nút **"Gia hạn mã hết hạn (N)"** ở header khi `expiredVouchers.length > 0`.
  - Thêm nút **"Gia hạn"** (icon lịch / đồng hồ) trên từng dòng voucher hết hạn (cả desktop table lẫn mobile card).
  - Thêm modal gọn chọn nhanh mức gia hạn (`+30 ngày`, `+90 ngày`, `+1 năm`) hoặc chọn ngày kết thúc tùy chỉnh (`datetime-local`).
- `velaro-frontend/src/pages/customer/MyVouchersPage.jsx`:
  - Sửa `voucherService.getAll()` -> `voucherService.getAllVouchers()`.
  - Sửa đọc điều kiện `const minOrder = v.minOrderValue ?? v.minOrderAmount;` và `const maxDiscount = v.maxDiscount ?? v.maxDiscountAmount;`.

---

## 5. Verification Strategy
1. **Backend**: `Set-Location "velaro-backend\velaro-backend"; .\mvnw.cmd -B test` — xác nhận Flyway `V1`–`V8` hợp lệ trên H2 `MODE=PostgreSQL` và toàn bộ JUnit 5 tests (gồm các test mới cho xóa ticket & gia hạn voucher) đều pass `0` lỗi.
2. **Frontend**:
   - `npm --prefix velaro-frontend run lint` (`0` errors)
   - `npm --prefix velaro-frontend test` (pass toàn bộ tests)
   - `npm --prefix velaro-frontend run build` (build thành công)
3. **Runtime / UI check**: Khởi động/xác nhận migration `V8` áp dụng lên PostgreSQL và kiểm tra giao diện thực tế (hoặc build verification) đảm bảo không lỗi.
