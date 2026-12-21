# Implementation Plan: Velaro Admin Dashboard Quiet Luxury & Responsive Workspace

**Branch**: `044-admin-dashboard-redesign` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)  
**Scope**: Frontend-only (`velaro-frontend/src/`) — Không thay đổi Backend API, DTO, Database hay RBAC hiện có.

---

## 1. Technical Context & Existing Infrastructure

- **Stack**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios (`src/services/api.js`), Lucide React, React Toastify, Vitest.
- **Theme, Auth & Notifications**:
  - `src/context/ThemeContext.jsx` (`theme`, `toggleTheme`, Light `#FBF9F5` / Dark `#111111`, accent `#A77D45` / `#CCA43B`).
  - `src/context/AuthContext.jsx` (`user`, `logout`).
  - `src/components/notification/NotificationBell.jsx`.
- **Admin Contexts (giữ nguyên hợp đồng export)**:
  - `src/context/InternalAccountsContext.jsx` (`accounts`, `setAccounts`, `isLoading`, `fetchAccounts`).
  - `src/context/SecurityLogsContext.jsx` (`logs`, `isLoading`, `fetchLogs`).
- **Shared UI Components để tái sử dụng**:
  - `src/components/manager/ManagerModalShell.jsx` (và các class chuẩn `MANAGER_CARD_CLASS`, `MANAGER_INPUT_CLASS`, `MANAGER_LABEL_CLASS`, `MANAGER_CANCEL_BTN_CLASS`).
  - `src/components/manager/ManagerPagination.jsx`.
  - `src/components/common/ConfirmModal.jsx`.

---

## 2. Constitution Compliance Check

1. **API Centralization (Principle I)**:
   - Bổ sung `ADMIN_ACCOUNT_DETAIL` và `ADMIN_ACCOUNT_STATUS` vào `src/constants/apiEndpoints.js`.
   - Cập nhật `src/services/adminService.js` gọi qua 2 constant mới này thông qua Axios instance `src/services/api.js`.
2. **Routing & RBAC (Principle I & III)**:
   - Giữ nguyên `/admin/*`, `/admin/accounts`, `/admin/security-logs` và `<ProtectedRoute allowedRoles={[ROLES.ADMIN]}>` trong `src/routes/AppRoutes.jsx`.
3. **Bounded Change & Verification Gates (Principle IV)**:
   - Chỉ chỉnh sửa trong `velaro-frontend/src/`, không sửa Backend, không phá vỡ context cũ.
   - Bắt buộc pass `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run lint`, và `npm --prefix velaro-frontend run build`.

---

## 3. Adaptive Shell & Visual Architecture

| Thành phần | Desktop (`>= 1024px`) | Mobile & Tablet (`< 1024px`) |
| :--- | :--- | :--- |
| **Shell Navigation** | `AdminSidebar` cố định trái (`w-64` ↔ `w-[76px]`), badge **`Quản trị`**, sub-word **`Men's Accessories`** | `AdminBottomNav` cố định đáy (`Nhân sự`, `Nhật ký` có badge) + nút mở Slide-over `AdminSidebar` Drawer |
| **Topbar** | Sticky (`h-16`), Breadcrumb `Quản trị > <Trang>`, nút Light/Dark, `NotificationBell`, Account menu | Sticky (`h-14`), nút menu Drawer, tiêu đề trang, Light/Dark, Chuông, Avatar |
| **Data View** | Bảng sạch sẽ (`min-w-[720px]`/`min-w-[760px]`) + `ManagerPagination` | **Mobile Card List** (`md:hidden`) đầy đủ thông tin & nút chạm lớn (`>= 44px`) + `ManagerPagination` |
| **Modals & Alerts** | `ManagerModalShell` (`CreateAccountModal`, `EditAccountModal`), `ConfirmModal`, `react-toastify` | Full responsive modal, không còn `alert()` / `window.confirm()` |

---

## 4. Exact File Change Plan

### Phase 1: Endpoints, Service, Navigation & Pure Helpers
1. **`velaro-frontend/src/constants/apiEndpoints.js`** *(modify)*:
   - Thêm:
     - `ADMIN_ACCOUNT_DETAIL: (id) => \`/admin/accounts/\${id}\``
     - `ADMIN_ACCOUNT_STATUS: (id) => \`/admin/accounts/\${id}/status\``
