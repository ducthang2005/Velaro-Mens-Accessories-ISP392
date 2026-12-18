# Implementation Plan: Velaro Manager Dashboard & Unified Adaptive Light/Dark Workspace Shell

**Branch**: `040-manager-dashboard-shell-redesign` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

---

## 1. Technical Context

- **Framework & Tooling**: React 19, Vite 8, Tailwind CSS v4 (`@custom-variant dark (&:where(.dark, .dark *));`), React Router v7, Recharts 3.8, Lucide React, React Toastify, Vitest.
- **Theme Infrastructure**: `velaro-frontend/src/context/ThemeContext.jsx` quản lý state `"light"` / `"dark"`, toggle class `.dark` trên `document.documentElement` và lưu `localStorage("theme")`.
- **Auth & Notification Infrastructure**: `AuthContext.jsx` (`user`, `logout`) và `NotificationContext.jsx` + `<NotificationBell />`.
- **Data Services**: `productService`, `orderService`, `userService`, `inventoryService`, `returnService` (bổ sung `getAllStaffReturns()` qua `api.js`).

---

## 2. Constitution Compliance Check

- **API Centralization**: Mọi URI mới (`STAFF_RETURNS: "/staff/returns"`) khai báo tại `src/constants/apiEndpoints.js` và gọi qua Axios instance `src/services/api.js`. Không hardcode URL backend.
- **Routing & RBAC**: Toàn bộ 12 route `/manager/*` giữ nguyên URI trong `src/constants/routes.js` và giữ nguyên `<ProtectedRoute allowedRoles={[ROLES.MANAGER]}>` trong `src/routes/AppRoutes.jsx`.
- **Bounded Change**: Chỉ chỉnh sửa frontend (`velaro-frontend/`), không sửa backend, không xóa hoặc làm sai lệch nghiệp vụ CRUD/modal/phân trang của 11 sub-page cũ.
- **Verification Gates**: Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build`.

---

## 3. Adaptive Theme & Design System Tokens (Option 1 + Option 2 + Light-First Adaptive Sidebar)

| Thành phần | Light Mode (Mặc định) | Dark Mode |
| :--- | :--- | :--- |
| **Main Canvas** | `#FBF9F5` (`bg-primary`) | `#111111` (`bg-primary`) |
| **Sidebar Surface** | `#FFFFFF` (`bg-white`) + viền phải `#DED8CE` | `#141414` (`dark:bg-[#141414]`) + viền phải `#262626` |
| **Sidebar Active Item** | Nền `#F4EFE7`, thanh trái `#A77D45`, chữ `#25282B` | Nền `#22201D`, thanh trái `#CCA43B`, chữ `#FFFFFF` |
| **Sidebar Hover Item** | Nền `#FBF9F5`, chữ `#25282B` | Nền `#1C1C1C`, chữ `#F3F4F6` |
| **Topbar Surface** | `#FFFFFF/95` (`backdrop-blur-md`) + viền dưới `#DED8CE` | `#141414/95` + viền dưới `#262626` |
| **Dashboard & Subpage Cards** | `#FFFFFF` (`bg-white dark:bg-[#1A1A1A]`) + viền `border-borderColor` | `#1A1A1A` + viền `#262626` |
| **Accent Luxury Gold** | `#A77D45` (`text-accentGold`) | `#CCA43B` (`text-accentGold`) |
| **Typography Numbers** | `tabular-nums` cho toàn bộ KPI, giá tiền, số lượng | `tabular-nums` |

---

## 4. Architecture & File Change Plan

### Phase A: Foundations, Endpoints & Analytics Utilities
1. **`velaro-frontend/src/constants/apiEndpoints.js`** *(modify)*:
   - Thêm `STAFF_RETURNS: "/staff/returns"`.
2. **`velaro-frontend/src/services/returnService.js`** *(modify)*:
   - Import `api` từ `./api` và `API_ENDPOINTS` từ `../constants/apiEndpoints`.
   - Thêm `getAllStaffReturns: async () => { const { data } = await api.get(API_ENDPOINTS.STAFF_RETURNS); return data; }`.
3. **`velaro-frontend/src/constants/managerNavigation.js`** *(new)*:
   - Export `MANAGER_NAV_GROUPS` (4 nhóm: `TỔNG QUAN`, `BÁN HÀNG`, `SẢN PHẨM & KHO`, `KHÁCH & MARKETING`) với `id`, `label`, `breadcrumb`, `path` (lấy từ `ROUTES`), `iconName`/Lucide component, `badgeKey` (`pendingOrders`, `pendingReturns`, `lowStockCount`), và `keywords` phục vụ Quick Search `Ctrl+K`.
   - Export helper `getManagerNavByPath(pathname)` và `MANAGER_NAV_ITEMS`.
