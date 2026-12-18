# Implementation Plan: Nâng Cấp Quản Trị Hệ Thống Admin E-Commerce Toàn Diện

**Branch**: `045-admin-platform-governance` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)  
**Scope**: Full-stack (`velaro-backend/` + `velaro-frontend/`)

---

## 1. Technical Context & Constitution Compliance

- **Backend**: Java 17, Spring Boot 3.3.5, Spring Data JPA (`ddl-auto=validate`, `PhysicalNamingStrategyStandardImpl`, `globally_quoted_identifiers=true`), Flyway (`db/migration`), Spring Security JWT.
  - Kiến trúc 3 lớp: `Controller` → `Service` → `Repository`.
  - Mọi endpoint mới chỉ trả về DTO (`dto/response/`), bao gồm nâng cấp `SecurityLogController` sang `SecurityLogResponse`.
- **Frontend**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios (`src/services/api.js`), Lucide React, React Toastify, Vitest.
  - Toàn bộ URI tập trung tại `src/constants/apiEndpoints.js`.
  - Toàn bộ route đăng ký tại `src/constants/routes.js` & `src/routes/AppRoutes.jsx`.
  - Loại bỏ dead code `ADMIN_BACKUPS*`, không có bất kỳ tham chiếu MoMo nào.

---

## 2. Database Migration (`V7__system_settings.sql`)

File: `velaro-backend/velaro-backend/src/main/resources/db/migration/V7__system_settings.sql`
```sql
CREATE TABLE IF NOT EXISTS "SystemSetting" (
    "settingKey"   VARCHAR(100) PRIMARY KEY,
    "settingValue" TEXT         NOT NULL,
    "updatedBy"    VARCHAR(255),
    "updatedAt"    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```
- Tương thích PostgreSQL 16 và H2 `MODE=PostgreSQL` (`ddl-auto=validate`).
- Giá trị mặc định (`payment.cod.enabled=true`, `payment.vnpay.enabled=true`, `payment.sepay.enabled=true`, `store.maintenance.enabled=false`, `store.maintenance.message=...`, `ai.chatbox.enabled=true`) được quản lý tập trung tại `SystemSettingService` (tự merge với DB để không phụ thuộc seed SQL).

---

## 3. Exact File Change Plan

### Backend (`velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/`)

#### Phase 1: Entity, Repository Additions & DTOs
1. **`entity/SystemSetting.java`** *(new)*:
   - `@Table(name = "SystemSetting")`, fields: `settingKey` (`@Id`, `VARCHAR(100)`), `settingValue` (`TEXT`), `updatedBy` (`VARCHAR(255)`), `updatedAt` (`LocalDateTime`).
2. **`repository/SystemSettingRepository.java`** *(new)*:
   - `JpaRepository<SystemSetting, String>`.
3. **`repository/AccountRepository.java`** *(modify)*:
   - Bổ sung `List<Account> findByRoleIgnoreCaseOrderByCreatedAtDesc(String role)` (cho danh sách khách hàng) và `long countByRoleIgnoreCase(String role)`, `long countByStatusIgnoreCase(String status)`.
4. **`repository/SecurityLogRepository.java`** *(modify)*:
   - Bổ sung `long countByActionAndTimestampAfter(String action, LocalDateTime after)`, `List<SecurityLog> findTop5ByOrderByTimestampDesc()`, và query đếm IP đăng nhập thất bại nhiều trong 24h (`LOGIN_FAILED`).
5. **`notification/repository/NotificationDeliveryRepository.java`** *(modify)*:
   - Bổ sung `long countByStatus(String status)` và `List<NotificationDelivery> findTop100ByOrderByCreatedAtDesc()` / `List<NotificationDelivery> findTop100ByStatusOrderByCreatedAtDesc(String status)`.
