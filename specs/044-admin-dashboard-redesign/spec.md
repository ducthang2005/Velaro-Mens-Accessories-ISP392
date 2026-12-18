# Feature Specification: Thiết Kế Lại Bảng Điều Khiển Quản Trị Hệ Thống (Admin Dashboard)

**Feature Branch**: `044-admin-dashboard-redesign`  
**Created**: 2026-12-18  
**Status**: Draft (Pending Review Gate)  
**Scope**: Frontend-only (`velaro-frontend/src/`) — Không thay đổi Backend API, DTO, Database hay phân quyền RBAC hiện có.

---

## 1. Tổng Quan & Chuẩn Hóa Yêu Cầu (Auto-Paraphrase)

### Mục tiêu nghiệp vụ
Thiết kế lại toàn bộ giao diện làm việc của vai trò **Quản trị (`ADMIN`)** để đồng bộ hoàn toàn về mặt thẩm mỹ, bố cục khung làm việc và trải nghiệm đa thiết bị với hệ thống **Velaro Manager** và **Velaro Staff** theo phong cách **Quiet Luxury** (`#FBF9F5` / `#111111`, accent vàng đồng `#A77D45` / `#CCA43B`, hỗ trợ đầy đủ Light mode & Dark mode).

### Quy chuẩn nhận diện & Điều hướng đã thống nhất
- **Logo Sidebar**: Crest Velaro + chữ `VELARO` + huy hiệu vai trò tiếng Việt **`Quản trị`** (`whitespace-nowrap`) + dòng sub-word **`Men's Accessories`** bên dưới logo (đồng nhất với `Quản lý` và `Nhân viên`).
- **Không gian làm việc chuyên biệt (`AdminLayout`)**: Gỡ bỏ `Navbar` bán hàng công khai và bố cục lưới `grid-cols-4` cũ; thay bằng Sidebar thu gọn được + Sticky Topbar trên Desktop và **Bottom Tab Bar cố định đáy** + Slide-over Drawer trên Mobile (`< lg`).
- **Phạm vi dữ liệu & phân quyền**: Giữ nguyên toàn bộ route `/admin`, `/admin/dashboard`, `/admin/accounts`, `/admin/security-logs`, quyền `ProtectedRoute allowedRoles={[ROLES.ADMIN]}` và các Context hiện có (`InternalAccountsContext`, `SecurityLogsContext`).

---

## 2. Vấn Đề Ở Giao Diện Hiện Tại

1. **`AdminLayout.jsx` dùng chung `Navbar` mua hàng**: Thanh tìm kiếm sản phẩm, menu danh mục mua sắm và bố cục `grid-cols-4` làm không gian quản trị bị chật chội và thiếu đồng bộ với Manager/Staff.
2. **Thao tác thô & thiếu thống nhất ở `InternalAccounts.jsx` / `InternalAccountsTable.jsx`**:
   - Dùng `alert()` tại 6 vị trí (`handleToggleStatus`, `handleCreateAccount`, `handleEditSubmit`, `handleDelete`) và `window.confirm()` khi xóa nhân viên.
   - Bảng dùng `table-fixed` thiếu Mobile Card View; phân trang thô (chỉ có 2 nút Trước/Sau) không tự reset về trang 1 khi thay đổi từ khóa tìm kiếm hoặc bộ lọc.
   - Thiếu nút Làm mới danh sách và chưa có các thẻ KPI tóm tắt bấm lọc nhanh.
3. **Bất cập ở `SecurityLogs.jsx` / `SecurityLogsTable.jsx`**:
   - Nút `Làm mới` hardcode nền tối (`bg-[#1a1a1a] text-gray-300`), lệch tông trên Light mode.
   - Bảng `table-fixed` có tổng phần trăm độ rộng các cột vượt quá `100%` (`18% + 25% + 25% + 15% + 27% = 110%`), gây co ép và cắt cụt cột `Chi tiết` trên màn hình vừa/nhỏ; không có Mobile Card View.
   - Thiếu thẻ thống kê nhanh (đặc biệt là cảnh báo `Đăng nhập thất bại`).
