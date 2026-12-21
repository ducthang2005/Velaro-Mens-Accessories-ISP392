# Feature Specification: Velaro Manager Dashboard & Unified Adaptive Light/Dark Workspace Shell

**Feature Branch**: `040-manager-dashboard-shell-redesign`  
**Created**: 2026-12-16  
**Status**: Draft (Pending Review Gate)  
**Scope**: Frontend-only (`velaro-frontend`) — Không làm thay đổi hay phá vỡ logic Backend hiện hữu; tái sử dụng hoàn toàn các API endpoint hiện có.

---

## 1. Problem Statement & User Goals

Hiện tại, toàn bộ 12 trang quản trị của vai trò `MANAGER` đang được bọc bởi `<MainLayout>` (dùng chung `<Navbar />` và `<Footer />` của khách hàng) kết hợp với sidebar dạng thẻ nổi bên trong `Dashboard.jsx`. Cách tổ chức này gây ra nhiều bất cập trực quan và vận hành:

1. **Xung đột ngữ cảnh & che khuất giao diện**: Navbar bán hàng (*Sản phẩm, Combo ưu đãi, Tìm sản phẩm...*) chiếm chỗ phía trên và cắt mất phần đầu tiêu đề *"Bảng điều khiển Quản lý"*, đồng thời Footer trang bán hàng không phù hợp trong không gian làm việc nội bộ.
2. **Sidebar 12 mục phẳng kém trực quan**: Danh sách 12 đường dẫn xếp dọc đơn điệu trong một card nổi, không phân nhóm nghiệp vụ, không có badge trạng thái xử lý và bị cắt lửng các mục phía dưới (*Voucher, Kho hàng, Chiến dịch*).
3. **Trang Tổng quan (Overview) thiếu tính hành động và sai lệch chi tiết hiển thị**:
   - Thiếu bộ lọc khoảng thời gian (`7 ngày` / `30 ngày` / `Năm nay`).
   - Icon mũi tên xu hướng trên thẻ doanh thu (`TrendingUp`) luôn hướng lên kể cả khi biến động âm (`-65.7%`).
   - Biểu đồ *Doanh thu & Đơn hàng* bị cắt đỉnh đường cong trên mốc `24000k`, trục Y hiển thị dạng `k` khó đọc, và chưa thể hiện trực quan số lượng đơn hàng cùng doanh thu.
   - Biểu đồ *Tỷ trọng danh mục* dùng 11 màu cầu vồng lệch tông nhận diện sang trọng của Velaro và thiếu chú thích (Legend) nên không đọc được tên danh mục tương ứng.
   - Thiếu dải thao tác nhanh (*Cần xử lý ngay*), thiếu danh sách *Đơn hàng gần đây* và cảnh báo *Sản phẩm sắp hết kho*.
4. **Nhu cầu đồng bộ Light/Dark cho Manager**: Người dùng yêu cầu **Sidebar mặc định nền sáng** (thay cho nền tối cố định) nhưng **tự động thích ứng linh hoạt theo Light/Dark mode**, có **nút chuyển Dark/Light mode ngay trên Topbar**, và áp dụng **Workspace Shell mới cho toàn bộ 12 trang Manager**.

---

## 2. User Stories & Priorities

### US1 — Unified Adaptive Manager Workspace Shell Across All 12 Manager Pages (Priority: P1)
Là **Manager**, tôi muốn toàn bộ 12 trang quản trị (`/manager/*`) được đặt trong một **Manager Workspace Shell** chuyên biệt tách khỏi Navbar/Footer khách hàng, có **Sidebar sáng mặc định và tự động chuyển đổi sang nền tối khi bật Dark mode**, phân nhóm nghiệp vụ rõ ràng và hiển thị badge số việc cần xử lý trực tiếp trên menu.

**Acceptance Criteria**:
- Toàn bộ 12 route Manager (`/manager/dashboard`, `/manager/products`, `/manager/categories`, `/manager/combos`, `/manager/orders`, `/manager/returns`, `/manager/shipments`, `/manager/customers`, `/manager/brands`, `/manager/vouchers`, `/manager/inventory`, `/manager/campaigns`) đều sử dụng `<ManagerLayout>` thay cho `<MainLayout>`, giữ nguyên bảo vệ RBAC (`ProtectedRoute allowedRoles={[ROLES.MANAGER]}`).
- **Adaptive Light-First Sidebar**:
  - Light mode: Nền sáng (`#FFFFFF` / bề mặt phụ `#FBF9F5`), viền phải `#DED8CE`, mục đang chọn nền kem ấm `#F4EFE7` kèm thanh nhấn vàng đồng `#A77D45` bên trái và chữ `#25282B`.
  - Dark mode: Bề mặt tối obsidian `#141414`, viền phải `#262626`, mục đang chọn `#22201D` kèm thanh nhấn vàng đồng `#CCA43B` và chữ trắng `#FFFFFF`.
