# Implementation Plan: Thiết kế lại UI trang thông tin cá nhân

**Branch**: `053-profile-personal-info-redesign` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Nâng cấp giao diện trang **Hồ sơ cá nhân** (`/customer/profile`) sang bố cục 2 cột hiện đại theo ngôn ngữ thiết kế luxury gold/ivory & dark mode của Velaro, khắc phục dứt điểm lỗi avatar bị thanh Navbar cắt đầu, đồng bộ phong cách hiển thị thông tin, form chỉnh sửa và form đổi mật khẩu. Giải pháp tối giản theo **Ponytail mode**: chỉ chỉnh 4 file Frontend có sẵn, **0** dependency mới, **0** thay đổi Backend hay API.

## Technical Context

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, `lucide-react` (`velaro-frontend`)
- **Theme Tokens**: `bg-primary`, `bg-secondary`, `bg-tertiary`, `text-textPrimary`, `text-textSecondary`, `text-textMuted`, `border-borderColor`, `accentGold` (hỗ trợ cả Light & Dark mode)
- **Backend / API**: Giữ nguyên `profileService` (`getProfile`, `updateProfile`, `uploadAvatar`, `initChangePassword`, `changePassword`) và DTO `ProfileResponse`.

## Design Changes (4 Files)

### 1. `velaro-frontend/src/pages/customer/Profile.jsx`
- Đổi khung trang sang `max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10`.
- Bố cục `grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8`.
- **Sidebar (`lg:col-span-4 lg:sticky lg:top-24 self-start`)**:
  - Thẻ định danh có dải nhấn mảnh màu vàng champagne trên cùng (`bg-gradient-to-r` hoặc border/bar `accentGold`).
  - Avatar `w-20 h-20` nằm gọn bên trong thẻ (bỏ hoàn toàn `absolute -top-12 sm:-top-16`), ảnh dùng `object-cover object-top`, vòng viền `ring-2 ring-accentGold/35`.
  - Nút upload icon `Camera` (`lucide-react`), thêm state `uploadingAvatar` để hiển thị spinner/disable trong lúc tải ảnh tránh double-upload.
  - Badge `Thành viên Velaro` (`whitespace-nowrap`), tên `profile.fullName || 'Khách hàng Velaro'` dùng `font-luxury`, email bên dưới.
  - Menu 3 tab (`Thông tin cá nhân`, `Sổ địa chỉ`, `Thông báo`) kèm icon `lucide-react` (`User`, `MapPin`, `Bell`), trạng thái active rõ ràng (trên mobile bố trí gọn không tràn).
  - Nút `Đăng xuất` (`LogOut`) đặt gọn cuối sidebar.
- **Main Card (`lg:col-span-8 rounded-2xl border border-borderColor bg-primary p-5 sm:p-8 shadow-sm`)**:
  - Render `ProfileView` / `ProfileEditForm` / `ChangePasswordForm` / `AddressBook` / `NotificationPreferencesPanel` theo tab và trạng thái hiện tại.

### 2. `velaro-frontend/src/components/profile/ProfileView.jsx`
- Header khu vực: tiêu đề `Thông tin cá nhân` (`text-balance`), mô tả ngắn (`text-pretty`), nút CTA `Chỉnh sửa` (icon `Pencil`, `bg-accentGold text-black whitespace-nowrap`).
- Lưới `grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4` gồm 4 ô thông tin:
  - `Họ và tên` (icon `User`)
  - `Số điện thoại` (icon `Phone`)
  - `Giới tính` (icon `Users` hoặc tương đương từ `lucide-react`)
  - `Ngày sinh` (icon `Calendar`) — thêm helper nhỏ định dạng `YYYY-MM-DD` → `DD/MM/YYYY`
- Ô `sm:col-span-2` cho `Địa chỉ email` (icon `Mail`) kèm badge `Email đăng nhập` (`whitespace-nowrap`).
- Mỗi ô dạng card-tile nhẹ (`bg-secondary/40 border border-borderColor/80 rounded-xl p-4`), icon trong khung `bg-accentGold/10 text-accentGold`.
- Phân khu `Bảo mật tài khoản` bên dưới đường kẻ mảnh (`border-t border-borderColor`) với thẻ `Mật khẩu đăng nhập` + nút `Đổi mật khẩu` (icon `KeyRound`, `whitespace-nowrap`).
- Dọn import `useAuth` không dùng.

### 3. `velaro-frontend/src/components/profile/ProfileEditForm.jsx`
- Nâng cấp header và form sang input bo góc `rounded-xl border border-borderColor bg-secondary/35` có focus ring `accentGold` (`focus:border-accentGold focus:ring-2 focus:ring-accentGold/20`), label rõ ràng, responsive `grid-cols-1 sm:grid-cols-2`.
- Nút `Hủy` và `Lưu thay đổi` (`bg-accentGold text-black whitespace-nowrap`) đồng bộ với `NotificationPreferencesPanel`.
- Giữ nguyên toàn bộ `validateInfo`, `handleInfoChange`, `handleSaveInfo`, `profileService.updateProfile`.
- Xóa hàm chết `handleAvatarUpload` không được dùng.

### 4. `velaro-frontend/src/components/auth/ChangePasswordForm.jsx`
- Đồng bộ tiêu đề, input `rounded-xl border border-borderColor bg-secondary/35`, nút `Hủy` / `Đổi mật khẩu` (`bg-accentGold text-black whitespace-nowrap`) và modal OTP sang phong cách mới của Velaro (tương thích tốt Light & Dark Mode).
- Giữ nguyên 100% logic `validatePassword`, `initChangePassword`, `changePassword`, `handleResendOtp`.

## Non-Goals (Ponytail Discipline)

- Không thay đổi API hay code Backend.
- Không sửa `AddressBook.jsx` hay `NotificationPreferencesPanel.jsx`.
- Không thêm thư viện ngoài hay dependency mới.
