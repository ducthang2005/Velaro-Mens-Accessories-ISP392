# Spec 003 — Đồng Bộ Giao Diện Trang Quên Mật Khẩu (Forgot Password UI) Theo Chuẩn Luxury Login

**Feature ID**: 003-forgot-password-ui  
**Created**: 2026-11-16  
**Status**: Draft  
**Target User**: Khách hàng (Customer) cần khôi phục mật khẩu

---

## 1. Bối Cảnh & Mục Tiêu Nghiệp Vụ

Hiện tại trang `ForgotPassword.jsx` đang sử dụng giao diện cũ với nền đen kịt (`#0D0D0D`), font chữ và phong cách lệch hoàn toàn so với thiết kế chuẩn của thương hiệu Velaro được áp dụng tại trang Đăng nhập (`Login.jsx` - tông màu kem sáng Warm Champagne `#fbf9f5`, ảnh boutique luxury `velaro-boutique-hero.webp`, typography serif sang trọng, input bo tròn viền vàng thanh lịch).

**Mục tiêu**: Tái thiết kế toàn diện trang `ForgotPassword.jsx` để đồng bộ 100% với giao diện, bố cục, màu sắc và typography của trang `Login.jsx` qua cả 3 bước (Nhập email ➔ Nhập OTP ➔ Đổi mật khẩu mới).

---

## 2. User Stories

### US-01 — Bố Cục 2 Cột Chuẩn Luxury Brand
> **As a** Customer, **I want to** trải nghiệm trang Quên mật khẩu có bố cục 2 cột sang trọng giống hệt trang Đăng nhập, **so that** tôi cảm nhận được sự nhất quán về nhận diện thương hiệu Velaro.

**Acceptance Criteria:**
- [ ] Cột trái (7 cols trên Desktop): Hiển thị ảnh `velaro-boutique-hero.webp` phủ gradient tối màu nâu ấm vignette, typography editorial sang trọng ("TINH HOA PHỤ KIỆN QUÝ ÔNG", "Thanh lịch từ những điều tinh tế.", quote "Chi tiết tạo nên đẳng cấp.", copyright "© 2026 VELARO").
- [ ] Cột phải (5 cols): Nền kem `#fbf9f5`, viền ngăn cách `#ded8ce`, hỗ trợ cuộn linh hoạt.
- [ ] Thanh điều hướng trên cùng: Nút "← Quay lại trang chủ" (về `/`) và liên kết "Chưa có tài khoản? Đăng ký" (về `/register`).
- [ ] Footer chân trang: Bộ 3 liên kết "Pháp lý", "Quyền riêng tư", "Toàn cầu".

### US-02 — Trực Quan Hóa 3 Bước Khôi Phục Mật Khẩu
> **As a** Customer, **I want** các trường nhập liệu trong 3 bước được trình bày thanh lịch, rõ ràng, **so that** tôi dễ dàng thao tác mà không bị nhầm lẫn.

**Acceptance Criteria:**
- [ ] Header form có badge vàng `KHÔNG GIAN ĐẶC QUYỀN`, tiêu đề font serif luxury `font-luxury text-3xl sm:text-4xl text-[#25282b]` và mô tả phụ đổi theo step:
  - Step 1: "Vui lòng nhập email đã đăng ký để nhận mã OTP xác thực."
  - Step 2: "Vui lòng nhập mã OTP gồm 6 chữ số vừa được gửi đến email của bạn."
  - Step 3: "Thiết lập mật khẩu mới an toàn cho tài khoản của bạn."
- [ ] Label input uppercase nhỏ: `text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a857d]`.
- [ ] Input field: Bo góc `rounded-xl`, nền `bg-white`, viền `#ded8ce`, focus chuyển màu vàng `#a77d45` kèm ring nhẹ `ring-[#a77d45]/20`.
- [ ] Ở Step 2 (OTP): Ô nhập OTP có hiệu ứng ký tự to rõ ràng, căn giữa, tracking rộng.
- [ ] Ở Step 3 (Mật khẩu mới): Có 2 trường Mật khẩu mới và Xác nhận mật khẩu kèm icon ẩn/hiện mật khẩu nếu cần.
- [ ] Nút CTA chính: `bg-[#1f1c18]` hover sang vàng `#a77d45`, chữ trắng hoa tracking rộng `tracking-[0.2em]`, bo góc `rounded-xl`.
- [ ] Liên kết quay lại đăng nhập: "Nhớ mật khẩu? Đăng nhập" liên kết sang `/login`.

---

## 3. Non-Functional Requirements

- **Responsive**: Hiển thị mượt mà trên Mobile (chỉ hiện cột form, responsive padding, full width).
- **Trải nghiệm**: Giữ nguyên toàn bộ logic API gọi `forgotPassword()`, `verifyResetOtp()`, `resetPassword()` và toast thông báo.
- **Tốc độ**: Bundle không phát sinh thêm thư viện ngoài, tái sử dụng các asset và Tailwind utilities hiện có.