- Sidebar chia **4 nhóm nghiệp vụ** rõ ràng:
  1. **TỔNG QUAN**: Tổng quan
  2. **BÁN HÀNG**: Đơn hàng *(badge số đơn chờ xử lý)*, Trả hàng / Hoàn tiền *(badge yêu cầu chờ duyệt)*, Vận chuyển
  3. **SẢN PHẨM & KHO**: Sản phẩm, Danh mục, Combo / Bộ sưu tập, Thương hiệu, Kho hàng *(badge biến thể tồn kho ≤ 5)*
  4. **KHÁCH & MARKETING**: Khách hàng, Voucher, Chiến dịch thông báo
- Hỗ trợ thu gọn/mở rộng Sidebar trên desktop (`w-64` ↔ `w-[76px]`) và drawer trượt mượt trên mobile/tablet (`< lg`).
- Phần chân Sidebar có nút thu gọn và liên kết `"Xem cửa hàng ↗"` mở về trang chủ `/`.

---

### US2 — Manager Top Utility Bar with Dark/Light Mode Toggle & Global Utilities (Priority: P1)
Là **Manager**, tôi muốn có thanh Topbar cố định gọn gàng ở đầu không gian quản trị để xem Breadcrumb trang hiện tại, tìm kiếm nhanh / nhảy trang (`Ctrl+K`), chuyển đổi **Dark/Light mode** tức thì, xem thông báo và quản lý phiên đăng nhập.

**Acceptance Criteria**:
- Topbar (`h-16`) bám đỉnh (`sticky top-0`) hiển thị:
  - Nút mở drawer menu trên màn hình nhỏ (`< lg`).
  - Breadcrumb động: `Quản trị / <Tên phân hệ hiện tại>` (khớp chính xác cả 12 trang Manager).
  - Thanh/nút **Tìm kiếm nhanh (`Ctrl+K`)**: Mở Quick Command Palette cho phép gõ từ khóa để nhảy nhanh tới bất kỳ trang nào trong 12 module Manager (hỗ trợ phím mũi tên & `Enter` / `Esc`).
  - **Nút chuyển Dark/Light mode**: Kết nối trực tiếp `useTheme()` (`ThemeContext`), hiển thị icon `Moon` / `Sun` và tooltip rõ ràng, đồng bộ class `.dark` trên `<html>` và lưu vào `localStorage("theme")` ngay lập tức.
  - Component `<NotificationBell />` tái sử dụng hệ thống thông báo hiện có.
  - Dropdown tài khoản Manager (`useAuth()`): Hiển thị avatar/initials, tên hiển thị, nhãn vai trò `Quản lý`, liên kết `"Xem cửa hàng"`, và nút `"Đăng xuất"`.

---

### US3 — Executive Overview Dashboard (Hybrid Luxury Boutique Command + Operational Clean) (Priority: P1)
Là **Manager**, tôi muốn màn hình **Tổng quan** kết hợp thẩm mỹ cao cấp của Velaro với bố cục vận hành thực dụng để nắm bắt tình hình kinh doanh theo kỳ và xử lý ngay các đầu việc tồn đọng.

**Acceptance Criteria**:
- **Header Tổng quan**:
  - Tiêu đề `"Tổng quan kinh doanh"`, thời gian cập nhật lần cuối.
  - Bộ lọc thời gian dạng segmented pill: `7 ngày` | `30 ngày` | `Năm nay`.
  - Nút `"Làm mới"` và nút CTA chính `"+ Thêm sản phẩm"` (điều hướng nhanh sang `/manager/products` với ý định tạo mới hoặc mở thao tác nhanh).
- **Dải hành động `"Cần xử lý ngay"` (Action Needed Strip)**:
  - Hiển thị tối đa 3 pill tương tác: số đơn chờ xác nhận (`/manager/orders`), số yêu cầu hoàn trả chờ duyệt (`/manager/returns`), số biến thể sắp hết kho `<= 5` (`/manager/inventory`). Khi mọi đầu việc đều `0`, hiển thị trạng thái hoàn tất gọn gàng.
