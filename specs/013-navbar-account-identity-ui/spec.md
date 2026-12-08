# Feature Specification: Hiển thị Tên Tài Khoản & Nhãn Vai Trò Tiếng Việt trên Navbar (`013-navbar-account-identity-ui`)

**Feature Branch**: `013-navbar-account-identity-ui`
**Created**: 2026-12-06
**Status**: Draft (Review Gate)
**Target Scope**: `velaro-backend/velaro-backend/` (`LoginResponse`, `AuthService`), `velaro-frontend/` (`AuthContext`, `Navbar`, `Profile`)

---

## Bối cảnh & Vấn đề hiện tại

1. Trên thanh điều hướng (`Navbar.jsx`), khi người dùng đã đăng nhập với vai trò `customer`:
   - Nút tài khoản góc phải vẫn hiển thị chữ cố định **"Tài khoản"** thay vì tên tài khoản (`fullName`) của họ.
   - Bên trong menu dropdown tài khoản, dòng tiêu đề vẫn hiển thị **"Khách hàng"** thay vì tên tài khoản kèm nhãn vai trò chi tiết dễ nhận diện (ví dụ: **"Người dùng"** cho `customer`, **"Nhân viên"** cho `staff`, **"Quản lý"** cho `manager`, **"Quản trị viên"** cho `admin`).
2. Nguyên nhân gốc rễ phía Backend:
   - `LoginResponse.java` hiện chỉ trả về 4 trường (`token`, `email`, `role`, `avatarUrl`), **chưa trả về `fullName`**, nên `AuthContext.jsx` luôn lưu `user.fullName = undefined` sau khi đăng nhập (cả đăng nhập thường lẫn Google OAuth).

---

## User Stories

### US-01: Trả về `fullName` trong API Đăng nhập & Tự động đồng bộ cho phiên đã đăng nhập
Là người dùng đã đăng nhập (bằng Email/Password hoặc Google OAuth), tôi muốn hệ thống luôn có sẵn `fullName` trong `AuthContext` ngay sau khi đăng nhập (và tự động bổ sung qua `/api/accounts/profile` cho các phiên cũ đang lưu trong `localStorage`) để giao diện luôn hiển thị đúng tên của tôi mà không cần đăng xuất đăng nhập lại.

**Acceptance Scenarios**:
1. **Given** người dùng gọi `POST /api/auth/login` hoặc `POST /api/auth/google`, **When** xác thực thành công, **Then** `LoginResponse` trả về đầy đủ `token`, `email`, `role`, `avatarUrl`, và `fullName`.
2. **Given** trình duyệt đang lưu phiên đăng nhập cũ trong `localStorage` chưa có `fullName`, **When** `AuthProvider` khởi tạo kèm `token` hợp lệ, **Then** tự động gọi `GET /api/accounts/profile` để đồng bộ `fullName` (và `avatarUrl`) vào `AuthContext` & `localStorage`.

### US-02: Hiển thị Tên tài khoản trên nút Navbar & Nhãn vai trò tiếng Việt trong Dropdown
Là người dùng truy cập website Velaro, tôi muốn:
- Nút tài khoản trên thanh Navbar hiển thị **tên tài khoản** của tôi (thay vì chữ `"Tài khoản"`, chỉ hiển thị `"Tài khoản"` khi chưa đăng nhập).
- Đầu dropdown tài khoản hiển thị **tên tài khoản** nổi bật, kèm **nhãn vai trò tiếng Việt** dễ nhận diện (`Người dùng`, `Nhân viên`, `Quản lý`, `Quản trị viên`) và email bên dưới.

**Acceptance Scenarios**:
1. **Given** người dùng chưa đăng nhập, **When** xem thanh Navbar, **Then** nút tài khoản vẫn hiển thị `"Tài khoản"`.
2. **Given** người dùng `customer` tên `"Nguyễn Đức Thắng"` đã đăng nhập, **When** xem Navbar và mở dropdown tài khoản, **Then**:
   - Nút trên Navbar hiển thị tên `"Nguyễn Đức Thắng"` (cắt gọn `truncate` tối đa khoảng `140px` nếu tên dài để không vỡ bố cục).
   - Header của dropdown hiển thị tên `"Nguyễn Đức Thắng"`, badge/nhãn vai trò `"Người dùng"`, và email `thangdaptrai2005@gmail.com` ở dòng dưới.
3. **Given** người dùng đổi tên trong trang Hồ sơ (`Profile.jsx`), **When** lưu thành công, **Then** `AuthContext.updateUser({ fullName })` cập nhật ngay tên hiển thị trên Navbar.

---

## Functional Requirements

- **FR-01**: Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/dto/response/LoginResponse.java` bổ sung trường `private String fullName;`.
- **FR-02**: Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/AuthService.java` truyền `account.getFullName()` vào `LoginResponse` tại cả `login(...)` và `googleLogin(...)`.
- **FR-03**: Cập nhật `velaro-frontend/src/context/AuthContext.jsx` tự động hydrate `fullName` (và `avatarUrl`) qua `api.get(API_ENDPOINTS.ACCOUNT_PROFILE)` nếu phát hiện phiên cũ đang đăng nhập (`user && token && !user.fullName`), không làm vỡ phiên nếu request lỗi.
- **FR-04**: Cập nhật `velaro-frontend/src/components/layout/Navbar.jsx`:
  - Chuẩn hóa mapping nhãn vai trò tiếng Việt: `customer` → `"Người dùng"`, `staff` → `"Nhân viên"`, `manager` → `"Quản lý"`, `admin` → `"Quản trị viên"`.
  - Tính `accountName = user?.fullName?.trim() || user?.email?.split("@")[0] || userRoleLabel`.
  - Nút tài khoản trên Navbar: khi `user` tồn tại thì hiển thị `accountName` (với `max-w-[140px] truncate`), khi chưa đăng nhập hiển thị `"Tài khoản"`.
  - Header dropdown tài khoản: hiển thị `accountName` đậm rõ ràng, kèm pill/badge nhỏ hiển thị `userRoleLabel` (ví dụ `Người dùng`), và dòng `user.email` ngay bên dưới.
  - Đồng bộ hiển thị tên & vai trò tương ứng trên Mobile Navigation Drawer nếu đang đăng nhập.
- **FR-05**: Rà soát `velaro-frontend/src/pages/customer/Profile.jsx` (nếu có thao tác cập nhật `fullName` thì gọi `updateUser({ fullName })` để đồng bộ tức thì lên Navbar).

---

## Success Criteria

- **SC-01**: `.\mvnw.cmd -B test` trong `velaro-backend/velaro-backend` pass 100% (`BUILD SUCCESS`).
- **SC-02**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` đạt exit code `0`.
- **SC-03**: Khi người dùng đăng nhập (kể cả phiên cũ đang mở sẵn trên trình duyệt), Navbar hiển thị tên tài khoản thay cho `"Tài khoản"` và dropdown hiển thị tên tài khoản + nhãn `"Người dùng"` + email rõ ràng, thẩm mỹ theo bảng màu Velaro.
