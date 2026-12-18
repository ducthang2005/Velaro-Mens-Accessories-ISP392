# Tasks: Velaro Staff Operations Dashboard & Mobile-First Workspace

**Input**: Design documents from `specs/043-staff-dashboard-redesign/`  
**Prerequisites**: `spec.md`, `plan.md`  
**Scope**: Frontend-only (`velaro-frontend/src/`) — Giữ nguyên Backend API, DTO và phân quyền RBAC hiện tại.

---

## Phase 1: API Endpoints, Axios Services & Pure Helpers

- [x] [T001] [P] [Foundational] Bổ sung các URI endpoint cho Staff (`ORDER_UPDATE_STATUS`, `SHIPMENT_PUSH_GHN`, `SUPPORT_TICKET_STATUS`, `STAFF_RETURN_APPROVE`, `STAFF_RETURN_REJECT`, `STAFF_RETURN_MARK_RETURNING`, `STAFF_RETURN_MARK_RECEIVED`) vào `velaro-frontend/src/constants/apiEndpoints.js` và bổ sung các hàm gọi API qua Axios (`api.js`) trong `orderService.js`, `shipmentService.js`, `supportService.js`, `returnService.js`.
- [x] [T002] [P] [Foundational] Tạo `velaro-frontend/src/utils/staffDashboardHelpers.js` chứa các hàm thuần: ánh xạ trạng thái đơn hàng / ticket / trả hàng (Light & Dark), định dạng tiền tệ & thời gian, kiểm tra điều kiện 1 chạm (`isOrderReadyToConfirm`, `isOrderReadyToPushGhn`), tính chỉ số ca làm (`computeStaffShiftMetrics`) và bộ lọc danh sách (`filterStaffOrders`, `filterStaffTickets`, `filterStaffReturns`).

---

## Phase 2: Staff Shell, Navigation, Context & Shared Slide-Over

- [x] [T003] [P] [US1] Tạo `velaro-frontend/src/constants/staffNavigation.js` (4 mục: Tổng quan, Đơn hàng, Hỗ trợ, Trả hàng + `getStaffNavByPath`) và `velaro-frontend/src/context/StaffShellContext.jsx` quản lý badge đếm real-time.
- [x] [T004] [US1] Xây dựng hệ thống khung giao diện Staff đồng bộ Quiet Luxury Manager: `StaffSidebar.jsx` (collapsible desktop + mobile drawer, badge `STAFF` vàng đồng), `StaffTopbar.jsx` (breadcrumb, nút Light/Dark, `NotificationBell`, menu tài khoản), `StaffBottomNav.jsx` (thanh tab cố định đáy màn hình trên `< lg`), `StaffLayout.jsx` và `StaffSlideOver.jsx` (Drawer trượt phải trên desktop / Bottom-Full sheet trên mobile).
- [x] [T005] [US1] Cập nhật `velaro-frontend/src/routes/AppRoutes.jsx` để bọc nhóm route `/staff/*` bằng `StaffLayout` (bỏ `MainLayout`), đồng thời giữ nguyên cấu hình `ProtectedRoute` (`[ROLES.STAFF]` cho dashboard/orders/returns và `[ROLES.STAFF, ROLES.MANAGER, ROLES.ADMIN]` cho `/staff/support`).

---

## Phase 3: Shift Operations Overview (`/staff/dashboard`)

- [x] [T006] [US2] Tạo `velaro-frontend/src/components/staff/StaffOverviewView.jsx` gồm dải `"Cần xử lý ngay"` (pill nhảy nhanh có số lượng), 4 thẻ KPI tác nghiệp bấm lọc được (*Chờ xác nhận*, *Chờ giao GHN*, *Đang giao hàng*, *Hỗ trợ & Trả hàng*), và 2 khối hàng đợi ưu tiên trong ca kèm nút xử lý nhanh 1 chạm.

---

## Phase 4: Orders Queue, 1-Click Actions & Detail Drawer (`/staff/orders`)

- [x] [T007] [US3] Tạo danh sách và bộ lọc Đơn hàng trong `velaro-frontend/src/components/staff/StaffOrdersView.jsx`: dải Status Tabs có số lượng trực tiếp (gồm tab *Chờ giao GHN*), thanh tìm kiếm + preset ngày + bộ lọc thanh toán (chỉ `VNPAY`, `COD`, `SePay`, bỏ MoMo) + sắp xếp, Filter Bottom Sheet trên Mobile, Desktop Table (có cột Khách hàng & nút 1 chạm `Xác nhận` / `Đẩy GHN`), Mobile Card List chạm 1 tay và phân trang qua `ManagerPagination.jsx`.
- [x] [T008] [US3] Tích hợp Drawer chi tiết Đơn hàng trong `StaffOrdersView.jsx` dùng `StaffSlideOver.jsx`: Stepper tiến trình 4 bước, thông tin người nhận, danh sách sản phẩm đóng gói (ảnh, màu, size, SL), mã tracking GHN, thanh hành động dính đáy và `ConfirmModal.jsx` xác nhận trước khi hủy đơn.

---

## Phase 5: Responsive Support Inbox (`/staff/support`)

- [x] [T009] [US4] Tạo `velaro-frontend/src/components/staff/StaffSupportView.jsx`: thanh tìm kiếm + chip lọc nhanh (`Tất cả`, `Đang mở`, `Đang xử lý`, `Khách vãng lai`, `Đã đóng`), giao diện 2 cột Helpdesk trên Desktop và luồng 2 màn hình Master → Detail (`← Danh sách`) trên Mobile (`< lg`), giữ nguyên `useChatWindow`, polling ngầm 5 giây, đính kèm ảnh và deep-link `?ticketId` / `?ticketTitle`.

---

## Phase 6: Returns Queue, Stepper & Reject Modal (`/staff/returns`) & Coordinator Refactor

- [x] [T010] [US5] Tạo `velaro-frontend/src/components/staff/StaffReturnsView.jsx`: Status Tabs có số đếm + tìm kiếm mã đơn/lý do, Desktop Table + Mobile Card List + phân trang, Drawer chi tiết dùng `StaffSlideOver.jsx` kèm Stepper tiến trình trả hàng và tích hợp `ReturnRejectModal.jsx` thay `window.prompt()`.
- [x] [T011] [US1-US5] Tái cấu trúc `velaro-frontend/src/pages/staff/Dashboard.jsx` thành Coordinator điều phối route (`/staff/dashboard`, `/staff/orders`, `/staff/support`, `/staff/returns`), query filter, gọi Axios services, đồng bộ `StaffShellContext`, thông báo qua `react-toastify` (bỏ toàn bộ `fetch()` và `alert()`) và render các view con.

---

## Phase 7: Unit Tests, Light/Dark & Mobile Polish, and Build Verification

- [x] [T012] [P] [VERIFY] Viết unit tests cho `staffDashboardHelpers.js` tại `velaro-frontend/src/utils/__tests__/staffDashboardHelpers.test.js` (metrics ca làm, điều kiện nút 1 chạm, lọc đơn hàng theo trạng thái `ready_ghn` / PTTT / thời gian / từ khóa, lọc ticket & trả hàng).
- [x] [T013] [VERIFY] Rà soát tương phản Light/Dark mode, responsive Mobile (`375px–440px`), Tablet (`768px`) và Desktop (`>= 1280px`), kiểm tra không còn `fetch(` / `prompt` / `alert` / `momo` trong module Staff; chạy `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run lint`, và `npm --prefix velaro-frontend run build` đạt exit code `0`, sau đó đánh dấu `[x]` toàn bộ task.
