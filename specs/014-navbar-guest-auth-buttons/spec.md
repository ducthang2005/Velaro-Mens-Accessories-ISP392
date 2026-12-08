# Feature Specification: Hiển thị rõ ràng nút Đăng nhập & Đăng ký cho Guest trên Navbar (`014-navbar-guest-auth-buttons`)

**Feature Branch**: `014-navbar-guest-auth-buttons`
**Created**: 2026-12-06
**Status**: Implemented
**Target Scope**: `velaro-frontend/src/components/layout/Navbar.jsx` (Frontend UI/UX, không thay đổi Backend)

---

## Bối cảnh & Vấn đề hiện tại

1. Trên thanh điều hướng (`Navbar.jsx`), khi người dùng là **khách vãng lai (Guest - chưa đăng nhập)**:
   - Ở giao diện **Desktop**, khu vực bên phải chỉ hiển thị một nút `[Icon User] Tài khoản` (khi click mới điều hướng sang `/login`), hoàn toàn không có nhãn **"Đăng nhập"** hay nút **"Đăng ký"** rõ ràng. Điều này gây khó khăn cho người dùng mới nhận biết nơi đăng nhập hoặc tạo tài khoản.
   - Ở giao diện **Mobile Drawer**, phần cuối menu chỉ hiển thị một dòng link chữ đơn giản `"Đăng nhập"`, thiếu nút **"Đăng ký"** và chưa có phân cấp thị giác rõ ràng.
2. Khi người dùng **đã đăng nhập**, hành vi hiển thị tên tài khoản (`userDisplayName`), dropdown vai trò (`Người dùng`, `Nhân viên`, `Quản lý`, `Quản trị viên`), các liên kết tài khoản và nút đăng xuất từ feature `013-navbar-account-identity-ui` phải được **giữ nguyên 100%**.

---

## User Stories

### US-01: Hiển thị nút "Đăng nhập" và "Đăng ký" trực quan trên Desktop Navbar cho Guest
Là khách truy cập chưa đăng nhập (Guest) trên màn hình Desktop/Tablet (`md` trở lên), tôi muốn nhìn thấy ngay hai nút riêng biệt **"Đăng nhập"** và **"Đăng ký"** trên thanh Navbar để dễ dàng truy cập trang đăng nhập (`/login`) hoặc đăng ký tài khoản mới (`/register`) chỉ với một cú click.

**Acceptance Scenarios**:
1. **Given** người dùng chưa đăng nhập (`user === null`), **When** xem thanh Navbar ở viewport Desktop (`md` trở lên), **Then**:
   - Không hiển thị nút chung chung `"Tài khoản"`.
   - Hiển thị rõ ràng hai nút hành động: **"Đăng nhập"** (điều hướng tới `ROUTES.LOGIN`) và **"Đăng ký"** (điều hướng tới `ROUTES.REGISTER`).
   - Nút **"Đăng nhập"** mang phong cách tinh gọn (text/outline nhẹ), nút **"Đăng ký"** mang phong cách nút CTA nổi bật theo bảng màu Luxury của Velaro (charcoal `#25282b` / gold `#a77d45` ở Light Mode và `#cca43b` ở Dark Mode), đồng bộ bo góc hài hòa với thanh tìm kiếm.
   - Không làm vỡ layout, không xuống dòng chữ (`whitespace-nowrap`), và vẫn giữ nguyên nút Giỏ hàng cùng nút chuyển Dark/Light mode bên cạnh.
2. **Given** người dùng đang ở trang `/login` hoặc `/register`, **When** nhìn lên Navbar, **Then** trạng thái nút tương ứng vẫn hiển thị rõ ràng, dễ nhìn ở cả Light Mode và Dark Mode.

### US-02: Hiển thị cụm nút "Đăng nhập" và "Đăng ký" rõ ràng trên Mobile Navigation Drawer cho Guest
Là khách truy cập chưa đăng nhập (Guest) trên thiết bị di động (`< md`), tôi muốn khi mở Mobile Navigation Drawer sẽ thấy ngay cụm nút **"Đăng nhập"** và **"Đăng ký"** nổi bật để thao tác thuận tiện.