4. **Modal Tạo / Sửa tài khoản (`CreateAccountModal.jsx`, `EditAccountModal.jsx`) lỗi thời**:
   - Dùng style cũ (`bg-primary/50`, `bg-transparent` trên `<select>` gây khó đọc option trên Dark mode), thiếu nút ẩn/hiện mật khẩu, thiếu trạng thái `submitting` chống bấm đúp, không hỗ trợ đóng bằng phím `ESC`.
   - `EditAccountModal.jsx` còn cảnh báo `react-hooks/set-state-in-effect` khi đồng bộ state từ `account`.

---

## 3. User Stories & Acceptance Criteria

### US1 — Không Gian Quản Trị Chuyên Biệt (`AdminLayout`) & Điều Hướng Responsive (Priority: P1)
Là **Admin**, tôi muốn làm việc trong một khung giao diện riêng biệt đồng bộ với Manager và Staff, gọn gàng trên Desktop và dễ bấm bằng 1 tay trên điện thoại.

**Acceptance Criteria**:
- Toàn bộ route `/admin/*` chạy bên trong `AdminLayout` mới (không còn `<Navbar />` công khai của cửa hàng), giữ nguyên `ProtectedRoute allowedRoles={[ROLES.ADMIN]}` và các redirect `/admin`, `/admin/dashboard` → `/admin/accounts`.
- **Desktop (`>= lg`)**: `AdminSidebar` cố định bên trái, hỗ trợ thu gọn (`w-64` ↔ `w-[76px]`, lưu vào `localStorage("velaro_admin_sidebar_collapsed")`), hiển thị logo crest + `VELARO` + badge **`Quản trị`** + sub-word **`Men's Accessories`**, nhóm `QUẢN TRỊ HỆ THỐNG` gồm `Nhân sự nội bộ` (`/admin/accounts`) và `Nhật ký bảo mật` (`/admin/security-logs`) kèm badge số lượng live từ Context, link `"Xem cửa hàng"` và nút `"Thu gọn menu"`.
- **Sticky Topbar (`AdminTopbar`)**: Nút hamburger mở Drawer trên `< lg`, breadcrumb động (`Quản trị > <Tên trang>`), nút chuyển Light/Dark mode (`useTheme`), `<NotificationBell />`, và Account menu (`useAuth`, đăng xuất về `/login`).
- **Mobile (`< lg`)**: Thanh **Bottom Tab Bar cố định dưới đáy (`AdminBottomNav`)** gồm 2 tab lớn (`Nhân sự`, `Nhật ký`) kèm badge số lượng, vùng chạm tối thiểu `44px`, và vùng nội dung chính chừa đệm đáy `pb-24 lg:pb-8`.

---

### US2 — Quản Lý Nhân Sự Nội Bộ Hiện Đại & Tối Ưu Mobile (`/admin/accounts`) (Priority: P1)
Là **Admin**, tôi muốn xem nhanh cơ cấu nhân sự nội bộ, lọc tìm kiếm tức thì, bật/tắt trạng thái an toàn và thao tác mượt trên cả Mobile lẫn Desktop mà không gặp hộp thoại `alert()`/`confirm()`.

**Acceptance Criteria**:
- **Header**: Tiêu đề `"Quản lý Nhân sự nội bộ"`, mô tả ngắn, nút `"Làm mới"` và nút CTA chính `"+ Tạo tài khoản"`.
- **4 Thẻ KPI Bấm Lọc Nhanh**:
  1. `Tổng nhân sự` (click đặt lại lọc về tất cả).
  2. `Quản lý (Manager)` (click lọc nhanh `role = "manager"`).
  3. `Nhân viên (Staff)` (click lọc nhanh `role = "staff"`).
  4. `Đang hoạt động` (hiển thị kèm số tài khoản đang bị khóa; click lọc `status = "active"`).