2. **`velaro-frontend/src/services/adminService.js`** *(modify)*:
   - Thay chuỗi ghép thủ công trong `toggleAccountStatus`, `updateInternalAccount`, `deleteInternalAccount` bằng `API_ENDPOINTS.ADMIN_ACCOUNT_STATUS(accountId)` và `API_ENDPOINTS.ADMIN_ACCOUNT_DETAIL(accountId)`.
3. **`velaro-frontend/src/constants/adminNavigation.js`** *(new)*:
   - Export `ADMIN_NAV_ITEMS`:
     - `accounts`: label `"Nhân sự nội bộ"`, shortLabel `"Nhân sự"`, breadcrumb `"Nhân sự nội bộ"`, path `ROUTES.ADMIN_ACCOUNTS`, icon `Users`, badgeKey `"totalAccounts"`.
     - `security-logs`: label `"Nhật ký bảo mật"`, shortLabel `"Nhật ký"`, breadcrumb `"Nhật ký bảo mật"`, path `ROUTES.ADMIN_SECURITY_LOGS`, icon `ShieldCheck`, badgeKey `"failedLogins"`, badgeTone `"rose"`.
   - Export `getAdminNavByPath(pathname)`.
4. **`velaro-frontend/src/utils/adminDashboardHelpers.js`** *(new)*:
   - `getInitials(name)`
   - `getAdminRoleMeta(role)` (Light/Dark badge classes cho `MANAGER` & `STAFF`)
   - `getSecurityActionMeta(action)` (Light/Dark badge classes cho `LOGIN_SUCCESS`, `LOGIN_FAILED`, `CREATE_ACCOUNT`, `REGISTER_SUCCESS`, `TOGGLE_STATUS`)
   - `formatLogTimestamp(ts)`
   - `computeAccountMetrics(accounts)` → `{ total, managers, staffs, active, inactive }`
   - `filterInternalAccounts(accounts, { searchTerm, selectedRole, selectedStatus })`
   - `computeSecurityLogMetrics(logs)` → `{ total, loginSuccess, loginFailed, accountChanges }`
   - `filterSecurityLogs(logs, { searchTerm, selectedAction })` (hỗ trợ nhóm `"ACCOUNT_CHANGES"` cho KPI thứ 4 ngoài các action đơn lẻ)

### Phase 2: Dedicated Admin Workspace Shell
5. **`velaro-frontend/src/components/admin/AdminSidebar.jsx`** *(refactor)*:
   - Đồng bộ thiết kế `ManagerSidebar` / `StaffSidebar`:
     - Crest Velaro + `VELARO` + badge **`Quản trị`** (`whitespace-nowrap`) + sub-word **`Men's Accessories`**.
     - Nhóm `"QUẢN TRỊ HỆ THỐNG"` với 2 mục từ `ADMIN_NAV_ITEMS` và badge live (`totalAccounts`, `failedLogins`).
     - Footer có `"Xem cửa hàng"` (`to={ROUTES.HOME}`) và `"Thu gọn menu"`.
     - Hỗ trợ Desktop sticky collapsible (`w-64` / `w-[76px]`) và Mobile Slide-over Drawer.
6. **`velaro-frontend/src/components/admin/AdminTopbar.jsx`** *(new)*:
   - Tương tự `StaffTopbar`: nút mở Drawer trên `< lg`, breadcrumb `Quản trị > <Active Page>`, nút Light/Dark, `<NotificationBell />`, Account Dropdown (`System Admin`, role pill `"Quản trị hệ thống"`, `"Xem cửa hàng công khai"`, `"Đăng xuất"`).
7. **`velaro-frontend/src/components/admin/AdminBottomNav.jsx`** *(new)*:
   - Hiển thị trên `< lg` (`lg:hidden fixed bottom-0 inset-x-0 z-30`), 2 tab lớn (`Nhân sự`, `Nhật ký`) kèm badge cảnh báo (hiển thị số đăng nhập thất bại ở tab Nhật ký nếu `> 0`) và `pb-[env(safe-area-inset-bottom)]`.
