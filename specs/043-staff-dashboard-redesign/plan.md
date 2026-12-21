# Implementation Plan: Velaro Staff Operations Dashboard & Mobile-First Workspace

**Branch**: `043-staff-dashboard-redesign` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)  
**Scope**: Frontend-only (`velaro-frontend/src/`) — Giữ nguyên Backend API, DTO, Database và phân quyền RBAC hiện tại.

---

## 1. Technical Context & Existing Infrastructure

- **Frontend Stack**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios (`src/services/api.js`), Lucide React, React Toastify, Vitest.
- **Theme & Auth**:
  - `src/context/ThemeContext.jsx` (`theme`, `toggleTheme`, Light `#FBF9F5` / Dark `#111111`, accent `#A77D45` / `#CCA43B`).
  - `src/context/AuthContext.jsx` (`user`, `logout`).
  - `src/components/notification/NotificationBell.jsx`.
- **Reusable Existing Components & Hooks**:
  - `src/components/manager/ManagerPagination.jsx`: Có thể tái sử dụng cho phân trang Đơn hàng & Trả hàng.
  - `src/components/manager/ReturnRejectModal.jsx`: Tái sử dụng trực tiếp để thay thế `window.prompt()` khi từ chối trả hàng.
  - `src/components/common/ConfirmModal.jsx`: Tái sử dụng để xác nhận trước khi hủy đơn hàng.
  - `src/hooks/useChatWindow.js`: Giữ nguyên logic cửa sổ tin nhắn & nút `"Xem tin nhắn cũ hơn"` cho Support Inbox.

---

## 2. Constitution Compliance Check

1. **API Centralization (Principle I)**:
   - Bổ sung đầy đủ các endpoint còn thiếu cho luồng Staff vào `velaro-frontend/src/constants/apiEndpoints.js`.
   - Loại bỏ 100% lệnh `fetch()` thô trong `src/pages/staff/Dashboard.jsx`, chuyển toàn bộ sang Axios instance `src/services/api.js` qua `orderService`, `shipmentService`, `supportService`, `returnService`.
   - Không hardcode URL Backend; tận dụng `VITE_API_BASE_URL` đã cấu hình trong `api.js`.
2. **Routing & RBAC (Principle I & III)**:
   - Khai báo route giữ nguyên trong `src/constants/routes.js` (`STAFF_DASHBOARD`, `STAFF_ORDERS`, `STAFF_SUPPORT`, `STAFF_RETURNS`).
   - Trong `src/routes/AppRoutes.jsx`, bọc toàn bộ `/staff/*` trong `StaffLayout` nhưng giữ nguyên ma trận quyền:
     - `/staff/dashboard`, `/staff/orders`, `/staff/returns` → `[ROLES.STAFF]`.
     - `/staff/support` → `[ROLES.STAFF, ROLES.MANAGER, ROLES.ADMIN]`.
3. **Payment Compliance (Principle II)**:
   - Gỡ bỏ tùy chọn lọc `MoMo` khỏi bộ lọc phương thức thanh toán ở màn hình Đơn hàng; chỉ giữ `VNPAY`, `COD`, `SePay`.
4. **Bounded Change & Verification Gates (Principle IV)**:
   - Không chỉnh sửa Backend; không thay đổi các trang Manager/Admin/Customer.
   - Bắt buộc pass `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build`.

---

## 3. Design System & Responsive Layout Architecture

