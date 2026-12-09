# Implementation Plan: Cơ chế Loading/Reload Manager Dashboard, Việt hóa nhãn Quản lý & Tối ưu Navbar (`017-manager-dashboard-loading-navbar-ux`)

**Feature Branch**: `017-manager-dashboard-loading-navbar-ux`
**Spec**: [spec.md](./spec.md)
**Scope**: `velaro-frontend/src/pages/manager/Dashboard.jsx`, `velaro-frontend/src/components/layout/Navbar.jsx` (Frontend only)

---

## 1. Kiến trúc Giải pháp

### 1.1 `velaro-frontend/src/pages/manager/Dashboard.jsx`

1. **Quản lý vòng đời tải dữ liệu (`fetchStats`)**:
   - Bổ sung `useCallback`, `useRef` từ `react` và các icon `RefreshCw`, `Loader2`, `AlertCircle` từ `lucide-react`.
   - Khai báo state và ref bổ sung:
     - `loading` (boolean, khởi tạo `true` cho lần tải đầu tiên).
     - `isRefreshing` (boolean, khởi tạo `false` cho các lần làm mới khi đã từng có dữ liệu).
     - `fetchError` (boolean, khởi tạo `false`; bật `true` nếu toàn bộ 3 lời gọi trong `Promise.allSettled` đều `rejected`).
     - `lastUpdated` (`Date | null`, lưu mốc cập nhật thành công gần nhất để hiển thị `Cập nhật lúc HH:mm:ss`).
     - `hasLoadedOnceRef = useRef(false)` để phân biệt tải lần đầu (`loading = true`) và tải lại (`isRefreshing = true`).
     - `requestIdRef = useRef(0)` + `isMountedRef = useRef(true)` để tránh cập nhật state từ request cũ khi user bấm làm mới liên tiếp hoặc rời khỏi trang.
   - Tách `fetchStats = useCallback(async ({ forceSkeleton = false } = {}) => { ... }, [])`:
     - Nếu `forceSkeleton || !hasLoadedOnceRef.current` → `setLoading(true)` và `setIsRefreshing(false)`; ngược lại → `setIsRefreshing(true)`.
     - Reset `setFetchError(false)` trước khi gọi `Promise.allSettled([productService.getAll(), orderService.getAllManager(), userService.getAll()])`.
     - Chỉ cập nhật `stats`, `revenueData`, `lastUpdated` khi `requestId === requestIdRef.current && isMountedRef.current`.
     - Nếu cả 3 promise đều `rejected`: bật `setFetchError(true)` nếu chưa có dữ liệu cũ; nếu đã có dữ liệu cũ vẫn giữ ổn định.
     - Trong `finally`: tắt `loading` và `isRefreshing`.
   - `useEffect` kích hoạt `fetchStats()` mỗi khi `activeTab === "dashboard"` (kể cả khi người dùng chuyển sang tab Sản phẩm/Đơn hàng rồi quay về `Tổng quan`, dữ liệu tự động được đồng bộ lại ở chế độ `isRefreshing`).

2. **Header, Thanh trạng thái & Nút Làm mới**:
   - Đổi tiêu đề `<h1>`:
     - Từ `"Welcome back, Manager"` → `"Bảng điều khiển Quản lý"`.
     - Giữ phụ đề `"Hệ thống quản lý nội bộ cửa hàng."`.
   - Cụm thao tác bên phải trên Header (`flex flex-wrap items-center justify-between gap-4`):
     - Hiển thị trạng thái:
       - Khi `loading`: badge/dòng nhỏ kèm `Loader2` (`animate-spin`) `"Đang tải dữ liệu..."`.
       - Khi `isRefreshing`: badge/dòng nhỏ kèm `Loader2` (`animate-spin`) `"Đang đồng bộ dữ liệu mới..."`.
       - Khi rảnh và có `lastUpdated`: `"Cập nhật lúc HH:mm:ss"`.
     - Nút **"Làm mới"** (`disabled={loading || isRefreshing}`):
       - Icon `RefreshCw` có class `animate-spin` khi đang tải/làm mới.
       - Nhãn chuyển đổi rõ ràng: `loading ? "Đang tải..." : isRefreshing ? "Đang làm mới..." : "Làm mới"`.
   - Thanh tiến trình/banner mảnh ngay trên khối KPI khi `activeTab === 'dashboard' && (loading || isRefreshing)` giúp Manager nhận biết ngay trang đang xử lý dù cuộn ở vị trí nào.

