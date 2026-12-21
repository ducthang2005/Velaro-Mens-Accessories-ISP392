# Feature Specification: Nâng Cấp Quản Trị Hệ Thống Admin E-Commerce Toàn Diện

**Feature Branch**: `045-admin-platform-governance`  
**Created**: 2026-12-18  
**Status**: Draft (Pending Review Gate)  
**Scope**: Full-stack (`velaro-backend/` + `velaro-frontend/`) — Tuân thủ ranh giới RBAC (giữ nguyên quản lý sản phẩm/đơn hàng/kho/voucher cho Manager & Staff).

---

## 1. Tổng Quan & Chuẩn Hóa Yêu Cầu (Auto-Paraphrase)

### Mục tiêu nghiệp vụ
Nâng cấp phân hệ **Admin** của **Velaro Men's Accessories** từ 2 màn hình cơ bản (Nhân sự nội bộ & Nhật ký bảo mật) thành một **Bộ điều hành Quản trị Hệ thống E-commerce hoàn chỉnh** theo 2 trụ cột:
1. **Nhóm việc cần làm nhất (IAM + Audit + System Health)**:
   - Xây dựng trang **Tổng quan Hệ thống (`/admin/dashboard`)** hiển thị sức khỏe hạ tầng thực tế (PostgreSQL, Brevo Email Worker, Cloudflare R2, GHN, VNPAY/SePay, Gemini AI, JVM uptime/RAM), cảnh báo bảo mật 24h và phân bố tài khoản toàn sàn.
   - **Vá lỗ hổng kiểm toán & bảo mật ở Backend**: Ghi đúng email Admin đang đăng nhập + IP thực thay vì `"SYSTEM"`/`"N/A"`, chuyển `SecurityLogController` sang trả về DTO chuẩn thay vì expose Entity, chặn leo thang quyền khi tạo/sửa tài khoản, bắt lỗi khóa ngoại khi xóa cứng, mở rộng quản lý sang tab **Khách hàng** (khóa/mở khóa tài khoản vi phạm) và **Đặt lại mật khẩu nhanh**.
   - Bổ sung lọc khoảng ngày, đầy đủ mã hành động và **Xuất CSV** ở Nhật ký bảo mật; dọn bỏ dead code Backup không tồn tại ở Backend.
2. **Nhóm tăng độ chuyên nghiệp vận hành (Platform Settings + Email Queue Monitor)**:
   - Xây dựng màn hình **Cấu hình Nền tảng (`/admin/settings`)** lưu DB qua Flyway (`V7__system_settings.sql`): Bật/Tắt cổng thanh toán (`COD`, `VNPAY`, `SePay`), Chế độ bảo trì cửa hàng (`Maintenance Mode` + thông báo tùy chỉnh), Bật/Tắt trợ lý AI (`AiChatBox`), và tích hợp trực tiếp vào Storefront.
   - Xây dựng màn hình **Giám sát Hàng đợi Email (`/admin/system-jobs`)** khai thác bảng `NotificationDelivery` sẵn có để theo dõi email `PENDING` / `SENT` / `FAILED` / `DEAD` và hỗ trợ **Thử gửi lại (Retry)** 1 chạm.

---

## 2. User Stories & Acceptance Criteria

### US1 — Trang Tổng Quan Hệ Thống & Sức Khỏe Hạ Tầng (`/admin/dashboard`) (Priority: P1)
Là **System Admin**, khi đăng nhập vào `/admin`, tôi muốn nhìn thấy ngay tình trạng kết nối các dịch vụ nền tảng, cảnh báo đăng nhập bất thường và tóm tắt hàng đợi email thay vì bị chuyển thẳng sang bảng nhân sự.

**Acceptance Criteria**:
- `/admin` chuyển hướng về `/admin/dashboard` (mục đầu tiên trên `AdminSidebar` & `AdminBottomNav`).
- Hiển thị **Tình trạng dịch vụ (System Health Cards)** kiểm tra cấu hình & kết nối thực tế từ Backend:
  - **PostgreSQL Database** (trạng thái kết nối + độ trễ `ms`).
  - **Brevo Email Worker** (cấu hình API key + trạng thái worker nền).
  - **Cloudflare R2 Storage** (kiểm tra credentials & bucket).
  - **Cổng thanh toán & Vận chuyển** (VNPAY, SePay, GHN, Gemini AI).
  - **JVM Runtime** (Uptime + RAM đang sử dụng / tối đa).
