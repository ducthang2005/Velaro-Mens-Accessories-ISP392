# Plan 003 — Đồng Bộ Giao Diện Trang Quên Mật Khẩu (Forgot Password UI)

**Feature**: 003-forgot-password-ui  
**Updated**: 2026-11-16  
**Tech Stack**: React 19 · Tailwind CSS · React Router v7 · Lucide Icons

---

## 1. Kiến Trúc & Cấu Trúc Bố Cục

```
┌────────────────────────────────────────────────────────┐
│                        MAIN                            │
│  (grid grid-cols-1 lg:grid-cols-12 bg-[#fbf9f5])       │
├──────────────────────────┬─────────────────────────────┤
│   LEFT (lg:col-span-7)   │    RIGHT (lg:col-span-5)    │
│  - Boutique Imagery Hero │  - Top Nav: Back & Register │
│  - Amber Vignette        │  - Form Container (max-400) │
│  - Editorial Typography  │    + Badge & Title Serif    │
│  - Quote & Copyright     │    + Steps Form (1, 2, 3)   │
│                          │    + Submit Button Luxury   │
│                          │    + Back to Login Link     │
│                          │  - Footer: Legal Links      │
└──────────────────────────┴─────────────────────────────┘
```

---

## 2. Chi Tiết Thành Phần Giao Diện

### 2.1 Cột Trái (Luxury Boutique Showcase)
- Sử dụng asset: `import boutiqueHero from "../../assets/images/velaro-boutique-hero.webp";`
- Thay thế hoàn toàn `loginImg` đen cũ.
- Lớp phủ:
  - `bg-gradient-to-t from-[#181613] via-[#181613]/60 to-[#181613]/40`
  - `bg-[radial-gradient(circle_at_top_right,rgba(167,125,69,0.3),transparent_65%)]`
- Typography:
  - Tag: "TINH HOA PHỤ KIỆN QUÝ ÔNG" (`text-[#c9a368]`)
  - Title: "Thanh lịch từ những điều tinh tế." (`font-luxury text-[#fbf9f5]`)
  - Accent Line: `w-16 h-0.5 bg-[#a77d45]`
  - Desc: "Bộ sưu tập phụ kiện nam cao cấp..."
  - Footer trái: "© 2026 VELARO" | “Chi tiết tạo nên đẳng cấp.”

### 2.2 Cột Phải (Form Khôi Phục Mật Khẩu)
- Top bar:
  - Nút: `<Link to="/">` với icon `ArrowLeft` và chữ "Quay lại trang chủ"
  - Phải: "Chưa có tài khoản?" + Link `/register` ("Đăng ký")
- Form Content:
  - Badge: "KHÔNG GIAN ĐẶC QUYỀN" (màu `#a77d45`, tracking rộng)
  - Tiêu đề: "Quên mật khẩu" (`font-luxury text-3xl sm:text-4xl text-[#25282b]`)
  - Thông điệp theo từng step (Email ➔ OTP ➔ Mật khẩu mới)
  - Input styling:
    - Bo góc `rounded-xl`
    - Nền trắng `bg-white`, viền `#ded8ce`, text `#25282b`
    - Focus: `focus:border-[#a77d45] focus:ring-2 focus:ring-[#a77d45]/20`
  - Nút Submit:
    - `w-full py-3.5 px-4 rounded-xl bg-[#1f1c18] hover:bg-[#a77d45] text-white text-xs font-semibold uppercase tracking-[0.2em] shadow-sm hover:shadow-md transition-all duration-300`
  - Link Đăng nhập:
    - "Nhớ mật khẩu? Đăng nhập" (Link `/login` màu `#a77d45`)
- Chân trang:
  - Link "Pháp lý", "Quyền riêng tư", "Toàn cầu" căn giữa, màu `#8a857d`.

---

## 3. Quản Lý Trạng Thái & Logic Giữ Nguyên

- Giữ nguyên toàn bộ logic xử lý form:
  - `handleSendOtp`: gọi `forgotPassword(email)` ➔ chuyển `step = 2`.
  - `handleVerifyOtp`: gọi `verifyResetOtp(email, otp)` ➔ lưu `resetToken`, chuyển `step = 3`.
  - `handleResetPassword`: validate mật khẩu ≥ 6 ký tự, trùng khớp ➔ gọi `resetPassword(...)` ➔ toast success và điều hướng `/login`.
  - Bổ sung icon `Eye` / `EyeOff` cho các trường nhập mật khẩu ở Bước 3 để tăng cường trải nghiệm người dùng.

---

## 4. Bảng Đối Chiếu Thay Đổi

| Thành phần | Giao diện cũ | Giao diện mới (Chuẩn Login) |
|---|---|---|
| Bố cục chung | `bg-[#0D0D0D]` (đen kịt) | `bg-[#fbf9f5]` (Warm Champagne) |
| Ảnh nền trái | `login-bg.jpg` (ảnh phụ kiện đen) | `velaro-boutique-hero.webp` (Boutique sang trọng) |
| Lớp phủ trái | Đen trơn | Gradient hổ phách + radial vàng ấm |
| Màu nền form | `bg-[#0D0D0D]` | `bg-[#fbf9f5]` viền ngăn cách `#ded8ce` |
| Input fields | `bg-zinc-900 border-zinc-800` | `bg-white border-[#ded8ce] focus:border-[#a77d45]` bo `rounded-xl` |
| Nút hành động | Xám trắng `#EAEAEA` | Đen luxury `bg-[#1f1c18]` hover vàng `#a77d45` bo `rounded-xl` |
| Điều hướng trên | Không có | "← Quay lại trang chủ" & "Đăng ký" |
