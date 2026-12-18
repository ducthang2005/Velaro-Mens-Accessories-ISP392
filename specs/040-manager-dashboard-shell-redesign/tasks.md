# Tasks: Velaro Manager Dashboard & Unified Adaptive Light/Dark Workspace Shell

**Input**: Design documents from `specs/040-manager-dashboard-shell-redesign/`  
**Prerequisites**: `spec.md`, `plan.md`  
**Scope**: Frontend-only (`velaro-frontend/`)

---

## Phase 1: Setup & Foundations

- [x] [T001] [P] Bổ sung `STAFF_RETURNS: "/staff/returns"` vào `velaro-frontend/src/constants/apiEndpoints.js` và thêm `getAllStaffReturns()` vào `velaro-frontend/src/services/returnService.js` qua Axios `api` tập trung.
- [x] [T002] [P] Tạo `velaro-frontend/src/constants/managerNavigation.js` khai báo 4 nhóm điều hướng (`TỔNG QUAN`, `BÁN HÀNG`, `SẢN PHẨM & KHO`, `KHÁCH & MARKETING`), icon, breadcrumb, badgeKey và keywords cho toàn bộ 12 trang Manager.
- [x] [T003] [P] Tạo `velaro-frontend/src/utils/managerDashboardAnalytics.js` (lọc theo kỳ `7d`/`30d`/`year`, tính 4 KPI + AOV + delta, dựng chuỗi biểu đồ doanh thu & đơn hàng kèm so sánh năm trước, Top 5 danh mục + Khác, đơn hàng gần đây, tồn kho thấp) kèm unit test tại `velaro-frontend/src/utils/__tests__/managerDashboardAnalytics.test.js`.

---

## Phase 2: Unified Adaptive Manager Shell (US1 & US2)

- [x] [T004] [US1] Tạo `velaro-frontend/src/components/manager/ManagerSidebar.jsx` với giao diện **nền sáng mặc định ở Light mode và tự động thích ứng nền tối obsidian ở Dark mode**, chia 4 nhóm nghiệp vụ, hỗ trợ thu gọn desktop (`w-64` ↔ `w-[76px]`), mobile drawer, badge đếm trực tiếp và link `"Xem cửa hàng ↗"`.
- [x] [T005] [US2] Tạo `velaro-frontend/src/components/manager/ManagerTopbar.jsx` gồm nút mở mobile sidebar, Breadcrumb động theo 12 trang, Quick Command Search (`Ctrl+K`) nhảy nhanh giữa 12 module Manager, **nút chuyển Dark/Light mode (`useTheme`)**, `<NotificationBell />`, và menu tài khoản Manager (`useAuth`).
- [x] [T006] [US1/US2] Tạo `velaro-frontend/src/layouts/ManagerLayout.jsx` (quản lý shell context, trạng thái thu gọn sidebar và fetch/đồng bộ badge đếm nền) và cập nhật `velaro-frontend/src/routes/AppRoutes.jsx` để toàn bộ 12 route `/manager/*` sử dụng `<ManagerLayout>` thay `<MainLayout>` với RBAC giữ nguyên.

---

## Phase 3: Executive Overview Dashboard Widgets (US3)

- [x] [T007] [US3] Tạo `velaro-frontend/src/components/manager/dashboard/ActionNeededStrip.jsx` (dải `"Cần xử lý ngay"`) và `velaro-frontend/src/components/manager/dashboard/KpiCardsRow.jsx` (4 thẻ KPI gồm Doanh thu thuần, Đơn hàng hợp lệ, Giá trị đơn TB - AOV, Khách hàng kèm icon xu hướng đúng chiều, mini sparkline và skeleton loading).
- [x] [T008] [US3] Tạo `velaro-frontend/src/components/manager/dashboard/RevenueOrdersChart.jsx` (`ComposedChart` Recharts vẽ cột số đơn + đường area vàng đồng doanh thu, chuyển đổi `"Doanh thu & Đơn"` / `"So sánh năm trước"`, trục Y định dạng `tr`/`k` kèm khoảng đệm đỉnh chống cắt ngọn) và `velaro-frontend/src/components/manager/dashboard/CategoryBreakdownCard.jsx` (Top 5 danh mục + Khác dạng thanh xếp hạng).
- [x] [T009] [US3] Tạo `velaro-frontend/src/components/manager/dashboard/RecentOrdersCard.jsx` (5 đơn gần nhất với badge trạng thái `ORDER_STATUS_META`) và `velaro-frontend/src/components/manager/dashboard/InventorySpotlightCard.jsx` (2 tab `"Sắp hết hàng"` / `"Sản phẩm nổi bật"`).
- [x] [T010] [US3] Tái cấu trúc `velaro-frontend/src/pages/manager/Dashboard.jsx` tích hợp bộ lọc thời gian (`7 ngày` | `30 ngày` | `Năm nay`), CTA `"+ Thêm sản phẩm"`, nút `"Làm mới"`, đồng bộ badge với `ManagerLayout`, và bọc gọn 11 sub-page trong surface card thích ứng Light/Dark.

---

## Phase 4: Sub-Pages Shell Compatibility & Verification (US4)

- [x] [T011] [US4] Rà soát và tinh chỉnh tương thích layout cho 11 sub-page Manager trong Shell mới: khắc phục vị trí bộ đếm `absolute left-[60%]` trong 10 trang bảng (`OrderList.jsx`, `ProductList.jsx`, `BrandListPage.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`, `CustomerList.jsx`, `InventoryPage.jsx`, `ReturnManagement.jsx`, `ShipmentPage.jsx`, `VoucherManagePage.jsx`) và hỗ trợ mở nhanh modal tạo mới qua `?action=create` tại `velaro-frontend/src/pages/manager/ProductList.jsx`.
- [x] [T012] [VERIFY] Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build`; kiểm tra không có lỗi lint/test/build và đánh dấu hoàn tất `[x]`.