- **4 Thẻ KPI chuẩn bán lẻ (`tabular-nums`, không dùng watermark icon khổng lồ)**:
  1. **Doanh thu thuần**: Tổng doanh thu trong kỳ, tỷ lệ `%` so với kỳ trước kèm icon xu hướng đúng chiều (`TrendingUp` xanh khi dương, `TrendingDown` đỏ khi âm), và mini sparkline trực quan.
  2. **Đơn hàng hợp lệ**: Số đơn hợp lệ trong kỳ + phân rã hoàn tất / đang chờ xử lý.
  3. **Giá trị đơn TB (AOV)**: `Doanh thu thuần / Đơn hợp lệ` (hiển thị `0 ₫` an toàn khi không có đơn).
  4. **Khách hàng**: Tổng khách hàng đăng ký hệ thống + số khách mới trong kỳ (nếu API trả về `createdAt`).
- **Hàng phân tích trung tâm**:
  - **Biểu đồ kết hợp Doanh thu & Đơn hàng (`ComposedChart` từ `recharts`)**:
    - Vẽ đồng thời **Cột số đơn hàng** và **Đường diện tích (Area) Doanh thu** sắc vàng đồng Champagne Gold (`#A77D45` / `#CCA43B`).
    - Nút chuyển chế độ xem: `"Doanh thu & Đơn"` và `"So sánh năm trước"` (hiển thị đường nét đứt năm trước khi ở chế độ năm).
    - Trục Y định dạng dễ đọc (`0`, `8 tr`, `16 tr`, `24 tr` hoặc theo giá trị thực tế) kèm khoảng đệm đỉnh `+15%` để không bao giờ bị cắt ngọn.
    - Tooltip tương thích cả Light và Dark mode.
  - **Tỷ trọng danh mục (Ranked Horizontal Bars)**:
    - Hiển thị **Top 5 danh mục + Danh mục khác (N)** dưới dạng thanh tiến độ sang trọng (bảng màu Champagne Gold + Charcoal + Warm Taupe), hiển thị đầy đủ tên danh mục, số sản phẩm và phần trăm `%`.
- **Hàng vận hành phía dưới**:
  - **Đơn hàng gần đây**: 5 đơn hàng mới nhất sắp xếp giảm dần theo `createdAt`, hiển thị mã đơn, thời gian/khách hàng, tổng tiền và badge trạng thái từ `ORDER_STATUS_META`, kèm liên kết `"Xem tất cả →"` tới `/manager/orders`.
  - **Kho hàng & Sản phẩm (2 Tab)**:
    - Tab `"Sắp hết hàng"`: Các biến thể có `quantity <= 5` (từ `inventoryService.getAllInventories()`), sắp xếp tăng dần theo tồn kho, badge cảnh báo `Hết hàng` / `Còn N`, liên kết tới `/manager/inventory`.
    - Tab `"Sản phẩm nổi bật"`: Danh sách sản phẩm tiêu biểu kèm ảnh thumbnail, danh mục và trạng thái hoạt động, liên kết tới `/manager/products`.

---

### US4 — Seamless Compatibility & Layout Polish Across All 11 Sub-Pages (Priority: P2)
Là **Manager**, tôi muốn cả 11 trang quản lý nghiệp vụ còn lại hiển thị gọn gàng, cân đối và không vỡ bố cục khi chuyển từ cột `lg:col-span-3` cũ sang vùng làm việc rộng thoáng của Manager Shell mới.

**Acceptance Criteria**:
- Toàn bộ 11 sub-page (`ProductList`, `CategoryList`, `ComboManagePage`, `OrderList`, `ReturnManagement`, `ShipmentPage`, `CustomerList`, `BrandListPage`, `VoucherManagePage`, `InventoryPage`, `NotificationCampaignPage`) giữ nguyên toàn bộ nghiệp vụ CRUD, bộ lọc, modal và `<ManagerPagination />`.
- Khắc phục lỗi vị trí thẻ đếm `"Tổng số: X đơn hàng"` đang dùng `absolute left-[60%]` trong `OrderList.jsx` để hiển thị cân đối bằng Flexbox trên mọi kích thước màn hình.
- Card bao bọc sub-page trong `Dashboard.jsx` sử dụng surface thích ứng Light/Dark hài hòa với Shell mới (loại bỏ `shadow-2xl` nặng nề, dùng viền mảnh `border-borderColor`).