6. **DTOs mới trong `dto/response/` & `dto/request/`**:
   - `dto/response/SecurityLogResponse.java`
   - `dto/response/ResetPasswordResponse.java` (`accountId`, `email`, `temporaryPassword`)
   - `dto/response/AdminSystemOverviewResponse.java` (service health checks, JVM runtime stats, account counts by role/status, 24h failed login metrics + suspicious IPs, email queue summary, recent admin/security logs)
   - `dto/response/EmailDeliveryResponse.java`
   - `dto/response/SystemSettingResponse.java` & `dto/response/PublicSettingsResponse.java`
   - `dto/request/UpdateSystemSettingsRequest.java`

#### Phase 2: Backend Services, Controllers & SecurityConfig
7. **`service/SecurityLogService.java`** *(modify)*:
   - Bổ sung `logAction(String email, String action, String details, String ipAddress)` và overload tự động đọc actor email từ `SecurityContextHolder` nếu không truyền.
   - Bổ sung helper `extractClientIp(HttpServletRequest request)` (`X-Forwarded-For` → `X-Real-IP` → `request.getRemoteAddr()`) và `resolveActorEmail()` (fallback `"SYSTEM"` nếu chưa xác thực).
   - Bổ sung `getAllLogResponses()` trả về `List<SecurityLogResponse>`.
8. **`controller/SecurityLogController.java`** *(modify)*:
   - Đổi `getSecurityLogs()` trả về `ResponseEntity<List<SecurityLogResponse>>`.
9. **`service/AdminService.java`** *(modify)*:
   - Truyền actor email + client IP vào mọi `securityLogService.logAction(...)`.
   - `createInternalAccount`: validate `role` chỉ thuộc `staff`/`manager`, kiểm tra email trùng.
   - `updateInternalAccount`: validate `role` (`staff`/`manager`), kiểm tra trùng email ở tài khoản khác (`!account.getAccountId().equals(...)`).
   - `toggleAccountStatus` & `deleteInternalAccount`: chặn tự thao tác trên tài khoản đang đăng nhập hoặc tài khoản `admin`; bắt `DataIntegrityViolationException` ở xóa cứng để báo lỗi dễ hiểu gợi ý Tạm khóa.
   - Bổ sung `getCustomerAccounts()` (role `customer`).
   - Bổ sung `resetAccountPassword(Integer id, String actorEmail, String clientIp)` dùng `SecureRandom` sinh mật khẩu tạm 12 ký tự (chữ hoa, chữ thường, số, ký tự đặc biệt), lưu `passwordEncoder.encode(...)`, ghi log `RESET_PASSWORD`.
10. **`controller/AdminController.java`** *(modify)*:
    - Nhận `HttpServletRequest` để lấy IP thực ở các endpoint mutating.
    - Thêm `GET /api/admin/accounts/customers` và `POST /api/admin/accounts/{id}/reset-password`.
11. **`service/AdminSystemService.java`** & **`controller/AdminSystemController.java`** *(new)*:
    - `@RequestMapping("/api/admin/system")`, `@PreAuthorize("hasRole('ADMIN')")`:
      - `GET /overview`: kiểm tra kết nối PostgreSQL (`SELECT 1` + đo latency ms), cấu hình Brevo/R2/GHN/VNPAY/SePay/Gemini, JVM `Runtime` memory & `ManagementFactory.getRuntimeMXBean().getUptime()`, thống kê `Account` + `SecurityLog` + `NotificationDelivery`.
      - `GET /email-deliveries?status=...`: trả về `List<EmailDeliveryResponse>`.
      - `POST /email-deliveries/{id}/retry`: chỉ retry khi `FAILED` hoặc `DEAD`, reset `status="PENDING"`, `isRetryable=true`, `nextRetryAt=now`, `lockedAt=null`, `retryCount=0` (nếu `DEAD`), ghi Audit Log `RETRY_EMAIL_DELIVERY`.
