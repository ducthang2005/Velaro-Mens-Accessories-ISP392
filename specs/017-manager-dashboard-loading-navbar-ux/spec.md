# Feature Specification: Cơ chế Loading/Reload Manager Dashboard, Việt hóa nhãn Quản lý & Tối ưu Navbar (`017-manager-dashboard-loading-navbar-ux`)

**Feature Branch**: `017-manager-dashboard-loading-navbar-ux`
**Created**: 2026-12-09
**Status**: Implemented
**Target Scope**: `velaro-frontend/src/pages/manager/Dashboard.jsx`, `velaro-frontend/src/components/layout/Navbar.jsx` (Frontend only, không thay đổi Backend)

---

## Bối cảnh & Vấn đề hiện tại

1. **Manager Dashboard (`velaro-frontend/src/pages/manager/Dashboard.jsx`)**:
   - Khi mới mở trang Tổng quan (`/manager/dashboard`), trạng thái `loading` ban đầu chỉ hiển thị `...` tĩnh trên 3 thẻ KPI và 2 ô thống kê phụ; dòng mô tả phụ của thẻ `Đơn hàng hợp lệ` hiển thị `0 đơn đang chờ xử lý` gây hiểu nhầm rằng dữ liệu thực tế bằng 0.
   - Hai khung biểu đồ (`Doanh thu & Đơn hàng` và `Tỷ trọng Danh mục`) không kiểm tra biến `loading` mà chỉ kiểm tra `length > 0`, dẫn đến việc hiển thị ngay thông báo **"Chưa có dữ liệu"** trong lúc API vẫn đang tải, khiến Manager tưởng trang đứng im hoặc mất dữ liệu.
   - Chưa có cơ chế nhận diện đang tải lại (`isRefreshing`), chưa có nút **"Làm mới"** thủ công kèm trạng thái xoay (`animate-spin`) và mốc thời gian cập nhật gần nhất; khi chuyển từ tab quản lý khác quay lại `Tổng quan` cũng không hiển thị lại trạng thái đang đồng bộ.
   - Tiêu đề chính của trang vẫn còn dùng tiếng Anh `"Welcome back, Manager"`.

2. **Navbar (`velaro-frontend/src/components/layout/Navbar.jsx`)**:
   - Nhãn liên kết trong dropdown tài khoản và Mobile Drawer còn dùng tiếng Anh: `"Dashboard Manager"`, `"Dashboard Staff"`, `"Dashboard Admin"`.
   - Trên Desktop Navbar (`>= md`), liên kết `"Trang chủ"` đang trùng chức năng với Logo `VELARO` (vốn đã dẫn về `/`), trong khi cụm điều hướng giữa chỉ có 2 mục (`Trang chủ`, `Sản phẩm`), còn các lối đi giá trị cao như **Combo ưu đãi** (với khách hàng) hoặc **Trang quản lý** (với Manager/Staff/Admin) lại bị ẩn sâu trong menu con.

---

## User Stories

### US-01: Cơ chế hiển thị đang tải & làm mới trên Manager Dashboard
Là Quản lý (`MANAGER`) truy cập vào bảng điều khiển tổng quan, tôi muốn nhìn thấy rõ ràng trạng thái hệ thống đang tải dữ liệu lần đầu và đang làm mới dữ liệu khi reload/chuyển tab, thay vì đứng im hoặc báo nhầm `"Chưa có dữ liệu"`.

**Acceptance Scenarios**:
1. **Given** Manager mở `/manager/dashboard` lần đầu tiên (`loading = true`), **When** các API (`productService.getAll`, `orderService.getAllManager`, `userService.getAll`) chưa phản hồi xong, **Then**:
   - Header hiển thị chỉ báo đang tải (icon xoay + `"Đang tải dữ liệu..."`).
   - 3 thẻ KPI (`Tổng doanh thu`, `Đơn hàng hợp lệ`, `Khách hàng`) hiển thị Skeleton shimmer (`animate-pulse`) cho cả giá trị chính lẫn dòng mô tả phụ (không hiển thị `...` tĩnh hay `0 đơn đang chờ xử lý`).
   - Khung biểu đồ `Doanh thu & Đơn hàng` và `Tỷ trọng Danh mục` hiển thị Skeleton biểu đồ + spinner + thông điệp rõ ràng (`"Đang tải dữ liệu doanh thu..."`, `"Đang tải tỷ trọng danh mục..."`), **tuyệt đối không hiển thị `"Chưa có dữ liệu"` khi đang tải**; 2 ô `Tổng sản phẩm` / `Danh mục hiện có` hiển thị skeleton.
