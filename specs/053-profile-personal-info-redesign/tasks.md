# Tasks: Thiết kế lại UI trang thông tin cá nhân

**Input**: Design documents from `specs/053-profile-personal-info-redesign/`  
**Prerequisites**: `spec.md`, `plan.md`

- [x] [T001] [US1] Thiết kế lại khung trang `velaro-frontend/src/pages/customer/Profile.jsx` theo bố cục 2 cột hiện đại (Sidebar định danh + avatar không bị cắt bởi Navbar + trạng thái upload avatar + menu tab & nút Đăng xuất gọn gàng).
- [x] [T002] [US2] Thiết kế lại `velaro-frontend/src/components/profile/ProfileView.jsx` với lưới thẻ thông tin có icon, định dạng ngày sinh `DD/MM/YYYY`, ô Email đăng nhập, nút Chỉnh sửa và khu vực Bảo mật tài khoản (Đổi mật khẩu).
- [x] [T003] [US3] Đồng bộ hóa UI input/button/responsive trong `velaro-frontend/src/components/profile/ProfileEditForm.jsx` và `velaro-frontend/src/components/auth/ChangePasswordForm.jsx` (giữ nguyên toàn bộ logic validate và OTP, dọn code thừa).
- [x] [T004] [US1] Chạy `npm run build` trong `velaro-frontend` để kiểm chứng biên dịch và không có lỗi cú pháp/CSS.