- Hiển thị **4 KPI toàn hệ thống**: Tổng tài khoản toàn sàn (Admin / Manager / Staff / Customer), Số đăng nhập thất bại 24h gần nhất, Top IP đăng nhập lỗi bất thường (nếu có), Tóm tắt hàng đợi Email (`PENDING`, `FAILED`/`DEAD`).
- Hiển thị **5 hoạt động quản trị mới nhất** kèm nút xem toàn bộ nhật ký.

---

### US2 — Nâng Cấp IAM: Nhân Sự Nội Bộ + Khách Hàng + Đặt Lại Mật Khẩu (`/admin/accounts`) (Priority: P1)
Là **System Admin**, tôi muốn quản lý cả nhân sự nội bộ lẫn khóa/mở tài khoản khách hàng vi phạm, đặt lại mật khẩu tạm an toàn và được Backend bảo vệ khỏi các thao tác lỗi hoặc leo thang quyền.

**Acceptance Criteria**:
- **Backend IAM Hardening**:
  - `createInternalAccount` chỉ chấp nhận `role` thuộc `["staff", "manager"]` (từ chối `admin` hoặc giá trị không hợp lệ).
  - `updateInternalAccount` kiểm tra trùng email với tài khoản khác trước khi lưu và chỉ chấp nhận `staff`/`manager`.
  - `toggleAccountStatus` & `deleteInternalAccount` chặn Admin tự khóa/tự xóa chính mình hoặc tài khoản có role `admin`; khi xóa cứng vướng khóa ngoại (`DataIntegrityViolationException`), trả về thông báo rõ ràng gợi ý chuyển sang **Tạm khóa** thay vì văng lỗi hệ thống 500.
  - Thêm `GET /api/admin/accounts/customers` trả về danh sách `AccountResponse` của role `customer`.
  - Thêm `POST /api/admin/accounts/{id}/reset-password` sinh mật khẩu tạm ngẫu nhiên an toàn (độ dài >= 10 ký tự), mã hóa BCrypt lưu DB, trả về `ResetPasswordResponse` (hiển thị 1 lần để Admin sao chép) và ghi log `RESET_PASSWORD`.
- **Frontend `/admin/accounts`**:
  - Có 2 tab rõ ràng: **Nhân sự nội bộ** và **Khách hàng** (khách hàng hỗ trợ tìm kiếm, lọc trạng thái, khóa/mở khóa và đặt lại mật khẩu; không cho tạo/xóa cứng bừa bãi).
  - Bổ sung nút **Đặt lại mật khẩu** trên dòng bảng & Mobile Card, mở modal xác nhận và hiển thị mật khẩu tạm kèm nút **Sao chép 1 chạm**.

---

### US3 — Chuẩn Hóa Nhật Ký Bảo Mật & Xuất CSV (`/admin/security-logs`) (Priority: P1)
Là **System Admin**, tôi muốn mọi hành động quản trị đều ghi nhận đúng người thực hiện và địa chỉ IP thật, có thể lọc theo ngày và xuất báo cáo CSV.

**Acceptance Criteria**:
- **Backend Audit Log**:
  - `SecurityLogController` trả về `List<SecurityLogResponse>` (DTO) thay vì JPA Entity `SecurityLog`.
  - `SecurityLogService` hỗ trợ trích xuất IP thật từ `HttpServletRequest` (`X-Forwarded-For` / `X-Real-IP` / `remoteAddr`) và xác định đúng email Admin đang đăng nhập từ `SecurityContextHolder` (không ghi cứng `"SYSTEM"` / `"N/A"` nữa).
  - Các hành động `CREATE_ACCOUNT`, `UPDATE_ACCOUNT`, `DELETE_ACCOUNT`, `TOGGLE_STATUS`, `RESET_PASSWORD`, `UPDATE_SETTINGS`, `RETRY_EMAIL_DELIVERY` đều ghi đầy đủ actor, action, details, IP.