| Vùng giao diện | Desktop (`>= 1024px`) | Mobile & Tablet (`< 1024px`) |
| :--- | :--- | :--- |
| **Shell Navigation** | `StaffSidebar` cố định trái (`w-64` / thu gọn `w-[76px]`), badge `STAFF` viền vàng | **Bottom Tab Bar** cố định đáy (4 tab có badge đếm) + nút menu mở `StaffSidebar` Slide-over Drawer |
| **Topbar** | Sticky (`h-16`), Breadcrumb `Tác nghiệp / <Mục>`, nút Light/Dark, `NotificationBell`, Account menu | Sticky (`h-14`–`h-16`), Hamburger trigger, Tên mục, Light/Dark, Chuông, Avatar |
| **Detail Panel (Orders / Returns)** | **Slide-over Drawer** trượt từ bên phải (`max-w-[520px]`), không co hẹp bảng chính | **Full-screen / Bottom Sheet** (`100dvh` hoặc `92dvh`) với header & action footer dính cố định |
| **Data List (Orders / Returns)** | Bảng gọn có cột Khách hàng & nút **Thao tác nhanh 1 chạm** | **Card List** (`md:hidden`) với vùng chạm >= `44px`, badge rõ ràng, nút xử lý 1 chạm |
| **Support Inbox** | 2 cột song song (Danh sách ticket trái + Khung chat phải) | **Master → Detail 2 màn hình** (`< lg`): Danh sách full-width → Chọn ticket mở toàn màn hình chat có nút `← Danh sách` |

---

## 4. Exact File Change Plan

### Phase 1: API Endpoints, Axios Services & Pure Helpers
1. **`velaro-frontend/src/constants/apiEndpoints.js`** *(modify)*:
   - Bổ sung:
     - `ORDER_UPDATE_STATUS: (id) => \`/orders/\${id}/status\``
     - `SHIPMENT_PUSH_GHN: (orderId) => \`/shipment/push-to-ghn/\${orderId}\``
     - `SUPPORT_TICKET_STATUS: (id) => \`/support/tickets/\${id}/status\``
     - `STAFF_RETURN_APPROVE: (id) => \`/staff/returns/\${id}/approve\``
     - `STAFF_RETURN_REJECT: (id) => \`/staff/returns/\${id}/reject\``
     - `STAFF_RETURN_MARK_RETURNING: (id) => \`/staff/returns/\${id}/returning\``
     - `STAFF_RETURN_MARK_RECEIVED: (id) => \`/staff/returns/\${id}/received\``
2. **`velaro-frontend/src/services/orderService.js`** *(modify)*:
   - Thêm `updateStatus(orderId, status)` gọi `api.put(API_ENDPOINTS.ORDER_UPDATE_STATUS(orderId), { status })`.
3. **`velaro-frontend/src/services/shipmentService.js`** *(modify)*:
   - Thêm `pushToGhn(orderId)` gọi `api.post(API_ENDPOINTS.SHIPMENT_PUSH_GHN(orderId))`.
4. **`velaro-frontend/src/services/supportService.js`** *(modify)*:
   - Thêm `getAllTickets()`, `getTicketDetail(id)`, `replyTicket(id, payload)`, `updateTicketStatus(id, status)`.
5. **`velaro-frontend/src/services/returnService.js`** *(modify)*:
   - Bổ sung `getStaffReturns(status)` (truyền query `?status=...` nếu `status !== "all"`), `approveReturn(id)`, `rejectReturn(id, rejectReason)`, `markReturning(id)`, `markReceived(id)` dùng Axios `api`.
6. **`velaro-frontend/src/utils/staffDashboardHelpers.js`** *(new)*:
   - Định nghĩa hàm thuần:
     - `getOrderStatusMeta(status)`, `getTicketStatusMeta(status)`, `getReturnStatusMeta(status)` (đồng bộ palette Light/Dark).
     - `formatVND(price)`, `formatDateTime(dt)`.
     - `isOrderReadyToConfirm(order)` (`["pending", "paid"]`).
     - `isOrderReadyToPushGhn(order)` (`["confirmed", "processing"]` và `!order?.trackingCode`).
     - `computeStaffShiftMetrics({ orders, tickets, returns })` trả về `{ totalOrders, pendingConfirmCount, readyForGhnCount, shippingCount, openTicketsCount, pendingReturnsCount, urgentOrders, unassignedTickets, pendingReturnItems }`.
     - `filterStaffOrders(orders, filters)` và `filterStaffTickets(tickets, filters)` và `filterStaffReturns(returns, filters)` (hỗ trợ cả `ready_ghn` preset từ Overview).

