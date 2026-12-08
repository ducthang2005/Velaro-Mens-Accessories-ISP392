# Tasks: Hiển thị Tên Tài Khoản & Nhãn Vai Trò Tiếng Việt trên Navbar (`013`)

**Input**: `spec.md`, `plan.md` | **Scope**: `velaro-backend/velaro-backend/`, `velaro-frontend/`

---

## Phase 1: Backend Login DTO & AuthService (`US-01`)

- [x] [T001] [US1] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/dto/response/LoginResponse.java` bổ sung trường `private String fullName;`.
- [x] [T002] [US1] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/AuthService.java` truyền `account.getFullName()` khi khởi tạo `LoginResponse` ở cả `login(...)` và `googleLogin(...)`.

---

## Phase 2: Frontend AuthContext Hydration & Navbar Identity UI (`US-01`, `US-02`)

- [x] [T003] [US1] Cập nhật `velaro-frontend/src/context/AuthContext.jsx` tự động gọi `api.get(API_ENDPOINTS.ACCOUNT_PROFILE)` khi phiên đang đăng nhập (`user && token`) bị thiếu `fullName` để đồng bộ tên tài khoản & avatar mà không cần đăng nhập lại.
- [x] [T004] [US2] Cập nhật `velaro-frontend/src/components/layout/Navbar.jsx`:
  - Chuẩn hóa nhãn vai trò tiếng Việt (`customer` → `"Người dùng"`, `staff` → `"Nhân viên"`, `manager` → `"Quản lý"`, `admin` → `"Quản trị viên"`).
  - Nút tài khoản trên Navbar hiển thị tên tài khoản (`fullName` rút gọn với `truncate`) khi đã đăng nhập, chỉ hiển thị `"Tài khoản"` khi chưa đăng nhập.
  - Header của dropdown tài khoản hiển thị tên tài khoản nổi bật, kèm badge vai trò (`Người dùng`, ...) và dòng email bên dưới; đồng bộ hiển thị trên Mobile Drawer.
- [x] [T005] [US2] Kiểm tra và cập nhật `velaro-frontend/src/pages/customer/Profile.jsx` đảm bảo gọi `updateUser({ fullName })` khi người dùng cập nhật tên hồ sơ.

---

## Phase 3: Verification (`US-01`, `US-02`)

- [x] [T006] [US1] Chạy `.\mvnw.cmd -B test` trong `velaro-backend/velaro-backend` xác nhận `BUILD SUCCESS`.
- [x] [T007] [US2] Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` xác nhận exit code `0`, đánh dấu `[x]` trong `tasks.md` và báo cáo kết quả.