---

## 3. Functional Requirements

- **FR-001**: Tạo `velaro-frontend/src/constants/managerNavigation.js` khai báo cấu trúc 4 nhóm menu và metadata route/breadcrumb cho toàn bộ 12 trang Manager dựa trên `ROUTES.MANAGER_*`.
- **FR-002**: Bổ sung `STAFF_RETURNS: "/staff/returns"` vào `velaro-frontend/src/constants/apiEndpoints.js` và method `getAllStaffReturns()` vào `velaro-frontend/src/services/returnService.js` sử dụng Axios `api` tập trung (không hardcode URL mới trong component Dashboard).
- **FR-003**: Tạo `ManagerSidebar.jsx` đáp ứng đúng yêu cầu: **mặc định nền sáng ở Light mode**, tự động chuyển sang **nền tối obsidian ở Dark mode**, có collapse desktop, mobile drawer, 4 nhóm nghiệp vụ, badge đếm trực tiếp và link `"Xem cửa hàng ↗"`.
- **FR-004**: Tạo `ManagerTopbar.jsx` chứa nút toggle mobile sidebar, breadcrumb động, command search `Ctrl+K` nhảy nhanh giữa 12 trang Manager, **nút chuyển Dark/Light mode (`useTheme`)**, `<NotificationBell />`, và menu tài khoản Manager (`useAuth`).
- **FR-005**: Tạo `ManagerLayout.jsx` và cập nhật `AppRoutes.jsx` để toàn bộ 12 route `/manager/*` sử dụng `<ManagerLayout>` thay cho `<MainLayout>`, giữ nguyên `ProtectedRoute allowedRoles={[ROLES.MANAGER]}` và giữ nguyên URL hiện có.
- **FR-006**: Tạo module hàm thuần `velaro-frontend/src/utils/managerDashboardAnalytics.js` phục vụ lọc dữ liệu theo khoảng thời gian (`7d`, `30d`, `year`), tính 4 KPI + AOV + biến động phần trăm, dựng chuỗi biểu đồ năm/tháng/ngày, xếp hạng Top 5 danh mục + Khác, trích xuất đơn gần đây và tồn kho thấp; viết unit test Vitest tại `velaro-frontend/src/utils/__tests__/managerDashboardAnalytics.test.js`.
- **FR-007**: Tái cấu trúc `Dashboard.jsx` cùng bộ widget trong `velaro-frontend/src/components/manager/dashboard/` (`ActionNeededStrip`, `KpiCardsRow`, `RevenueOrdersChart`, `CategoryBreakdownCard`, `RecentOrdersCard`, `InventorySpotlightCard`), đồng thời đồng bộ badge realtime về `ManagerLayout` thông qua callback/context nhẹ.
- **FR-008**: Rà soát và tinh chỉnh layout tương thích trên 11 sub-page (bao gồm sửa lỗi `absolute left-[60%]` trong `OrderList.jsx`) đảm bảo không tràn ngang hay mất nội dung trên desktop, tablet và mobile.

---

## 4. Measurable Success Criteria

- **SC-001**: 100% (12/12) route `/manager/*` hiển thị trong Manager Shell mới, không còn Navbar/Footer của trang bán hàng công khai.
- **SC-002**: Sidebar hiển thị nền sáng rõ nét ở Light mode và tự động chuyển nền tối đồng bộ khi bấm nút Dark/Light mode trên Topbar; trạng thái theme được lưu vào `localStorage("theme")`.
- **SC-003**: Biểu đồ Doanh thu & Đơn hàng không bị cắt đỉnh dữ liệu, hiển thị được cả cột đơn hàng lẫn đường doanh thu và chế độ so sánh năm trước; mũi tên xu hướng KPI khớp đúng dấu dương/âm.
- **SC-004**: Danh mục hiển thị đầy đủ tên, số lượng sản phẩm và `%` thay vì donut 11 màu không chú thích.
- **SC-005**: Tất cả 11 sub-page hoạt động nguyên vẹn chức năng cũ, không có lỗi console/runtime khi chuyển tab qua lại giữa 12 trang.
- **SC-006**: Toàn bộ cổng kiểm tra chất lượng Frontend vượt qua:
  - `npm --prefix velaro-frontend run lint` (0 errors)
  - `npm --prefix velaro-frontend test` (100% test cases pass)
  - `npm --prefix velaro-frontend run build` (exit code 0)
