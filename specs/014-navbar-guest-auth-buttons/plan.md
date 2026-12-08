# Implementation Plan: Hiển thị rõ ràng nút Đăng nhập & Đăng ký cho Guest trên Navbar

**Branch**: `014-navbar-guest-auth-buttons` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

## Summary

Cải thiện trải nghiệm người dùng cho khách vãng lai (Guest — chưa đăng nhập) trên thanh điều hướng (`Navbar.jsx`) bằng cách thay thế nút chung chung `"Tài khoản"` bằng hai nút rõ ràng **"Đăng nhập"** (`/login`) và **"Đăng ký"** (`/register`) ở cả Desktop Navbar và Mobile Navigation Drawer, tuân thủ bảng màu Luxury của Velaro (Light & Dark mode) và bảo toàn 100% giao diện cho người dùng đã đăng nhập.

## Technical Context

- **Language / Framework**: React 19, Vite, Tailwind CSS, React Router v7, `lucide-react`
- **Routing Constants**: `ROUTES.LOGIN` (`/login`), `ROUTES.REGISTER` (`/register`) trong `velaro-frontend/src/constants/routes.js`
- **Auth State**: `useAuth()` từ `velaro-frontend/src/context/AuthContext.jsx` (`user === null` cho Guest)
- **Backend Impact**: Không có (0 thay đổi phía Spring Boot / Database / API)
- **Scope (Bounded Change)**: Chỉ chỉnh sửa `velaro-frontend/src/components/layout/Navbar.jsx`

## Constitution Check

| Nguyên tắc | Đánh giá |
|---|---|
| Frontend Tech Stack (React 19, Tailwind, React Router v7) | Đạt — sử dụng `<Link>` với `ROUTES.LOGIN` và `ROUTES.REGISTER` từ `src/constants/routes.js`. |
| Không hardcode URL / Route | Đạt — sử dụng hằng số `ROUTES`. |
| Bounded Change & Bảo toàn dữ liệu/logic cũ | Đạt — chỉ tách nhánh render cho trạng thái `!user`, giữ nguyên nhánh `user` (tên hiển thị, role badge, dropdown, logout). |
| Verification Gate | Chạy `npm --prefix velaro-frontend run build` (và `lint` nếu có) đạt exit code `0`. |

## UI/UX Architecture Design

### 1. Desktop Navbar (`md` trở lên — `Navbar.jsx`)
- Khi `user` tồn tại (đã đăng nhập): **Giữ nguyên** block `<div className="relative" ref={dropdownRef}>` với nút `[UserRound] {userDisplayName}` và menu dropdown.
- Khi `!user` (Guest): Render cụm 2 nút gọn gàng `flex items-center gap-2 shrink-0`:
  1. **Đăng nhập** (`<Link to={ROUTES.LOGIN}>`):
     - Kiểu chữ/viền tinh tế: `rounded-full border border-[#ded8ce] px-3.5 py-1.5 text-xs font-medium text-[#25282b] hover:border-[#a77d45] hover:text-[#9b7541] dark:border-white/15 dark:text-[#e8e3da] dark:hover:border-[#cca43b] dark:hover:text-[#cca43b] transition-colors whitespace-nowrap`
     - Icon nhẹ `LogIn` (từ `lucide-react`, `h-3.5 w-3.5`) hoặc chữ thuần tinh gọn — dùng `LogIn` nhỏ `h-3.5 w-3.5` giúp nhận diện ngay từ cái nhìn đầu tiên.
  2. **Đăng ký** (`<Link to={ROUTES.REGISTER}>`):
     - Kiểu CTA Luxury nổi bật đồng bộ với SearchBar bo tròn và nút hero: `rounded-full bg-[#25282b] px-4 py-1.5 text-xs font-semibold text-[#fbf9f5] hover:bg-[#a77d45] dark:bg-[#cca43b] dark:text-[#171614] dark:hover:bg-[#d8b454] transition-colors whitespace-nowrap shadow-2xs`
- Khoảng cách tổng thể khu vực Right Controls (`gap-4 lg:gap-5`): đảm bảo SearchBar (`xl:block`), divider, cụm nút Đăng nhập/Đăng ký, Giỏ hàng và nút Dark/Light mode cân đối trên màn hình `1280px` và `1440px` mà không bị chật hay tràn dòng.

### 2. Mobile Navigation Drawer (`< md` — `Navbar.jsx`)
- Khi `user` tồn tại: **Giữ nguyên** block thông tin tài khoản + role badge + link `"Hồ sơ của tôi"`.
- Khi `!user` (Guest): Thay dòng `<Link to={ROUTES.LOGIN}>Đăng nhập</Link>` bằng cụm 2 nút đối xứng:
  ```jsx
  <div className="grid grid-cols-2 gap-2.5 pt-3">
      <Link to={ROUTES.LOGIN} onClick={() => setIsMobileOpen(false)} ...>
          Đăng nhập
      </Link>
      <Link to={ROUTES.REGISTER} onClick={() => setIsMobileOpen(false)} ...>
          Đăng ký
      </Link>
  </div>
  ```
  - Nút **Đăng nhập**: viền nhẹ `border-[#ded8ce] dark:border-white/15`, chữ `#25282b` / `#f5f0e8`.
  - Nút **Đăng ký**: nền nổi bật `bg-[#25282b] text-[#fbf9f5] dark:bg-[#cca43b] dark:text-[#171614]`.

## Verification Plan

1. Chạy `npm --prefix velaro-frontend run build` để kiểm tra biên dịch Vite & Tailwind không lỗi.
2. Kiểm tra trực quan (hoặc hướng dẫn kiểm thử) ở cả 2 trạng thái:
   - Guest (`!user`): Desktop & Mobile, Light & Dark mode, click thử nút **Đăng nhập** → `/login` và **Đăng ký** → `/register`.
   - Logged-in (`user`): xác nhận vẫn hiển thị tên tài khoản + dropdown vai trò bình thường.
