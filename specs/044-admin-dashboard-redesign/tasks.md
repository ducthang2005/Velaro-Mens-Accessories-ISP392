# Tasks: Velaro Admin Dashboard Quiet Luxury & Responsive Workspace

**Input**: Design documents from `specs/044-admin-dashboard-redesign/`  
**Prerequisites**: `spec.md`, `plan.md`  
**Scope**: Frontend-only (`velaro-frontend/src/`) — Giữ nguyên Backend API, DTO, Context export và phân quyền RBAC hiện tại.

---

## Phase 1: API Endpoints, Service & Pure Helpers

- [x] [T001] [P] [Foundational] Bổ sung `ADMIN_ACCOUNT_DETAIL` và `ADMIN_ACCOUNT_STATUS` vào `velaro-frontend/src/constants/apiEndpoints.js` và cập nhật `velaro-frontend/src/services/adminService.js` sử dụng các URI endpoint chuẩn hóa.
- [x] [T002] [P] [Foundational] Tạo `velaro-frontend/src/constants/adminNavigation.js` (`ADMIN_NAV_ITEMS`, `getAdminNavByPath`) và `velaro-frontend/src/utils/adminDashboardHelpers.js` (chứa các hàm thuần tính KPI nhân sự & nhật ký bảo mật, bộ lọc, ánh xạ badge Light/Dark, `getInitials`, `formatLogTimestamp`).

---

## Phase 2: Dedicated Admin Workspace Shell (`AdminLayout`)

- [x] [T003] [P] [US1] Tái cấu trúc `velaro-frontend/src/components/admin/AdminSidebar.jsx` đồng bộ thiết kế Quiet Luxury với Manager/Staff (logo `VELARO` + badge **`Quản trị`** + sub-word **`Men's Accessories`**, hỗ trợ thu gọn trên Desktop, Slide-over Drawer trên Mobile, badge live nhân sự & cảnh báo đăng nhập lỗi) và tạo `velaro-frontend/src/components/admin/AdminTopbar.jsx` (nút menu Mobile, breadcrumb `Quản trị > ...`, nút Light/Dark, `NotificationBell`, Account menu).
- [x] [T004] [US1] Tạo `velaro-frontend/src/components/admin/AdminBottomNav.jsx` (thanh tab cố định đáy trên `< lg` cho 2 mục `Nhân sự`, `Nhật ký` kèm badge) và tái cấu trúc `velaro-frontend/src/layouts/AdminLayout.jsx` (gỡ bỏ `<Navbar />` công khai và lưới `grid-cols-4` cũ, ghép `AdminSidebar`, `AdminTopbar`, `<main>` đệm đáy `pb-24 lg:pb-8` và đồng bộ badge nền).

---

## Phase 3: Internal Accounts Management & Luxury Modals (`/admin/accounts`)

- [x] [T005] [US2] Nâng cấp `velaro-frontend/src/pages/admin/InternalAccounts.jsx` và `velaro-frontend/src/components/admin/InternalAccountsTable.jsx`: thêm 4 thẻ KPI bấm lọc nhanh, nút Làm mới, toolbar tìm kiếm & lọc gọn gàng, Desktop Table (`min-w-[720px]`), Mobile Card View (`md:hidden`), phân trang số `ManagerPagination` tự reset trang khi lọc, thay toàn bộ `alert()` bằng `react-toastify` và thay `window.confirm()` bằng `ConfirmModal`.
- [x] [T006] [P] [US3] Nâng cấp `velaro-frontend/src/components/admin/CreateAccountModal.jsx` và `velaro-frontend/src/components/admin/EditAccountModal.jsx` sử dụng `ManagerModalShell` (backdrop blur, đóng `ESC`, trạng thái `submitting`, nút ẩn/hiện mật khẩu, input/select chuẩn Light/Dark và loại bỏ cảnh báo `react-hooks/set-state-in-effect`).

---

## Phase 4: Security Logs & Responsive Table (`/admin/security-logs`)

- [x] [T007] [US4] Nâng cấp `velaro-frontend/src/pages/admin/SecurityLogs.jsx`: thêm 4 thẻ thống kê bấm lọc nhanh (`Tổng bản ghi`, `Đăng nhập thành công`, `Đăng nhập thất bại`, `Thay đổi tài khoản`), thanh tìm kiếm + lọc hành động + nút Đặt lại lọc và nút `Làm mới` chuẩn Light/Dark.
- [x] [T008] [US4] Nâng cấp `velaro-frontend/src/components/admin/SecurityLogsTable.jsx`: Desktop Table (`hidden md:block`, `min-w-[760px]` khắc phục lỗi cột tổng 110%), Mobile Card View (`md:hidden` hiển thị đầy đủ chi tiết log không bị cắt cụt) và phân trang số `ManagerPagination` tự reset trang khi lọc.

---

## Phase 5: Unit Tests & Verification Gates

- [x] [T009] [P] [VERIFY] Tạo unit test `velaro-frontend/src/utils/__tests__/adminDashboardHelpers.test.js` kiểm thử đầy đủ `computeAccountMetrics`, `filterInternalAccounts`, `computeSecurityLogMetrics`, `filterSecurityLogs`, `getInitials`.
- [x] [T010] [VERIFY] Rà soát Light/Dark mode, Mobile (`375px–440px`) / Desktop (`>= 1280px`), kiểm tra 0 `alert(` / `window.confirm(` trong module Admin; chạy `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run lint`, và `npm --prefix velaro-frontend run build` đạt exit code `0`, sau đó đánh dấu `[x]` toàn bộ task.