2. **Given** dữ liệu dashboard đã từng được tải và Manager nhấn nút **"Làm mới"** hoặc chuyển từ tab khác quay lại `Tổng quan` (`isRefreshing = true`), **When** dữ liệu đang được tải lại, **Then**:
   - Dữ liệu cũ vẫn được giữ trên màn hình với độ mờ nhẹ (`opacity-70`) để tránh nhấp nháy trắng trang.
   - Nút **"Làm mới"** xoay icon, hiển thị nhãn `"Đang làm mới..."` và tạm khóa bấm trùng; một thanh trạng thái mảnh phía trên thông báo đang đồng bộ dữ liệu.
   - Khi tải xong, hiển thị mốc thời gian cập nhật gần nhất (`"Cập nhật lúc HH:mm:ss"`).
3. **Given** cả 3 API thống kê đều trả về lỗi mạng/máy chủ, **When** tải thất bại, **Then** hiển thị trạng thái lỗi thân thiện kèm nút **"Thử lại"** thay vì báo nhầm `"Chưa có dữ liệu"`.
4. **Given** quá trình tải đã hoàn tất (`loading === false`), không có lỗi tổng thể, và dữ liệu biểu đồ thực sự rỗng, **When** hiển thị khung biểu đồ, **Then** mới hiển thị thông báo `"Chưa có dữ liệu"`.

### US-02: Việt hóa nhãn Dashboard Manager và tiêu đề quản trị
Là người dùng nội bộ (`MANAGER`, `STAFF`, `ADMIN`) sử dụng hệ thống bằng tiếng Việt, tôi muốn toàn bộ nhãn liên kết và tiêu đề Dashboard được Việt hóa nhất quán.

**Acceptance Scenarios**:
1. **Given** người dùng nội bộ mở dropdown tài khoản trên Desktop Navbar hoặc mở Mobile Drawer, **When** xem liên kết điều hướng vào trang làm việc, **Then** hiển thị nhãn tiếng Việt theo vai trò:
   - `manager` → `"Trang quản lý"`
   - `staff` → `"Trang nhân viên"`
   - `admin` → `"Trang quản trị"`
   - Mặc định khác → `"Bảng điều khiển"`
2. **Given** Manager truy cập `/manager/dashboard`, **When** xem phần tiêu đề trang, **Then** tiêu đề `"Welcome back, Manager"` được đổi thành `"Bảng điều khiển Quản lý"` (giữ phụ đề `"Hệ thống quản lý nội bộ cửa hàng."`).

### US-03: Tối ưu cấu trúc điều hướng Navbar thân thiện (kèm tùy chọn chốt duyệt)
Là người dùng (Khách hàng hoặc Nhân sự nội bộ) điều hướng trên website Velaro, tôi muốn thanh Navbar gọn gàng, không trùng lặp và ưu tiên các lối đi giá trị cao nhất.

**Acceptance Scenarios**:
1. **Phương án 1 (Mặc định khuyến nghị)**:
   - **Given** người dùng xem Desktop Navbar (`>= md`), **When** quan sát cụm điều hướng, **Then**:
     - Bỏ mục chữ `"Trang chủ"` trùng chức năng với Logo `VELARO`; bổ sung `title="Về trang chủ"` trên thẻ `Link` của Logo.
     - Với vai trò nội bộ (`manager` / `staff` / `admin`): hiển thị trực tiếp `{dashboardTitle}` (ví dụ `"Trang quản lý"`, giữ trạng thái active khi ở bất kỳ route con `/manager/*`, `/staff/*`, `/admin/*`), bên cạnh `"Sản phẩm"` (có MegaMenu) và `"Combo ưu đãi"` (`/combos`).
     - Với khách hàng / khách vãng lai: hiển thị `"Sản phẩm"` (có MegaMenu) và `"Combo ưu đãi"` (`/combos`).
   - **Given** người dùng mở Mobile Drawer (`< md`), **When** xem danh sách liên kết, **Then** vẫn giữ mục `"Trang chủ"` để thao tác một tay thuận tiện trên điện thoại.