3. **KPI Cards & Biểu đồ (Skeleton + Loading + Error + Empty)**:
   - **3 thẻ KPI (`Tổng doanh thu`, `Đơn hàng hợp lệ`, `Khách hàng`)**:
     - Khi `loading === true`: render khung skeleton `animate-pulse` (thanh giá trị chính `h-10 w-36 rounded-lg bg-tertiary`, dòng phụ `h-4 w-44 rounded bg-tertiary`) thay cho `...` và `0 đơn đang chờ xử lý`.
     - Khi `isRefreshing === true`: áp dụng `opacity-70 transition-opacity duration-200` lên khối số liệu hiện có.
   - **Biểu đồ `Doanh thu & Đơn hàng`**:
     - Phân tách 4 nhánh hiển thị rõ ràng theo thứ tự:
       1. `loading`: Skeleton cột mô phỏng biểu đồ (`animate-pulse`) kèm lớp phủ ở giữa hiển thị `Loader2` xoay + `"Đang tải dữ liệu doanh thu..."`.
       2. `fetchError && (!revenueData || revenueData.length === 0)`: hiển thị `AlertCircle` + `"Không thể tải dữ liệu biểu đồ."` + nút `"Thử lại"`.
       3. `revenueData && revenueData.length > 0`: render `<ResponsiveContainer><AreaChart ... /></ResponsiveContainer>` (mờ nhẹ `opacity-65` khi `isRefreshing`).
       4. Còn lại: `"Chưa có dữ liệu"`.
   - **Biểu đồ `Tỷ trọng Danh mục` & 2 ô thống kê phụ (`Tổng sản phẩm`, `Danh mục hiện có`)**:
     - Khung Donut Chart:
       1. `loading`: vòng tròn skeleton (`animate-pulse`) + `Loader2` xoay + `"Đang tải tỷ trọng danh mục..."`.
       2. `fetchError && (!stats.categoryData || stats.categoryData.length === 0)`: thông báo lỗi + nút `"Thử lại"`.
       3. `stats.categoryData && stats.categoryData.length > 0`: render `<PieChart>` (mờ nhẹ `opacity-65` khi `isRefreshing`).
       4. Còn lại: `"Chưa có dữ liệu"`.
     - Hai ô `Tổng sản phẩm` và `Danh mục hiện có`: khi `loading === true` hiển thị skeleton `h-9 w-16 rounded-lg bg-tertiary animate-pulse` thay cho `...`.

---

### 1.2 `velaro-frontend/src/components/layout/Navbar.jsx`

1. **Việt hóa nhãn vai trò Dashboard (`dashboardTitle`)**:
   - Cập nhật mapping:
     - `ROLES.MANAGER` → `"Trang quản lý"`
     - `ROLES.STAFF` → `"Trang nhân viên"`
     - `ROLES.ADMIN` → `"Trang quản trị"`
     - Mặc định khác → `"Bảng điều khiển"`
   - Tự động áp dụng đồng bộ tại cả Dropdown tài khoản (Desktop) và Mobile Navigation Drawer.

2. **Tối ưu cấu trúc thanh điều hướng Desktop & Logo (theo phương án được chốt tại Review Gate)**:
   - **Logo `VELARO`**: bổ sung `title="Về trang chủ"` trên `<Link to={ROUTES.HOME} ...>` để gợi ý rõ ràng hành động quay về trang chủ khi rê chuột.
   - **Phương án 1 (Mặc định khuyến nghị)**:
     - Bỏ mục chữ `"Trang chủ"` trên Desktop `<nav>` (`>= md`) để tránh trùng lặp với Logo.
     - Hiển thị trực tiếp `{dashboardTitle}` trên Desktop `<nav>` nếu người dùng có `dashboardRoute` (`MANAGER`, `STAFF`, `ADMIN`), sử dụng helper kiểm tra active theo prefix (`/manager`, `/staff`, `/admin`) để giữ gạch chân vàng ở mọi trang quản lý con.
     - Giữ mục `"Sản phẩm"` (kèm MegaMenu danh mục & nút `ChevronDown`) và bổ sung `<NavLink to={ROUTES.COMBOS} className={navLinkClass}>Combo ưu đãi</NavLink>`.
     - Điều chỉnh khoảng cách `gap-4 lg:gap-7 xl:gap-9` để đảm bảo không tràn ngang tại breakpoint `md` (`768px–1023px`, giữ đúng thành quả Spec `015`).
     - Mobile Drawer (`< md`): giữ nguyên liên kết `"Trang chủ"` để người dùng di động thao tác dễ dàng.
   - **Phương án 2 (Thay thế nếu người dùng chọn tại Review Gate)**:
     - Giữ lại `<NavLink to={ROUTES.HOME} className={navLinkClass}>Trang chủ</NavLink>` trên Desktop `<nav>`, đồng thời hiển thị `"Sản phẩm"`, `"Combo ưu đãi"` và (nếu có `dashboardRoute`) `{dashboardTitle}`.

---

## 2. Kiểm tra Tuân thủ Hiến pháp (`constitution.md`)

- **Phạm vi thay đổi (Bounded Change)**: Chỉ tác động vào 2 file Frontend (`velaro-frontend/src/pages/manager/Dashboard.jsx` và `velaro-frontend/src/components/layout/Navbar.jsx`). Không thay đổi Backend, `api.js`, `apiEndpoints.js` hay `routes.js`.
- **Không phá vỡ tính năng cũ**: Giữ nguyên logic tính doanh thu, đơn hợp lệ, biểu đồ Recharts, MegaMenu, SearchBar, giỏ hàng, Auth dropdown và responsive mobile drawer từ Spec `013` & `015`.
- **Verification Gate**:
  - `npm --prefix velaro-frontend test` (exit code `0`).
  - `npm --prefix velaro-frontend run build` (exit code `0`).