**Acceptance Scenarios**:
1. **Given** người dùng chưa đăng nhập (`user === null`), **When** mở Mobile Navigation Drawer, **Then**:
   - Hiển thị cụm 2 nút song song **"Đăng nhập"** (nút viền/outline) và **"Đăng ký"** (nút nền nổi bật).
   - Khi nhấn vào một trong hai nút, Drawer tự động đóng (`setIsMobileOpen(false)`) và điều hướng chính xác sang `/login` hoặc `/register`.

### US-03: Bảo toàn hoàn toàn giao diện Navbar cho người dùng đã đăng nhập
Là người dùng đã đăng nhập (`CUSTOMER`, `STAFF`, `MANAGER`, `ADMIN`), tôi muốn Navbar vẫn hiển thị tên tài khoản (`userDisplayName`) và dropdown menu tài khoản/vai trò như hiện tại mà không bị ảnh hưởng bởi thay đổi dành cho Guest.

**Acceptance Scenarios**:
1. **Given** người dùng đã đăng nhập (`user !== null`), **When** xem Navbar trên Desktop hoặc Mobile, **Then**:
   - Desktop tiếp tục hiển thị `[UserRound] {userDisplayName}` và mở dropdown tài khoản bình thường.
   - Mobile tiếp tục hiển thị thông tin tên tài khoản + nhãn vai trò + link `"Hồ sơ của tôi"` (hoặc dashboard tương ứng) như trước.

---

## Functional Requirements

- **FR-01**: Cập nhật khu vực tài khoản Desktop trong `velaro-frontend/src/components/layout/Navbar.jsx`:
  - Tách rõ 2 nhánh điều kiện `user ? (...) : (...)`.
  - Khi `!user`: render nhóm 2 liên kết `Link` sử dụng hằng số `ROUTES.LOGIN` và `ROUTES.REGISTER` từ `src/constants/routes.js`:
    - Nút **"Đăng nhập"** (`ROUTES.LOGIN`): kiểu nút nhẹ/outline, hiệu ứng hover chuyển sắc vàng đồng Velaro (`#9b7541` / `#cca43b`).
    - Nút **"Đăng ký"** (`ROUTES.REGISTER`): kiểu nút CTA bo tròn (`rounded-full`), nền `#25282b` chữ `#fbf9f5` (hover `#a77d45`) ở Light Mode, và nền `#cca43b` chữ `#171614` (hover `#d8b454`) ở Dark Mode.
  - Đảm bảo `shrink-0` và `whitespace-nowrap` để giữ layout ổn định trên mọi độ rộng màn hình (`md`, `lg`, `xl`, `2xl`).
- **FR-02**: Cập nhật khu vực tài khoản Mobile Drawer trong `velaro-frontend/src/components/layout/Navbar.jsx`:
  - Khi `!user`: render lưới 2 cột (`grid-cols-2 gap-2.5`) gồm nút **"Đăng nhập"** (`ROUTES.LOGIN`) và nút **"Đăng ký"** (`ROUTES.REGISTER`), cả hai đều gọi `onClick={() => setIsMobileOpen(false)}`.
  - Khi `user`: giữ nguyên phần hiển thị thông tin người dùng và link `"Hồ sơ của tôi"`.
- **FR-03**: Không thay đổi bất kỳ API, route hay file Backend nào (Bounded Change chỉ trong `velaro-frontend`).

---

## Success Criteria

- **SC-01**: Khách chưa đăng nhập (Guest) nhìn thấy rõ ngay 2 nút **"Đăng nhập"** và **"Đăng ký"** ở cả Desktop Navbar và Mobile Navigation Drawer, hỗ trợ đầy đủ Light Mode và Dark Mode.
- **SC-02**: Click **"Đăng nhập"** điều hướng đúng tới `/login`, click **"Đăng ký"** điều hướng đúng tới `/register`; trên Mobile đồng thời tự động đóng drawer.
- **SC-03**: Người dùng đã đăng nhập vẫn giữ nguyên 100% trải nghiệm hiển thị tên tài khoản & dropdown như trước.
- **SC-04**: `npm --prefix velaro-frontend run build` thành công với exit code `0`, không lỗi bundling hoặc ESLint.