### Phase 2: Staff Shell, Navigation, Context & Shared Slide-Over
7. **`velaro-frontend/src/constants/staffNavigation.js`** *(new)*:
   - Khai báo `STAFF_NAV_ITEMS` (4 mục: `Tổng quan` `/staff/dashboard`, `Đơn hàng` `/staff/orders`, `Hỗ trợ` `/staff/support`, `Trả hàng` `/staff/returns`) kèm `icon`, `badgeKey`, `badgeTone`, `shortLabel` (cho Bottom Tab Bar) và `getStaffNavByPath(pathname)`.
8. **`velaro-frontend/src/context/StaffShellContext.jsx`** *(new)*:
   - Quản lý `badgeCounts` (`ordersTodo`, `openTickets`, `pendingReturns`) + `setBadgeCounts` + `refreshShellBadges` để giữ badge Sidebar & Bottom Tab Bar luôn cập nhật đồng bộ.
9. **`velaro-frontend/src/components/staff/StaffSidebar.jsx`** *(new)*:
   - Tái sử dụng pattern `ManagerSidebar.jsx`: logo crest + `VELARO` + pill `STAFF` vàng đồng, menu gọn, active left indicator `accentGold`, link `"Xem cửa hàng"`, nút thu gọn menu, hỗ trợ Mobile Slide-over Drawer.
10. **`velaro-frontend/src/components/staff/StaffTopbar.jsx`** *(new)*:
    - Sticky header: nút mở menu mobile (`< lg`), breadcrumb `Tác nghiệp > <Active Label>`, nút Light/Dark mode (`useTheme`), `<NotificationBell />`, Account menu (`useAuth` + `Đăng xuất`).
11. **`velaro-frontend/src/components/staff/StaffBottomNav.jsx`** *(new)*:
    - Hiển thị trên `< lg` (`lg:hidden fixed bottom-0 inset-x-0 z-30`), 4 nút lớn cân đối, badge số đếm màu đỏ/amber, hỗ trợ `pb-[env(safe-area-inset-bottom)]`.
12. **`velaro-frontend/src/layouts/StaffLayout.jsx`** *(new)*:
    - Bọc `StaffShellProvider`, `StaffSidebar` (lưu `velaro_staff_sidebar_collapsed`), `StaffTopbar`, `<main className="flex-1 w-full max-w-[1600px] mx-auto px-3.5 py-4 pb-24 sm:px-6 lg:px-8 lg:py-6 lg:pb-8">`, và `StaffBottomNav`.
13. **`velaro-frontend/src/components/staff/StaffSlideOver.jsx`** *(new)*:
    - Component Drawer trượt chuẩn dùng chung cho chi tiết Đơn hàng & chi tiết Trả hàng: Desktop trượt từ bên phải (`max-w-lg`), Mobile trượt từ dưới / full height (`rounded-t-2xl sm:rounded-none`), có `header`, scrollable `body`, và sticky `footer`, hỗ trợ đóng bằng `ESC` hoặc click nền mờ.
14. **`velaro-frontend/src/routes/AppRoutes.jsx`** *(modify)*:
    - Lazy-load `StaffLayout`.
    - Cấu trúc route `/staff`:
      - `/staff` → `<Navigate to="/staff/dashboard" replace />`
      - `/staff/dashboard`, `/staff/orders`, `/staff/returns` → `<ProtectedRoute allowedRoles={[ROLES.STAFF]}><StaffLayout><StaffDashboard /></StaffLayout></ProtectedRoute>`
      - `/staff/support` → `<ProtectedRoute allowedRoles={[ROLES.STAFF, ROLES.MANAGER, ROLES.ADMIN]}><StaffLayout><StaffDashboard /></StaffLayout></ProtectedRoute>`

### Phase 3–6: Modular Staff Views & Coordinator Refactor
15. **`velaro-frontend/src/components/staff/StaffOverviewView.jsx`** *(new)*:
    - Header (`Tổng quan ca làm`, timestamp cập nhật, nút `Làm mới`).
    - Dải `Cần xử lý ngay` (clickable pills nhảy thẳng sang `/staff/orders`, `/staff/support`, `/staff/returns` kèm query/filter).
    - 4 thẻ KPI tác nghiệp bấm được: `Chờ xác nhận`, `Chờ giao GHN`, `Đang giao hàng`, `Hỗ trợ & Trả hàng`.
    - 2 khối hàng đợi: *Đơn hàng cần xử lý ngay* (kèm nút 1 chạm `Xác nhận` / `Đẩy GHN` và mở chi tiết) & *Ticket chưa nhận + Trả hàng chờ duyệt*.