- **Frontend `/admin/security-logs`**:
  - Bổ sung đầy đủ badge & bộ lọc cho các action mới (`UPDATE_ACCOUNT`, `DELETE_ACCOUNT`, `RESET_PASSWORD`, `UPDATE_SETTINGS`, `RETRY_EMAIL_DELIVERY`).
  - Thêm bộ lọc **Từ ngày – Đến ngày** và nút **Xuất CSV** (xuất toàn bộ danh sách đang lọc theo chuẩn UTF-8 BOM để mở mượt bằng Excel).

---

### US4 — Cấu Hình Nền Tảng Động & Tích Hợp Storefront (`/admin/settings`) (Priority: P1)
Là **System Admin**, tôi muốn bật/tắt các cổng thanh toán, chế độ bảo trì và trợ lý AI trực tiếp trên giao diện mà không cần sửa code hay khởi động lại server.

**Acceptance Criteria**:
- Tạo Flyway migration `V7__system_settings.sql` định nghĩa bảng `"SystemSetting"` (`settingKey`, `settingValue`, `updatedBy`, `updatedAt`) tương thích PostgreSQL 16 & H2 `MODE=PostgreSQL`.
- Cung cấp API:
  - `GET /api/public/settings` (`permitAll` trong `SecurityConfig.java`) trả về cấu hình công khai an toàn (`codEnabled`, `vnpayEnabled`, `sepayEnabled`, `maintenanceEnabled`, `maintenanceMessage`, `aiChatboxEnabled`).
  - `GET /api/admin/settings` & `PUT /api/admin/settings` (`hasRole('ADMIN')`): cập nhật cấu hình, bắt buộc giữ **ít nhất 1 phương thức thanh toán đang bật** (nếu tắt hết 3 cổng thì trả lỗi 400), ghi Audit Log `UPDATE_SETTINGS`.
- **Tích hợp Storefront (Fail-open qua `SystemSettingsContext`)**:
  - `CheckoutPage.jsx`: Chỉ hiển thị các phương thức thanh toán đang bật (`COD`, `VNPAY`, `SePay`); tự động chuyển phương thức mặc định sang cổng đang bật đầu tiên nếu cổng mặc định bị tắt. (Không chứa MoMo).
  - `MainLayout.jsx`: Khi `maintenanceEnabled = true`, khách hàng/khách vãng lai thấy màn hình thông báo bảo trì trang nhã (kèm nút đăng nhập nội bộ cho Staff/Manager/Admin); trong khi các route `/admin/*`, `/manager/*`, `/staff/*`, `/login` vẫn hoạt động bình thường.
  - `HomePage.jsx`: Chỉ render `AiChatBox` khi `aiChatboxEnabled = true`.

---

### US5 — Giám Sát Hàng Đợi Email & Thử Gửi Lại (`/admin/system-jobs`) (Priority: P2)
Là **System Admin**, tôi muốn theo dõi trạng thái các email hệ thống trong hàng đợi `NotificationDelivery`, xem lỗi chi tiết khi Brevo gửi thất bại và bấm thử gửi lại ngay.

**Acceptance Criteria**:
- Backend cung cấp:
  - `GET /api/admin/system/email-deliveries` (hỗ trợ lọc `status`, giới hạn bản ghi mới nhất, trả về `EmailDeliveryResponse`).
  - `POST /api/admin/system/email-deliveries/{id}/retry` (chỉ cho phép retry khi status là `FAILED` hoặc `DEAD`; đặt lại `status = 'PENDING'`, `isRetryable = true`, `nextRetryAt = now`, `lockedAt = null`, reset `retryCount = 0` nếu đang ở `DEAD`, và ghi Audit Log `RETRY_EMAIL_DELIVERY`).
- Frontend `/admin/system-jobs`:
  - 4 thẻ KPI: `Đang chờ / Đang xử lý`, `Đã gửi thành công`, `Tạm lỗi (Chờ retry)`, `Thất bại hẳn (Dead)`.
  - Thanh tìm kiếm (email nhận, tiêu đề, templateCode) + filter trạng thái + nút `Làm mới`.
  - Desktop Table + Mobile Card View hiển thị người nhận, tiêu đề, template, số lần thử (`retryCount/maxRetries`), thông báo lỗi `lastError`, thời gian và nút **`Thử gửi lại`** 1 chạm cho trạng thái `FAILED` / `DEAD`.