4. **`velaro-frontend/src/utils/managerDashboardAnalytics.js`** *(new)*:
   - `parseDateValue(dt)`: Hỗ trợ cả ISO string và mảng `[year, month, day, hour, minute, second]` của Jackson/Spring Boot.
   - `filterOrdersByRange(orders, range, now)`: Lọc đơn theo `"7d"` | `"30d"` | `"year"` và kỳ liền trước (`prevOrders`) để tính delta chính xác.
   - `computeDashboardMetrics({ orders, prevOrders, users, products, returns, inventories, range, now })`: Tính `totalRevenue`, `revenueDeltaPct`, `validOrdersCount`, `ordersDeltaPct`, `completedOrdersCount`, `pendingOrdersCount`, `aov`, `aovDeltaPct`, `totalUsers`, `newUsersCount`, `pendingReturnsCount`, `lowStockCount`, `sparkline`.
   - `buildChartSeries(orders, range, now)`: Trả về chuỗi điểm cho Recharts (`name`, `label`, `revenue`, `previous`, `ordersCount`) theo ngày (`7d`, `30d`) hoặc 12 tháng `T1..T12` (`year`, kèm `previous` năm trước).
   - `buildTopCategories(products, maxItems = 5)`: Trả về Top 5 danh mục + `"Danh mục khác (N)"` kèm `count`, `percent`, và palette màu Luxury Champagne-Charcoal-Taupe.
   - `getRecentOrders(orders, limit = 5)` và `getLowStockItems(inventories, threshold = 5, limit = 5)`.
5. **`velaro-frontend/src/utils/__tests__/managerDashboardAnalytics.test.js`** *(new)*:
   - Kiểm thử các hàm tính AOV, delta dương/âm/zero, parsing mảng ngày Spring Boot, chart series `7d`/`30d`/`year`, gom nhóm Top 5 danh mục + Khác, sắp xếp `getLowStockItems` và `getRecentOrders`.

### Phase B: Unified Adaptive Manager Shell (All 12 Pages)
6. **`velaro-frontend/src/components/manager/ManagerSidebar.jsx`** *(new)*:
   - Sidebar cố định bên trái trên desktop (`lg:sticky lg:top-0 lg:h-screen`), hỗ trợ collapse (`w-64` ↔ `w-[76px]`) + mobile drawer overlay khi `< lg`.
   - Logo crest Velaro + wordmark `"VELARO"` + huy hiệu `"MANAGER"`.
   - 4 nhóm điều hướng dùng `MANAGER_NAV_GROUPS`, hỗ trợ badge đếm live (`pendingOrders`, `pendingReturns`, `lowStockCount`) và tooltip khi ở trạng thái thu gọn.
   - Footer có nút thu gọn/mở rộng (`PanelLeftClose` / `PanelLeftOpen`) và liên kết `"Xem cửa hàng ↗"` (`to={ROUTES.HOME}`).
7. **`velaro-frontend/src/components/manager/ManagerTopbar.jsx`** *(new)*:
   - Mobile hamburger trigger (`Menu`), Breadcrumb động (`Quản trị / <Tên trang>`).
   - Quick Command Search (`Ctrl+K` / `Cmd+K` listener + modal popover): Lọc nhanh 12 trang Manager theo tên hoặc từ khóa tiếng Việt/không dấu và điều hướng ngay khi chọn.
   - **Nút chuyển Dark/Light Mode**: Gọi `toggleTheme()` từ `useTheme()`, hiển thị `Sun` (khi đang Dark) / `Moon` (khi đang Light) với `aria-label` và style tinh tế.
   - `<NotificationBell />`.
   - Manager Account Dropdown (`useAuth`): Avatar/initials, `fullName`, role pill `Quản lý`, link `"Về cửa hàng"`, nút `"Đăng xuất"` (`logout()` + navigate `/login`).
8. **`velaro-frontend/src/layouts/ManagerLayout.jsx`** *(new)*:
   - Quản lý state `isSidebarCollapsed` (lưu `localStorage("velaro_manager_sidebar_collapsed")`), `isMobileSidebarOpen`, và `badgeCounts` (`pendingOrders`, `pendingReturns`, `lowStockCount`).
   - Tự động fetch nhẹ số badge nền lần đầu khi vào bất kỳ route `/manager/*` nào (nhờ đó dù Manager mở thẳng `/manager/orders` hay `/manager/products` thì badge Sidebar vẫn có số ngay), và cho phép `Dashboard.jsx` cập nhật đồng bộ qua React Context (`useManagerShell()`) để không fetch trùng thừa khi đang ở tab Tổng quan.