16. **`velaro-frontend/src/components/staff/StaffOrdersView.jsx`** *(new)*:
    - Status tabs có badge đếm số trực tiếp (`Tất cả`, `Chờ xác nhận`, `Đã thanh toán`, `Chờ giao GHN`, `Đang giao`, `Hoàn thành`, `Đã hủy`).
    - Thanh tìm kiếm + Preset ngày + Thanh toán (`VNPAY`, `COD`, `SePay`) + Sắp xếp; trên `< md` nút `Lọc` mở Bottom Sheet bộ lọc.
    - Desktop Table (`hidden md:block`) có cột `Khách hàng` và cột `Thao tác nhanh` (`Xác nhận` / `Đẩy GHN` / `Chi tiết`); Mobile Card List (`md:hidden`) với nút thao tác nhanh chạm lớn.
    - Tích hợp `ManagerPagination` cho phân trang.
    - Drawer chi tiết đơn hàng dùng `StaffSlideOver` + Stepper 4 bước + danh sách món đóng gói + hành động chuyển trạng thái & `ConfirmModal` khi hủy đơn.
17. **`velaro-frontend/src/components/staff/StaffSupportView.jsx`** *(new)*:
    - Thanh tìm kiếm + chip lọc (`Tất cả`, `Đang mở`, `Đang xử lý`, `Khách vãng lai`, `Đã đóng`).
    - Responsive Helpdesk: Desktop 2 cột; Mobile (`< lg`) chuyển đổi mượt giữa màn hình Danh sách (`!selectedTicketId`) và màn hình Hội thoại (`selectedTicketId`) có nút `← Danh sách`.
    - Giữ nguyên `useChatWindow`, tải ảnh đính kèm, polling 5 giây và deep-link `?ticketId` / `?ticketTitle`.
18. **`velaro-frontend/src/components/staff/StaffReturnsView.jsx`** *(new)*:
    - Status tabs có số đếm + tìm kiếm theo mã đơn / lý do.
    - Desktop Table (`hidden md:block`) + Mobile Card List (`md:hidden`) + phân trang.
    - Drawer chi tiết dùng `StaffSlideOver` với Stepper luồng trả hàng, nút duyệt / đang hoàn trả / đã nhận kho và tích hợp **`ReturnRejectModal`** thay `window.prompt()`.
19. **`velaro-frontend/src/pages/staff/Dashboard.jsx`** *(refactor)*:
    - Gọn nhẹ (~200–300 dòng), đóng vai trò Coordinator: đọc route hiện tại (`/staff/dashboard`, `/staff/orders`, `/staff/support`, `/staff/returns`) và query params (filter truyền từ Overview/Notification), tải & đồng bộ state (`orders`, `tickets`, `returns`), cập nhật `StaffShellContext`, xử lý các action API qua service + `toast` (`react-toastify`), và render view tương ứng.

### Phase 7: Automated Tests & Verification Gates
20. **`velaro-frontend/src/utils/__tests__/staffDashboardHelpers.test.js`** *(new)*:
    - Kiểm thử unit cho `computeStaffShiftMetrics`, `isOrderReadyToConfirm`, `isOrderReadyToPushGhn`, `filterStaffOrders` (bao gồm filter `ready_ghn`, search SĐT/mã đơn, date presets), `filterStaffTickets`, `filterStaffReturns`.

---

## 5. Verification Plan

1. **Automated Tests**: `npm --prefix velaro-frontend test` (Vitest phải pass 100%).
2. **Lint Check**: `npm --prefix velaro-frontend run lint` (`0 errors`).
3. **Production Build**: `npm --prefix velaro-frontend run build` (exit code `0`).
4. **Source Compliance Grep**: Xác nhận không còn `fetch(`, `window.prompt`, `window.alert`, hay `momo` trong `src/pages/staff/` và `src/components/staff/`.
