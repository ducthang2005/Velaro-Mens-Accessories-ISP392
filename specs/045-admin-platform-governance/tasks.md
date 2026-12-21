# Tasks: Nâng Cấp Quản Trị Hệ Thống Admin E-Commerce Toàn Diện

**Input**: Design documents from `specs/045-admin-platform-governance/`  
**Prerequisites**: `spec.md`, `plan.md`  
**Scope**: Full-stack (`velaro-backend/velaro-backend/` + `velaro-frontend/`)

---

## Phase 1: Database Migration, Entities, Repositories & DTOs

- [x] [T001] [P] [Foundational] Tạo Flyway migration `velaro-backend/velaro-backend/src/main/resources/db/migration/V7__system_settings.sql`, Entity `SystemSetting.java`, `SystemSettingRepository.java` và bổ sung các query thống kê/lọc vào `AccountRepository.java`, `SecurityLogRepository.java`, `NotificationDeliveryRepository.java`.
- [x] [T002] [P] [Foundational] Tạo các DTO trong `velaro-backend/.../dto/`: `SecurityLogResponse.java`, `ResetPasswordResponse.java`, `AdminSystemOverviewResponse.java`, `EmailDeliveryResponse.java`, `SystemSettingResponse.java`, `PublicSettingsResponse.java`, `UpdateSystemSettingsRequest.java`.

---

## Phase 2: Backend Hardening, System Overview, Settings & Email Queue APIs

- [x] [T003] [US2/US3] Nâng cấp `SecurityLogService.java` (trích xuất email actor từ `SecurityContextHolder` + IP thực từ `HttpServletRequest`, trả `SecurityLogResponse`), `SecurityLogController.java` (trả DTO), `AdminService.java` & `AdminController.java` (chặn leo thang quyền, kiểm tra email trùng, chặn tự khóa/xóa admin, xử lý lỗi khóa ngoại khi xóa, thêm API `GET /customers` và `POST /{id}/reset-password`).
- [x] [T004] [US1/US5] Tạo `AdminSystemService.java` và `AdminSystemController.java` cung cấp `GET /api/admin/system/overview` (kiểm tra PostgreSQL + latency, Brevo, R2, GHN, VNPAY, SePay, Gemini AI, JVM uptime/RAM, cảnh báo 24h & top IP đăng nhập lỗi, hàng đợi email) và `GET /api/admin/system/email-deliveries`, `POST /api/admin/system/email-deliveries/{id}/retry`.
- [x] [T005] [US4] Tạo `SystemSettingService.java`, `SystemSettingController.java` (`GET /api/public/settings`, `GET/PUT /api/admin/settings` kèm validate luôn giữ ít nhất 1 cổng thanh toán bật và ghi Audit Log `UPDATE_SETTINGS`) và mở quyền `permitAll` cho `GET /api/public/settings` trong `SecurityConfig.java`.

---

## Phase 3: Frontend Constants, Services, Routing & Shell Navigation

- [x] [T006] [P] [Foundational] Cập nhật `routes.js` (thêm `ADMIN_SYSTEM_JOBS`, `ADMIN_SETTINGS`, giữ `ADMIN_DASHBOARD: "/admin/dashboard"`), `apiEndpoints.js` (gỡ bỏ `ADMIN_BACKUPS*` dead code và thêm toàn bộ URI Admin/Public mới), `adminService.js` (bỏ hàm backup cũ, thêm API mới), và `adminDashboardHelpers.js` (bổ sung action meta, lọc ngày, xuất CSV, email queue helpers).
- [x] [T007] [US1] Cập nhật `adminNavigation.js` (5 mục chia 2 nhóm cho Sidebar, 4 mục chính cho Mobile Bottom Nav), `AdminSidebar.jsx`, `AdminBottomNav.jsx`, `AdminLayout.jsx` và `AppRoutes.jsx` (route `/admin` & `/admin/dashboard` trỏ tới `AdminDashboard`, đăng ký `/admin/system-jobs` & `/admin/settings`).

---

## Phase 4: System Health & Overview Dashboard (`/admin/dashboard`)

- [x] [T008] [US1] Tạo trang `velaro-frontend/src/pages/admin/AdminDashboard.jsx` hiển thị trạng thái kết nối các dịch vụ hạ tầng, JVM runtime/uptime, 4 KPI toàn hệ thống, danh sách IP đăng nhập lỗi bất thường (nếu có) và 5 hoạt động quản trị mới nhất.

---

## Phase 5: IAM & Audit Log Upgrades (`/admin/accounts` & `/admin/security-logs`)

- [x] [T009] [US2] Nâng cấp `InternalAccounts.jsx`, `InternalAccountsTable.jsx` và tạo `ResetPasswordModal.jsx`: bổ sung 2 tab **Nhân sự nội bộ** & **Khách hàng**, chức năng Đặt lại mật khẩu nhanh (copy mật khẩu tạm 1 chạm) và xử lý thông báo gợi ý khóa nếu tài khoản có dữ liệu liên kết.
- [x] [T010] [US3] Nâng cấp `SecurityLogs.jsx` và `SecurityLogsTable.jsx`: bổ sung đầy đủ badge & bộ lọc cho `UPDATE_ACCOUNT`, `DELETE_ACCOUNT`, `RESET_PASSWORD`, `UPDATE_SETTINGS`, `RETRY_EMAIL_DELIVERY`, lọc **Từ ngày – Đến ngày** và nút **Xuất CSV** (UTF-8 BOM).

---

## Phase 6: Email Queue Monitor, Platform Settings & Storefront Integration

- [x] [T011] [P] [US5] Tạo trang `velaro-frontend/src/pages/admin/EmailQueueMonitor.jsx` (`/admin/system-jobs`) gồm 4 KPI cards, bộ lọc trạng thái + tìm kiếm, Desktop Table + Mobile Card View và nút `Thử gửi lại` 1 chạm cho email `FAILED`/`DEAD`.
- [x] [T012] [P] [US4] Tạo trang `velaro-frontend/src/pages/admin/SystemSettings.jsx` (`/admin/settings`) cho phép Admin bật/tắt `COD`, `VNPAY`, `SePay` (chặn tắt hết 3), bật/tắt Chế độ bảo trì + lời nhắn và bật/tắt Trợ lý AI.
- [x] [T013] [US4] Tạo `velaro-frontend/src/context/SystemSettingsContext.jsx` (fail-open), bọc vào `main.jsx` và tích hợp trực tiếp vào `MainLayout.jsx` (màn hình bảo trì cho khách), `CheckoutPage.jsx` (ẩn cổng thanh toán bị tắt) và `HomePage.jsx` (ẩn/hiện `AiChatBox`).

---

## Phase 7: Unit Tests & Full-Stack Verification

- [x] [T014] [P] [VERIFY] Mở rộng `velaro-frontend/src/utils/__tests__/adminDashboardHelpers.test.js` kiểm thử bộ lọc ngày & action mới của Security Logs, sinh CSV, và helper giám sát hàng đợi Email.
- [x] [T015] [VERIFY] Kiểm tra build Backend (`mvnw.cmd test-compile`) đạt `BUILD SUCCESS` và kiểm tra Frontend (`npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend run build`) đạt exit code `0`.
- [x] [T016] [VERIFY] Rà soát Light/Dark mode, Mobile responsive (`375px–440px`) / Desktop (`>= 1280px`), kiểm tra không có `alert(` / `window.confirm(` / `momo`, và đánh dấu `[x]` toàn bộ task.