9. **`velaro-frontend/src/routes/AppRoutes.jsx`** *(modify)*:
   - Lazy-load `ManagerLayout`.
   - Bọc cả 12 route `/manager/*` bằng `<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><ManagerLayout><ManagerDashboard /></ManagerLayout></ProtectedRoute>`.

### Phase C: Executive Overview Dashboard & Sub-page Shell Polish
10. **`velaro-frontend/src/components/manager/dashboard/`** *(new directory)*:
    - `ActionNeededStrip.jsx`: Dải `"Cần xử lý ngay"` gồm 3 pill điều hướng nhanh tới `/manager/orders`, `/manager/returns`, `/manager/inventory`.
    - `KpiCardsRow.jsx`: 4 KPI Card (`Doanh thu thuần`, `Đơn hàng hợp lệ`, `Giá trị đơn TB (AOV)`, `Khách hàng`) kèm sparkline SVG nhỏ, icon xu hướng đúng chiều, skeleton loading.
    - `RevenueOrdersChart.jsx`: `ComposedChart` (Recharts) kết hợp `Bar` (số đơn hàng) + `Area` (doanh thu gradient vàng đồng), toggle `"Doanh thu & Đơn"` / `"So sánh năm trước"`, Y-axis format `tr`/`k`, domain đỉnh `[(max) => Math.ceil(max * 1.15)]` chống cắt ngọn.
    - `CategoryBreakdownCard.jsx`: Ranked horizontal bars cho Top 5 danh mục + Khác, hiển thị tên danh mục, số sản phẩm và tỷ lệ `%`, kèm tóm tắt `Tổng sản phẩm` & `Danh mục hiện có`.
    - `RecentOrdersCard.jsx`: Bảng 5 đơn gần nhất với badge từ `ORDER_STATUS_META` (`src/constants/orderStatus.js`) và link `"Xem tất cả →"`.
    - `InventorySpotlightCard.jsx`: Widget 2 tab `"Sắp hết hàng"` / `"Sản phẩm nổi bật"` hiển thị ảnh thumbnail, tên, SKU/danh mục, badge tồn kho hoặc trạng thái.
11. **`velaro-frontend/src/pages/manager/Dashboard.jsx`** *(modify)*:
    - Gỡ bỏ card sidebar cũ và tiêu đề cũ bị cắt; sử dụng `useManagerShell()` để đồng bộ badge.
    - Render phần Tổng quan bằng bộ 6 widget mới + bộ lọc `7 ngày` / `30 ngày` / `Năm nay`, nút `Làm mới`, và CTA `+ Thêm sản phẩm` (navigate `/manager/products?action=create` hoặc `/manager/products`).
    - Giữ nguyên cơ chế mount/hiển thị 11 sub-page (`ProductList`, `CategoryList`, `ComboManagePage`, `OrderList`, `ReturnManagement`, `ShipmentPage`, `CustomerList`, `BrandListPage`, `VoucherManagePage`, `InventoryPage`, `NotificationCampaignPage`) trong container card sáng/tối hài hòa với Shell mới.
12. **`velaro-frontend/src/pages/manager/ProductList.jsx`** & **`velaro-frontend/src/pages/manager/OrderList.jsx`** *(light polish)*:
    - `OrderList.jsx`: Thay `absolute left-[60%]` ở dòng `"Tổng số: X đơn hàng"` thành flexbox gọn gàng để không lệch/đè khi Sidebar thu gọn hoặc mở rộng.
    - `ProductList.jsx`: Nếu nhận query `?action=create` từ nút CTA `"+ Thêm sản phẩm"` trên Tổng quan thì tự mở modal tạo sản phẩm (nếu an toàn, không ảnh hưởng flow cũ).

---

## 5. Verification Plan

1. **Automated Checks**:
   - `npm --prefix velaro-frontend run lint` -> `0 errors`
   - `npm --prefix velaro-frontend test` -> Tất cả test cũ + `managerDashboardAnalytics.test.js` pass 100%.
   - `npm --prefix velaro-frontend run build` -> Exit code `0`.
2. **Functional & Visual Checklist (Light & Dark Mode)**:
   - Kiểm tra Sidebar ở Light mode (nền trắng sáng, viền ấm) và khi bấm nút Dark/Light trên Topbar (Sidebar chuyển mượt sang `#141414`, nội dung sang `#111111`/`#1A1A1A`).
   - Kiểm tra cả 12 route `/manager/*` đều nằm trong Shell mới, breadcrumb & active menu highlight chính xác.
   - Kiểm tra shortcut `Ctrl+K` tìm kiếm và điều hướng nhanh giữa 12 trang.
   - Kiểm tra responsive mobile drawer (`< 1024px`) và desktop sidebar collapse (`>= 1024px`).