12. **`service/SystemSettingService.java`** & **`controller/SystemSettingController.java`** *(new)*:
    - `GET /api/public/settings`: trả về `PublicSettingsResponse`.
    - `GET /api/admin/settings` & `PUT /api/admin/settings` (`@PreAuthorize("hasRole('ADMIN')")`): validate ít nhất 1 trong 3 cổng (`codEnabled`, `vnpayEnabled`, `sepayEnabled`) phải `true`, lưu DB, ghi Audit Log `UPDATE_SETTINGS`.
13. **`config/SecurityConfig.java`** *(modify)*:
    - Thêm `HttpMethod.GET, "/api/public/settings"` vào `.permitAll()`.

---

### Frontend (`velaro-frontend/src/`)

#### Phase 3: Constants, Services, Routing & Shell
14. **`constants/routes.js`** *(modify)*:
    - Đổi `ADMIN_DASHBOARD: "/admin/dashboard"`, thêm `ADMIN_SYSTEM_JOBS: "/admin/system-jobs"`, `ADMIN_SETTINGS: "/admin/settings"`.
15. **`constants/apiEndpoints.js`** *(modify)*:
    - Xóa `ADMIN_BACKUPS`, `ADMIN_RESTORE_BACKUP`, `ADMIN_DELETE_BACKUP`.
    - Thêm `ADMIN_CUSTOMERS`, `ADMIN_ACCOUNT_RESET_PASSWORD`, `ADMIN_SYSTEM_OVERVIEW`, `ADMIN_EMAIL_DELIVERIES`, `ADMIN_EMAIL_RETRY`, `ADMIN_SETTINGS`, `PUBLIC_SETTINGS`.
16. **`services/adminService.js`** *(modify)*:
    - Xóa 4 hàm backup thừa; bổ sung `getCustomerAccounts`, `resetAccountPassword`, `getSystemOverview`, `getEmailDeliveries`, `retryEmailDelivery`, `getSystemSettings`, `updateSystemSettings`, `getPublicSettings`.
17. **`constants/adminNavigation.js`** *(modify)*:
    - Nhóm 1 (`Giám sát hệ thống`): `Tổng quan hệ thống` (`/admin/dashboard`), `Hàng đợi Email` (`/admin/system-jobs`).
    - Nhóm 2 (`Quản trị & Cấu hình`): `Quản lý Tài khoản` (`/admin/accounts`), `Nhật ký bảo mật` (`/admin/security-logs`), `Cấu hình nền tảng` (`/admin/settings`).
    - Bottom Nav Mobile (`ADMIN_BOTTOM_NAV_ITEMS`, 4 mục chính): `Tổng quan`, `Tài khoản`, `Nhật ký`, `Cấu hình` (mục `Hàng đợi Email` nằm trong Sidebar Drawer).
18. **`routes/AppRoutes.jsx`**, **`components/admin/AdminSidebar.jsx`**, **`components/admin/AdminBottomNav.jsx`**, **`layouts/AdminLayout.jsx`** *(modify)*:
    - Đổi redirect `/admin` và `/admin/dashboard` sang trang `AdminDashboard` thực thụ (`<Route path="dashboard" element={<AdminDashboard />} />`).
    - Đăng ký thêm route `system-jobs` và `settings`.
    - Cập nhật `AdminSidebar` hiển thị nhóm điều hướng gọn gàng + giữ nguyên brand `VELARO` **`Quản trị`** / `Men's Accessories`.
19. **`utils/adminDashboardHelpers.js`** *(modify)*:
    - Bổ sung action meta (`UPDATE_ACCOUNT`, `DELETE_ACCOUNT`, `RESET_PASSWORD`, `UPDATE_SETTINGS`, `RETRY_EMAIL_DELIVERY`), lọc `startDate`/`endDate` cho `filterSecurityLogs`, helper `buildSecurityLogsCsv(logs)` (UTF-8 BOM), và helper cho Email Delivery status badges & filtering.