8. **`velaro-frontend/src/layouts/AdminLayout.jsx`** *(refactor)*:
   - Gỡ bỏ `<Navbar />` công khai và bố cục `grid-cols-4`.
   - Quản lý `collapsed` (`localStorage("velaro_admin_sidebar_collapsed")`) và `mobileOpen`.
   - Đọc `accounts` / `logs` từ `useInternalAccounts()` & `useSecurityLogs()` để truyền `badgeCounts` cho `AdminSidebar` & `AdminBottomNav` (kèm fallback fetch nhẹ 1 lần nếu admin mở thẳng route con mà chưa có dữ liệu).
   - Wrapper `<main className="flex-1 w-full max-w-[1600px] mx-auto px-3.5 py-4 pb-24 sm:px-6 lg:px-8 lg:py-6 lg:pb-8">`.

### Phase 3: Internal Accounts Page, Table & Modals
9. **`velaro-frontend/src/pages/admin/InternalAccounts.jsx`** *(refactor)*:
   - Header chuẩn Luxury (`Quản lý Nhân sự nội bộ`, nút `Làm mới`, nút `+ Tạo tài khoản`).
   - 4 KPI cards bấm lọc nhanh (`Tổng nhân sự`, `Quản lý`, `Nhân viên`, `Đang hoạt động`).
   - Search input + Role select + Status select + nút `Đặt lại lọc`.
   - Thay toàn bộ `alert()` bằng `toast.success` / `toast.error`; quản lý `togglingId`, `submittingModal`, `deleteTarget` (`ConfirmModal`).
10. **`velaro-frontend/src/components/admin/InternalAccountsTable.jsx`** *(refactor)*:
    - Desktop Table (`hidden md:block`, `min-w-[720px]`) + Mobile Card List (`md:hidden`).
    - Avatar initials, role badge chuẩn Light/Dark (`getAdminRoleMeta`), switch trạng thái mượt mà (disable khi `togglingId === acc.id`), nút Sửa/Xóa Lucide (`Pencil`, `Trash2`).
    - Tích hợp `<ManagerPagination />` và tự reset trang về `1` khi danh sách `accounts` thay đổi độ dài / lọc (dùng render-time key comparison, không dùng `useEffect` setState).
11. **`velaro-frontend/src/components/admin/CreateAccountModal.jsx`** *(refactor)*:
    - Dùng `ManagerModalShell`, nút hiện/ẩn mật khẩu, select/input chuẩn Light/Dark, inline error banner, nút submit có `Loader2` khi `submitting`.
12. **`velaro-frontend/src/components/admin/EditAccountModal.jsx`** *(refactor)*:
    - Dùng `ManagerModalShell` + inner component `key={account?.id}` để khởi tạo form state sạch sẽ (loại bỏ hoàn toàn cảnh báo `react-hooks/set-state-in-effect`), nút hiện/ẩn mật khẩu, inline error banner, `submitting` state.

### Phase 4: Security Logs Page & Table
13. **`velaro-frontend/src/pages/admin/SecurityLogs.jsx`** *(refactor)*:
    - Header chuẩn Luxury + nút `Làm mới` đồng bộ Light/Dark.
    - 4 KPI cards bấm lọc nhanh (`Tổng bản ghi`, `Đăng nhập thành công`, `Đăng nhập thất bại`, `Thay đổi tài khoản`).
    - Search input (email, chi tiết, IP) + Action select + nút `Đặt lại lọc`.
14. **`velaro-frontend/src/components/admin/SecurityLogsTable.jsx`** *(refactor)*:
    - Desktop Table (`hidden md:block`, `min-w-[760px]`, bỏ `table-fixed` tổng 110%) + Mobile Card List (`md:hidden` hiển thị đầy đủ `details` không cắt cụt).
    - Dùng `getSecurityActionMeta` & `formatLogTimestamp`.
    - Tích hợp `<ManagerPagination />` với render-time page reset.

### Phase 5: Tests & Verification Gates
15. **`velaro-frontend/src/utils/__tests__/adminDashboardHelpers.test.js`** *(new)*:
    - Kiểm thử `computeAccountMetrics`, `filterInternalAccounts`, `computeSecurityLogMetrics`, `filterSecurityLogs` (kể cả `ACCOUNT_CHANGES`), `getInitials`.

---

## 5. Verification Plan

1. **Unit Tests**: `npm --prefix velaro-frontend test` (Vitest pass 100%).
2. **ESLint**: `npm --prefix velaro-frontend run lint` (`0 errors`, kiểm tra file Admin có `0` warnings).
3. **Production Build**: `npm --prefix velaro-frontend run build` (exit code `0`).
4. **Source Compliance Check**: Xác nhận 0 `alert(`, 0 `window.confirm(` trong module Admin.
