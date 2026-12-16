# Feature Specification: Cleanup Unused Source Code & Assets

**Feature Branch**: `dev` (`specs/038-cleanup-unused-files`)  
**Status**: Draft — Pending Review Gate  

## Mục tiêu & Phạm vi (Purpose & Scope)
Dọn dẹp toàn bộ mã nguồn chết (dead code), file rỗng (0 bytes), thư mục dư thừa và tài nguyên hình ảnh không còn được sử dụng trên cả Backend, Frontend và thư mục gốc của repository **Velaro Men's Accessories**, sau khi đã kiểm tra toàn bộ đồ thị phụ thuộc (dependency reachability graph) và tham chiếu chuỗi trên toàn dự án.

---

## User Stories

### US1 — Dọn dẹp các lớp Java không sử dụng tại Backend
Là lập trình viên bảo trì hệ thống Backend, tôi muốn loại bỏ các DTO và Enum không còn được gọi từ bất kỳ Controller, Service, Repository hay Test nào, để codebase Backend gọn gàng và tránh gây nhầm lẫn với các tích hợp cũ (như ViettelPost).

- **Acceptance Criteria**:
  1. 4 lớp Java không có bất kỳ tham chiếu nào (`CreateShipmentRequest.java`, `ShipmentFeeRequest.java`, `DeliveryChannel.java`, `DeliveryStatus.java`) được xóa hoàn toàn.
  2. Toàn bộ quá trình biên dịch và kiểm thử Backend vẫn thành công 100%.

### US2 — Dọn dẹp file mã nguồn JS/JSX thừa và file rỗng tại Frontend
Là lập trình viên Frontend, tôi muốn xóa bỏ các file 0 bytes, service/component cũ không còn nằm trong cây import từ `main.jsx` hoặc các bộ test, đồng thời cập nhật lại barrel export liên quan để tránh lỗi build.

- **Acceptance Criteria**:
  1. 3 file rỗng 0 bytes (`ForgotPasswordForm.jsx`, `ResetPasswordForm.jsx`, `ResetPassword.jsx`) được xóa.
  2. 10 file JS/JSX không còn tham chiếu (`axiosConfig.js`, `dashboardService.js`, `brandLogos.js`, `StatCard.jsx`, `AiAdvisorWidget.jsx`, `ProductControls.jsx`, `Sidebar.jsx`, `SupportFloatingButton.jsx`, `AddressSelector.jsx`, `ShippingFeeCalculator.jsx`) cùng các thư mục rỗng phát sinh (`src/api/`, `src/components/support/`) được xóa.
  3. Barrel file `src/components/shipment/index.jsx` được cập nhật để chỉ export `TrackingModal`.
  4. Quá trình lint, unit test và build production của Frontend hoàn tất không lỗi mới.

### US3 — Dọn dẹp tài nguyên ảnh không sử dụng và thư mục rỗng ở root
Là người quản lý dự án, tôi muốn xóa các file ảnh thiết kế/mockup/logo cũ không được import trong `src/assets/images/` (~12.7 MB) và thư mục `node_modules/` rỗng ở root để giảm dung lượng repository mà vẫn bảo toàn toàn bộ tài nguyên runtime.

- **Acceptance Criteria**:
  1. 13 file ảnh không có tham chiếu trong `src/assets/images/` (bao gồm `HeroSection.png`, `login-bg.jpg`, `logo.png`, các ảnh mockup dashboard và logo cũ) được xóa.
  2. Thư mục `node_modules/` rỗng tại root repository được xóa.
  3. Toàn bộ dữ liệu và tài nguyên đang hoạt động (`public/data/vn-admin-2025.json`, `src/img/favicon/logoVelaro.png`, `nginx.conf`, Docker/CI/SDD specs) được giữ nguyên 100%.

---

## Functional Requirements
- **FR-001**: Hệ thống phải xóa đúng 4 file Java đã xác nhận không còn tham chiếu trong `src/main` và `src/test`.
- **FR-002**: Hệ thống phải xóa đúng 13 file JS/JSX dư thừa/rỗng tại Frontend và loại bỏ các thư mục rỗng còn sót lại (`velaro-frontend/src/api/`, `velaro-frontend/src/components/support/`).
- **FR-003**: Trước hoặc đồng thời với việc xóa `AddressSelector.jsx` và `ShippingFeeCalculator.jsx`, `velaro-frontend/src/components/shipment/index.jsx` phải được cập nhật để gỡ bỏ hai export tương ứng.
- **FR-004**: Hệ thống phải xóa 13 file ảnh không dùng trong `velaro-frontend/src/assets/images/` và thư mục rỗng `node_modules/` ở root.
- **FR-005**: Không được xóa các file đang được runtime/container/documentation hoặc quy trình làm việc sử dụng (trừ khi người dùng xác nhận thêm các file tùy chọn).

---

## Success Criteria (Measurable)
- **SC-001**: Toàn bộ 30 file mục tiêu (4 Backend + 13 Frontend code + 13 Frontend assets) và thư mục rỗng root `node_modules/` được loại bỏ, giải phóng ~12.7 MB dung lượng ảnh thừa.
- **SC-002**: Biên dịch và kiểm thử Backend (`mvnw test-compile` & `mvnw test`) đạt 100% thành công sau khi xóa.
- **SC-003**: `eslint`, toàn bộ unit test và `vite build` của Frontend hoàn tất với 0 lỗi broken import hoặc regression.
- **SC-004**: Không phát sinh hỏng tài nguyên tĩnh runtime (favicon `logoVelaro.png`, dữ liệu hành chính `vn-admin-2025.json`, cấu hình Nginx/Docker).