- **Thanh tìm kiếm & bộ lọc**: Ô tìm kiếm (tên, email) có nút xóa `X`, bộ lọc Vai trò, bộ lọc Trạng thái và nút `"Đặt lại lọc"` khi có filter đang bật.
- **Hiển thị thích ứng (`InternalAccountsTable`)**:
  - **Desktop (`>= md`)**: Bảng `overflow-x-auto` (`min-w-[720px]`) với avatar initials + tên, email, badge vai trò rõ nét ở cả Light & Dark mode, công tắc bật/tắt trạng thái có `disabled` khi đang xử lý (`togglingId`) chống bấm đúp, nút Sửa & Xóa dùng Lucide icons (`Pencil`, `Trash2`).
  - **Mobile (`< md`)**: Card View hiển thị đầy đủ avatar initials, tên, email, badge vai trò, công tắc trạng thái và nút Sửa / Xóa chạm lớn.
  - **Phân trang**: Dùng `ManagerPagination` và tự động reset về trang `1` khi thay đổi bất kỳ điều kiện tìm kiếm/lọc nào.
- **Thông báo & Xác nhận**: Thay toàn bộ 6 lời gọi `alert()` bằng `toast.success` / `toast.error` (`react-toastify`); thay `window.confirm()` khi xóa bằng `ConfirmModal`.

---

### US3 — Modal Tạo & Chỉnh Sửa Tài Khoản Chuẩn Luxury (Priority: P1)
Là **Admin**, tôi muốn hộp thoại Tạo mới và Chỉnh sửa tài khoản đồng bộ thiết kế Luxury với Manager, dễ đọc trên cả Light/Dark mode và có phản hồi trạng thái gửi rõ ràng.

**Acceptance Criteria**:
- Cả `CreateAccountModal` và `EditAccountModal` sử dụng `ManagerModalShell` (backdrop blur, đóng bằng nút `X` hoặc phím `ESC`, khóa thao tác đóng khi đang `submitting`).
- Có nút ẩn/hiện mật khẩu (`Eye` / `EyeOff`), ô `<select>` hiển thị rõ nét trên cả Light & Dark mode, vùng hiển thị lỗi inline rõ ràng nếu API trả lỗi, và spinner `Loader2` trên nút submit khi đang gửi.
- `EditAccountModal` dùng pattern inner-component theo `key` để khởi tạo dữ liệu sạch sẽ khi mở tài khoản khác, không gọi `setState` đồng bộ trong `useEffect` (loại bỏ hoàn toàn cảnh báo `react-hooks/set-state-in-effect`).

---

### US4 — Nhật Ký Bảo Mật Trực Quan & Responsive (`/admin/security-logs`) (Priority: P1)
Là **Admin**, tôi muốn giám sát nhanh các sự kiện đăng nhập thất bại và tra cứu đầy đủ chi tiết nhật ký hệ thống trên mọi kích thước màn hình.

**Acceptance Criteria**:
- **Header**: Tiêu đề `"Nhật ký Bảo mật"`, nút `"Làm mới"` đồng bộ Light/Dark (gỡ bỏ style tối hardcode `bg-[#1a1a1a]`).
- **4 Thẻ Thống Kê Bấm Lọc Nhanh**:
  1. `Tổng bản ghi` (click đặt lại `ALL`).
  2. `Đăng nhập thành công` (`LOGIN_SUCCESS`).
  3. `Đăng nhập thất bại` (`LOGIN_FAILED` — nhấn mạnh màu cảnh báo đỏ/rose).
  4. `Thay đổi tài khoản` (nhóm `CREATE_ACCOUNT`, `REGISTER_SUCCESS`, `TOGGLE_STATUS`).
- **Thanh tìm kiếm & bộ lọc**: Ô tìm kiếm (email, nội dung chi tiết, địa chỉ IP) + bộ lọc Hành động + nút `"Đặt lại lọc"`.
- **Hiển thị thích ứng (`SecurityLogsTable`)**:
  - **Desktop (`>= md`)**: Bảng `overflow-x-auto` với `min-w-[760px]` cân đối lại độ rộng cột (khắc phục lỗi tổng `110%`), thời gian `tabular-nums`, badge hành động tương phản tốt ở Light/Dark, IP monospace, chi tiết dễ đọc.
  - **Mobile (`< md`)**: Card View hiển thị trọn vẹn badge hành động, thời gian, email, địa chỉ IP và toàn bộ nội dung `details` (không bị cắt cụt bằng `truncate`).
  - **Phân trang**: Dùng `ManagerPagination` và tự động reset về trang `1` khi từ khóa hoặc bộ lọc thay đổi.

