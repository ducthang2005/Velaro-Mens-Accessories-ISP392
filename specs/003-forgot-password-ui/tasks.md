# Tasks 003 — Đồng Bộ Giao Diện Trang Quên Mật Khẩu (Forgot Password UI)

**Feature**: 003-forgot-password-ui  
**Updated**: 2026-11-16  
**Status**: Completed

---

## Phase 1 — Tái Cấu Trúc Bố Cục & Layout Chuẩn Login

- [x] [T001] [US-01] Import các asset và icon cần thiết vào `ForgotPassword.jsx`: `boutiqueHero` từ `../../assets/images/velaro-boutique-hero.webp`, icon `ArrowLeft`, `Eye`, `EyeOff`, `Loader2` từ `lucide-react`, `Link` từ `react-router-dom`.
- [x] [T002] [US-01] Cập nhật khung bao bọc chính `main`: `w-full min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#fbf9f5] font-body text-[#25282b] selection:bg-[#a77d45]/20`.
- [x] [T003] [US-01] Xây dựng lại cột trái Showcase (7 cols): Sử dụng ảnh `boutiqueHero` với 2 lớp phủ gradient hổ phách, khối Typography editorial ("TINH HOA PHỤ KIỆN QUÝ ÔNG", "Thanh lịch từ những điều tinh tế.", thanh kẻ `#a77d45`, đoạn mô tả), và footer trái ("© 2026 VELARO", quote "Chi tiết tạo nên đẳng cấp.").
- [x] [T004] [US-01] Xây dựng lại cột phải Form (5 cols): Nền `bg-[#fbf9f5] border-l border-[#ded8ce]`, thanh điều hướng trên cùng ("← Quay lại trang chủ" và "Chưa có tài khoản? Đăng ký"), footer chân trang ("Pháp lý", "Quyền riêng tư", "Toàn cầu").

---

## Phase 2 — Tái Thiết Kế Form 3 Bước & Trải Nghiệm Nhập Liệu

- [x] [T005] [US-02] Thêm badge `KHÔNG GIAN ĐẶC QUYỀN`, tiêu đề font serif `font-luxury text-3xl sm:text-4xl text-[#25282b]` và mô tả tương ứng theo từng `step` (1, 2, 3).
- [x] [T006] [US-02] Tái thiết kế trường nhập Email (Step 1): Label uppercase nhỏ màu `#8a857d`, ô input nền trắng bo tròn `rounded-xl`, viền `#ded8ce`, focus viền vàng `#a77d45` kèm glow ring.
- [x] [T007] [US-02] Tái thiết kế trường nhập OTP (Step 2): Ô input căn giữa, chữ to đậm, tracking rộng, placeholder rõ ràng, có nút "Đổi email" và cơ chế countdown "Gửi lại mã (60s)".
- [x] [T008] [US-02] Tái thiết kế trường Mật khẩu mới & Xác nhận mật khẩu (Step 3): Kèm toggle icon `Eye` / `EyeOff` để ẩn/hiện mật khẩu, validate độ dài ≥ 6 ký tự.
- [x] [T009] [US-02] Tái thiết kế nút submit CTA: Nút đen `bg-[#1f1c18]` hover sang vàng `#a77d45`, bo `rounded-xl`, chữ in hoa tracking rộng `tracking-[0.2em]`, hiển thị spinner loading khi đang gửi request.
- [x] [T010] [US-02] Cập nhật khối liên kết cuối form: "Nhớ mật khẩu? Đăng nhập" liên kết sang `/login` với hiệu ứng hover màu vàng `#a77d45`.

---

## Phase 3 — Verification & Responsive Check

- [x] [T011] Frontend build verification: Chạy `npm --prefix velaro-frontend run build` đảm bảo không có lỗi cú pháp hay bundling (`built in 2.15s`).
- [x] [T012] Kiểm tra hiển thị thực tế trên giao diện: Đối chiếu trực tiếp trang `http://localhost:3000/forgot-password` với `http://localhost:3000/login` đảm bảo đồng nhất 100%.
