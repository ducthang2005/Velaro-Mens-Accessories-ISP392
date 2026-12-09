# Tasks: Cơ chế Loading/Reload Manager Dashboard, Việt hóa nhãn Quản lý & Tối ưu Navbar (`017`)

**Input**: `spec.md`, `plan.md` | **Scope**: `velaro-frontend/src/pages/manager/Dashboard.jsx`, `velaro-frontend/src/components/layout/Navbar.jsx`

---

## Phase 1: Manager Dashboard Loading & Reload UX (`US-01`, `US-02`)

- [x] [T001] [US1] Tái cấu trúc cơ chế fetch trong `velaro-frontend/src/pages/manager/Dashboard.jsx`: tách hàm `fetchStats` với `useCallback` + `requestIdRef`, thêm trạng thái `loading`, `isRefreshing`, `fetchError`, `lastUpdated` và gọi lại khi quay về tab `Tổng quan` hoặc khi người dùng bấm `Làm mới`.
- [x] [T002] [US2] Cập nhật header Manager Dashboard trong `velaro-frontend/src/pages/manager/Dashboard.jsx`: Việt hóa `"Welcome back, Manager"` thành `"Bảng điều khiển Quản lý"`, bổ sung nút `"Làm mới"` kèm icon `RefreshCw` xoay khi đang tải và hiển thị mốc thời gian cập nhật gần nhất.
- [x] [T003] [US1] Nâng cấp trạng thái loading cho 3 thẻ KPI và 2 biểu đồ (`Doanh thu & Đơn hàng`, `Tỷ trọng Danh mục` + 2 ô `Tổng sản phẩm`/`Danh mục hiện có`) bằng skeleton `animate-pulse` + spinner kèm dòng thông báo đang tải; chỉ hiển thị `"Chưa có dữ liệu"` khi `loading === false` và không lỗi; bổ sung trạng thái lỗi có nút `"Thử lại"`.

---

## Phase 2: Navbar Localization & Friendly Navigation (`US-02`, `US-03`)

- [x] [T004] [US2] Việt hóa `dashboardTitle` trong `velaro-frontend/src/components/layout/Navbar.jsx` (`"Trang quản lý"`, `"Trang nhân viên"`, `"Trang quản trị"`, `"Bảng điều khiển"`) đồng bộ cho cả Desktop Dropdown và Mobile Drawer.
- [x] [T005] [US3] Tối ưu thanh điều hướng Desktop Navbar trong `velaro-frontend/src/components/layout/Navbar.jsx` theo phương án người dùng chốt tại Review Gate (mặc định Phương án 1: bỏ `"Trang chủ"` trên desktop, thêm `title="Về trang chủ"` cho Logo, bổ sung liên kết trực tiếp `{dashboardTitle}` cho vai trò nội bộ và `"Combo ưu đãi"` (`/combos`)), đảm bảo không tràn ngang ở breakpoint `md` (`768px+`).

---

## Phase 3: Verification (`US-01`, `US-02`, `US-03`)

- [x] [T006] [US1] Chạy `npm --prefix velaro-frontend test` và `npm --prefix velaro-frontend run build` xác nhận exit code `0`, không lỗi cú pháp hoặc bundling.
- [x] [T007] [US3] Cập nhật trạng thái `[x]` toàn bộ task trong `tasks.md` và báo cáo kết quả kèm hướng dẫn kiểm thử giao diện.
