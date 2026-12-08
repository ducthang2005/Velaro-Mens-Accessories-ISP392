# Implementation Plan: Hiển thị Tên Tài Khoản & Nhãn Vai Trò Tiếng Việt trên Navbar (`013-navbar-account-identity-ui`)

**Feature Branch**: `013-navbar-account-identity-ui`
**Spec**: [spec.md](./spec.md)
**Scope**: `velaro-backend/velaro-backend/` (2 files) + `velaro-frontend/` (3 files)

---

## 1. Kiến trúc Giải pháp

### 1.1 Backend (`velaro-backend/velaro-backend/`)
1. **`LoginResponse.java`**:
   - Thêm trường `private String fullName;` (để không phá vỡ tính tương thích DTO, chỉ mở rộng response JSON bằng thêm field `fullName`).
2. **`AuthService.java`**:
   - Tại `login(...)` (dòng 50) và `googleLogin(...)` (dòng 194): trả `new LoginResponse(token, account.getEmail(), account.getRole(), account.getAvatarUrl(), account.getFullName())`.

### 1.2 Frontend (`velaro-frontend/`)
1. **`src/context/AuthContext.jsx`**:
   - Thêm `useEffect` kiểm tra khi có `token` và `user` nhưng thiếu `user.fullName`: gọi `api.get(API_ENDPOINTS.ACCOUNT_PROFILE)` (qua Axios instance tập trung `src/services/api.js`) để lấy `fullName` và `avatarUrl`, cập nhật vào `user` + `localStorage` để các phiên đăng nhập cũ hiển thị ngay tên thật mà không cần đăng nhập lại.
   - Đảm bảo `logout()` cũng có thể gọi giữ sạch state như cũ.
2. **`src/components/layout/Navbar.jsx`**:
   - Mapping nhãn vai trò tiếng Việt:
     - `ROLES.ADMIN` → `"Quản trị viên"`
     - `ROLES.MANAGER` → `"Quản lý"`
     - `ROLES.STAFF` → `"Nhân viên"`
     - `ROLES.CUSTOMER` (mặc định) → `"Người dùng"`
   - `accountName = user?.fullName?.trim() || user?.email?.split("@")[0] || userRoleLabel`.
   - **Nút trigger trên Navbar (Desktop)**:
     - Chưa đăng nhập: `"Tài khoản"`.
     - Đã đăng nhập: `<span className="max-w-[140px] truncate">{accountName}</span>` (kèm `title={accountName}` khi hover).
   - **Dropdown Header (Desktop)**:
     ```jsx
     <div className="border-b border-[#ded8ce] px-3 py-2.5 dark:border-white/10">
         <div className="flex items-center justify-between gap-2">
             <p className="truncate text-sm font-semibold text-[#25282b] dark:text-[#f5f0e8]">
                 {accountName}
             </p>
             <span className="shrink-0 rounded-full border border-[#a77d45]/35 bg-[#a77d45]/10 px-2 py-0.5 text-[10px] font-semibold text-[#9b7541] dark:border-[#cca43b]/40 dark:bg-[#cca43b]/15 dark:text-[#cca43b]">
                 {userRoleLabel}
             </span>
         </div>
         <p className="mt-0.5 truncate text-xs text-textSecondary">{user.email}</p>
     </div>
     ```
   - **Mobile Drawer**: Khi đã đăng nhập, hiển thị tên tài khoản + badge vai trò ngắn gọn phía trên mục `"Hồ sơ của tôi"`.
3. **`src/pages/customer/Profile.jsx`**:
   - Kiểm tra nơi lưu cập nhật hồ sơ (`fullName`); nếu chưa gọi `updateUser({ fullName })` thì bổ sung để khi đổi tên trong Hồ sơ, Navbar cập nhật tức thì.

---

## 2. Kiểm tra Tuân thủ Hiến pháp (`constitution.md`)

- **Backend**: Chỉ mở rộng DTO `LoginResponse`, không expose Entity `Account`.
- **Frontend**: Gọi API qua `src/services/api.js` và `API_ENDPOINTS.ACCOUNT_PROFILE` từ `src/constants/apiEndpoints.js`, tuyệt đối không hardcode URL.
- **Verification Gate**: Chạy `.\mvnw.cmd -B test` (Backend) và `npm --prefix velaro-frontend run lint`, `test`, `build` (Frontend).