---

## 3. Functional & Technical Requirements

- **FR-001**: Flyway `V7__system_settings.sql` + Entity `SystemSetting` + `SystemSettingRepository` tuân thủ `spring.jpa.hibernate.ddl-auto=validate` và `globally_quoted_identifiers=true`.
- **FR-002**: Toàn bộ API mới tuân thủ kiến trúc 3 lớp (`Controller` → `Service` → `Repository`) và chỉ trả DTO (`dto/response/`).
- **FR-003**: `SecurityConfig.java` mở `GET /api/public/settings` ở mức `permitAll()` và giữ nguyên các endpoint `/api/admin/**` ở mức `hasRole("ADMIN")`.
- **FR-004**: `AdminController` & `AdminService` trích xuất actor email từ `SecurityContextHolder` và client IP từ `HttpServletRequest`.
- **FR-005**: Dọn bỏ các endpoint/hàm `ADMIN_BACKUPS*` chưa tồn tại ở Backend khỏi `apiEndpoints.js` và `adminService.js`; khai báo đầy đủ endpoints mới tại `apiEndpoints.js` và gọi qua `api.js`.
- **FR-006**: Điều hướng Admin gồm 5 mục trên Desktop `AdminSidebar` (chia 2 nhóm: `GIÁM SÁT HỆ THỐNG` & `QUẢN TRỊ & CẤU HÌNH`), 4 mục chính trên Mobile `AdminBottomNav` (`Tổng quan`, `Tài khoản`, `Nhật ký`, `Cấu hình` + mục `Hàng đợi Email` trong Sidebar Drawer).
- **FR-007**: Giữ nguyên không có MoMo ở bất kỳ cấu hình thanh toán hay UI nào.

---

## 4. Edge Cases

- **Backend chưa sẵn sàng / lỗi mạng khi khách vào Storefront**: `SystemSettingsContext` dùng cơ chế **fail-open** với giá trị mặc định an toàn (`cod/vnpay/sepay = true`, `maintenanceEnabled = false`, `aiChatboxEnabled = true`) để không bao giờ chặn nhầm cửa hàng khi API public settings tạm thời chậm/lỗi.
- **Tài khoản `customer` bị khóa**: Admin có thể khóa/mở khóa và đặt lại mật khẩu cho khách hàng, nhưng không được xóa cứng khách hàng để bảo toàn lịch sử đơn hàng & hóa đơn.
- **Admin tự thao tác trên chính mình**: Backend từ chối thao tác tự khóa, tự xóa hoặc tự đặt lại mật khẩu của chính tài khoản đang đăng nhập hoặc tài khoản có role `admin`.
- **Tắt nhầm tất cả cổng thanh toán**: Backend `SystemSettingService` kiểm tra ít nhất 1 trong 3 cổng (`COD`, `VNPAY`, `SePay`) phải `true`; nếu cả 3 đều `false`, từ chối lưu và trả lỗi 400 rõ ràng.

---

## 5. Measurable Success Criteria

- **SC-001**: 0 lần xuất hiện `"SYSTEM"` (khi có user đăng nhập) hoặc `"N/A"` (khi có HTTP request) trong log phát sinh từ `AdminController`, `AdminSystemController`, `SystemSettingController`.
- **SC-002**: `SecurityLogController` không còn expose JPA Entity `SecurityLog` ra API response.
- **SC-003**: Storefront phản ứng ngay sau khi Admin cập nhật `/admin/settings` (tắt một cổng thanh toán → ẩn trên `CheckoutPage`; bật bảo trì → khách thấy màn hình bảo trì; tắt AI → ẩn `AiChatBox`).
- **SC-004**: Backend `.\mvnw.cmd test-compile` đạt `BUILD SUCCESS` (exit code `0`) và `V7__system_settings.sql` chuẩn cú pháp PostgreSQL 16 + H2.
- **SC-005**: Frontend `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run lint` (`0 errors`), và `npm --prefix velaro-frontend run build` đạt exit code `0`.