#### Phase 4–6: Pages & Storefront Integration
20. **`pages/admin/AdminDashboard.jsx`** *(new)*:
    - Trang Tổng quan Hệ thống: Banner trạng thái tổng thể + nút Làm mới, 4 KPI cards toàn sàn (`Tổng tài khoản`, `Đăng nhập lỗi 24h`, `Email chờ/lỗi`, `JVM Uptime & RAM`), lưới **Sức khỏe dịch vụ** (PostgreSQL + latency, Brevo Email, R2 Storage, VNPAY, SePay, GHN, Gemini AI), khối **Top IP nghi vấn / Đăng nhập lỗi**, và **Hoạt động quản trị gần đây**.
21. **`pages/admin/InternalAccounts.jsx`** & **`components/admin/InternalAccountsTable.jsx`** & **`components/admin/ResetPasswordModal.jsx`** *(modify + new)*:
    - 2 tab: `Nhân sự nội bộ` & `Khách hàng`.
    - Thêm nút **Đặt lại mật khẩu** (`KeyRound`) mở `ResetPasswordModal` hiển thị mật khẩu tạm + nút **Sao chép** 1 chạm.
    - Ẩn nút `Tạo tài khoản` & `Xóa` ở tab Khách hàng (chỉ cho Tìm kiếm, Lọc trạng thái, Khóa/Mở khóa, Đặt lại mật khẩu).
22. **`pages/admin/SecurityLogs.jsx`** & **`components/admin/SecurityLogsTable.jsx`** *(modify)*:
    - Thêm lọc **Từ ngày – Đến ngày**, đầy đủ action options mới, và nút **Xuất CSV**.
23. **`pages/admin/EmailQueueMonitor.jsx`** *(new)*:
    - 4 KPI cards, tìm kiếm + lọc trạng thái (`ALL`, `PENDING`, `PROCESSING`, `SENT`, `FAILED`, `DEAD`), Desktop Table + Mobile Card View, nút `Thử gửi lại` 1 chạm.
24. **`pages/admin/SystemSettings.jsx`** *(new)*:
    - Giao diện cấu hình rõ ràng gồm 3 nhóm card: **Cổng thanh toán** (`COD`, `VNPAY`, `SePay` — chặn tắt hết 3), **Trạng thái cửa hàng & Bảo trì** (toggle + nhập thông báo bảo trì), **Trợ lý AI** (toggle `AiChatBox`), nút Lưu cấu hình có spinner + refresh `SystemSettingsContext`.
25. **`context/SystemSettingsContext.jsx`** *(new)* + **`main.jsx`**, **`layouts/MainLayout.jsx`**, **`pages/customer/CheckoutPage.jsx`**, **`pages/public/HomePage.jsx`** *(modify)*:
    - `SystemSettingsContext` tải `GET /api/public/settings` fail-open.
    - `MainLayout` hiển thị màn hình Bảo trì chuyên nghiệp khi `maintenanceEnabled = true` (cho phép staff/manager/admin login qua nút riêng).
    - `CheckoutPage` lọc hiển thị cổng thanh toán theo `codEnabled`/`vnpayEnabled`/`sepayEnabled` và tự đồng bộ `paymentMethod` mặc định sang cổng khả dụng.
    - `HomePage` chỉ render `<AiChatBox />` khi `aiChatboxEnabled` là `true`.

#### Phase 7: Automated Tests & Build Verification
26. **`utils/__tests__/adminDashboardHelpers.test.js`** *(modify)*:
    - Thêm test cho lọc khoảng ngày Security Logs, action mới, CSV export, và Email Queue metrics/filtering.

---

## 4. Verification Plan

1. **Backend Compilation**: `powershell -Command "Set-Location 'velaro-backend\velaro-backend'; .\mvnw.cmd test-compile"` → `BUILD SUCCESS`.
2. **Frontend Tests**: `npm --prefix velaro-frontend test` → 100% pass.
3. **Frontend Lint**: `npm --prefix velaro-frontend run lint` → `0 errors`, `0` warnings ở các file mới/sửa.
4. **Frontend Build**: `npm --prefix velaro-frontend run build` → exit code `0`.