---

## 4. Functional Requirements

- **FR-001**: Bổ sung `ADMIN_ACCOUNT_DETAIL` và `ADMIN_ACCOUNT_STATUS` vào `src/constants/apiEndpoints.js` và cập nhật `src/services/adminService.js` sử dụng các endpoint chuẩn hóa này.
- **FR-002**: Tạo `src/constants/adminNavigation.js` và `src/utils/adminDashboardHelpers.js` (chứa các hàm thuần tính KPI, lọc danh sách nhân sự/log, ánh xạ badge Light/Dark và định dạng timestamp).
- **FR-003**: Tái cấu trúc `AdminLayout.jsx`, `AdminSidebar.jsx` và tạo `AdminTopbar.jsx`, `AdminBottomNav.jsx` đồng bộ hoàn toàn với hệ thống design token của Manager & Staff (`Quản trị` + `Men's Accessories`).
- **FR-004**: Nâng cấp `InternalAccounts.jsx`, `InternalAccountsTable.jsx`, `CreateAccountModal.jsx`, `EditAccountModal.jsx` với 4 KPI cards, Mobile Card View, `ManagerPagination`, `ManagerModalShell`, `ConfirmModal` và `react-toastify`.
- **FR-005**: Nâng cấp `SecurityLogs.jsx` và `SecurityLogsTable.jsx` với 4 stat cards, nút `Làm mới` chuẩn Light/Dark, Desktop table cân đối, Mobile Card View đầy đủ chi tiết và `ManagerPagination`.
- **FR-006**: Giữ nguyên hợp đồng export của `InternalAccountsContext` và `SecurityLogsContext`, không thay đổi API Backend hay cấu hình RBAC.

---

## 5. Edge Cases

- **Chống bấm đúp khi gạt trạng thái hoặc submit modal**: Theo dõi `togglingId` cho từng dòng nhân sự và `submitting` cho modal tạo/sửa; không cho gửi trùng request trong khi API đang phản hồi.
- **Phân trang lệch trang sau khi lọc**: Khi Admin đang ở trang 3 và gõ từ khóa tìm kiếm chỉ còn 2 kết quả, bảng tự động đưa về trang 1 để không bị màn hình trắng.
- **Admin mở thẳng `/admin/security-logs` từ URL**: Sidebar tự đồng bộ badge số lượng nhân sự/log mà không phụ thuộc việc đã ghé qua `/admin/accounts` trước đó hay chưa.
- **Log có `email` null hoặc `details` dài**: Hiển thị fallback `"SYSTEM"` cho email và wrap văn bản sạch sẽ trên Mobile Card View / Tooltip trên Desktop.

---

## 6. Measurable Success Criteria

- **SC-001**: 100% route `/admin/*` sử dụng `AdminLayout` chuyên biệt (không còn `Navbar` công khai), badge logo hiển thị `Quản trị` và sub-word là `Men's Accessories`.
- **SC-002**: 0 lần xuất hiện `alert(` hoặc `window.confirm(` trong `velaro-frontend/src/pages/admin/` và `velaro-frontend/src/components/admin/`.
- **SC-003**: Cả 2 trang Admin hiển thị sắc nét ở Light mode & Dark mode, không vỡ bố cục hay tràn ngang trên Mobile (`375px–440px`), Tablet (`768px`) và Desktop (`>= 1280px`).
- **SC-004**: `npm --prefix velaro-frontend test` (kèm unit test cho `adminDashboardHelpers.js`), `npm --prefix velaro-frontend run lint` (`0 errors`, `0` warning ở file Admin mới/sửa), và `npm --prefix velaro-frontend run build` đạt exit code `0`.