2. **Phương án 2 (Thay thế nếu được chọn tại Review Gate)**:
   - **Given** người dùng muốn giữ lại chữ `"Trang chủ"` trên Desktop Navbar, **When** xem thanh điều hướng (`>= md`), **Then** hiển thị `"Trang chủ"`, `"Sản phẩm"`, `"Combo ưu đãi"` và (nếu là vai trò nội bộ) `{dashboardTitle}`, đảm bảo không tràn ngang ở mọi breakpoint `>= 768px`.

---

## Functional Requirements

- **FR-01 (Manager Dashboard Loading/Reload State Machine)**:
  - Tách logic gọi API trong `velaro-frontend/src/pages/manager/Dashboard.jsx` thành hàm `fetchStats` (dùng `useCallback` và `requestIdRef` chống race condition khi reload liên tiếp hoặc chuyển tab nhanh).
  - Phân biệt rõ 3 trạng thái hiển thị: `loading` (lần đầu chưa có dữ liệu → Skeleton shimmer + spinner), `isRefreshing` (đã có dữ liệu và đang tải lại → giữ dữ liệu cũ ở `opacity-70` + indicator đang làm mới), và `fetchError` (toàn bộ API lỗi → thông báo lỗi + nút `"Thử lại"`).
  - Thêm nút `"Làm mới"` và hiển thị mốc thời gian cập nhật gần nhất (`"Cập nhật lúc HH:mm:ss"`).
- **FR-02 (Manager Dashboard Localization)**:
  - Đổi tiêu đề `"Welcome back, Manager"` trong `velaro-frontend/src/pages/manager/Dashboard.jsx` thành `"Bảng điều khiển Quản lý"`.
- **FR-03 (Navbar Localization & Navigation Optimization)**:
  - Cập nhật mapping `dashboardTitle` trong `velaro-frontend/src/components/layout/Navbar.jsx` sang tiếng Việt (`"Trang quản lý"`, `"Trang nhân viên"`, `"Trang quản trị"`, `"Bảng điều khiển"`).
  - Cập nhật `<nav>` Desktop và `Link` Logo theo phương án được chốt tại Review Gate (mặc định Phương án 1), bảo toàn tính năng MegaMenu, SearchBar, tài khoản, giỏ hàng, đổi theme và Mobile Drawer từ Spec `013` và `015`.
- **FR-04 (Bounded Change)**:
  - Chỉ chỉnh sửa trong `velaro-frontend/src/pages/manager/Dashboard.jsx` và `velaro-frontend/src/components/layout/Navbar.jsx`; không chỉnh sửa Backend, API endpoints hay routes.

---

## Success Criteria

- **SC-01**: Khi vào `/manager/dashboard` lúc API đang tải, người dùng thấy rõ Skeleton & trạng thái `"Đang tải dữ liệu..."` trên các thẻ KPI và biểu đồ, không xuất hiện nhầm `"Chưa có dữ liệu"` hay `0 đơn đang chờ xử lý`.
- **SC-02**: Khi bấm nút `"Làm mới"` hoặc chuyển tab quay lại `Tổng quan`, hệ thống hiển thị rõ trạng thái đang đồng bộ và cập nhật lại dữ liệu kèm mốc thời gian mới.
- **SC-03**: Không còn chuỗi `"Dashboard Manager"`, `"Dashboard Staff"`, `"Dashboard Admin"` hay `"Welcome back, Manager"` trên giao diện Manager Dashboard và Navbar.
- **SC-04**: `npm --prefix velaro-frontend test` và `npm --prefix velaro-frontend run build` hoàn thành với exit code `0`; thanh Navbar không bị tràn ngang tại các breakpoint `768px`, `1024px`, `1440px` và `375px`.
