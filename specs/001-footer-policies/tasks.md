# Tasks: Footer Policy & Discovery Pages

**Feature**: `specs/001-footer-policies`  
**Spec**: `specs/001-footer-policies/spec.md`  
**Plan**: `specs/001-footer-policies/plan.md`  

---

## Phase 1: Setup & Constants
- [x] [T001] [US4] Khai báo các hằng số route mới trong `velaro-frontend/src/constants/routes.js` (`RETURN_POLICY: "/policy/returns"`, `SHOPPING_GUIDE: "/policy/guide"`, `TERMS_OF_SERVICE: "/policy/terms"`).

---

## Phase 2: User Story 1 - Chính sách đổi trả (Priority: P1)
- [x] [T002] [P] [US1] Xây dựng trang `velaro-frontend/src/pages/public/ReturnPolicyPage.jsx` với giao diện cao cấp, bao gồm:
  - Quy định đổi trả 7 ngày kể từ khi nhận hàng.
  - Điều kiện sản phẩm hợp lệ (nguyên tem mác, hộp phụ kiện, chưa qua sử dụng).
  - Quy trình 4 bước yêu cầu trả hàng & hoàn tiền qua hệ thống.
  - Hướng dẫn quay video unboxing mở hàng.

---

## Phase 3: User Story 2 - Hướng dẫn mua sắm (Priority: P2)
- [x] [T003] [P] [US2] Xây dựng trang `velaro-frontend/src/pages/public/ShoppingGuidePage.jsx` với thiết kế dạng Step Timeline 5 bước:
  - Bước 1: Chọn sản phẩm phụ kiện cao cấp (Kính, Ví, Đồng hồ, Thắt lưng, Vòng tay).
  - Bước 2: Thêm giỏ hàng & quản lý sổ địa chỉ 2 cấp đồng bộ GHN.
  - Bước 3: Nhập mã Voucher ưu đãi / Voucher sinh nhật.
  - Bước 4: Phương thức thanh toán (VNPAY / SePay VietQR / COD).
  - Bước 5: Theo dõi trạng thái đơn hàng thời gian thực & nhận thông báo email.

---

## Phase 4: User Story 3 - Điều khoản dịch vụ (Priority: P3)
- [x] [T004] [P] [US3] Xây dựng trang `velaro-frontend/src/pages/public/TermsOfServicePage.jsx` bao gồm:
  - Quyền sở hữu trí tuệ thương hiệu Velaro Men's Accessories.
  - Chính sách bảo mật thông tin & mã hóa mật khẩu, OTP.
  - Trách nhiệm của khách hàng & cam kết chất lượng sản phẩm chính hãng 100%.

---

## Phase 5: User Story 4 - Tích hợp Footer & Định tuyến (Priority: P1)
- [x] [T005] [US4] Đăng ký 3 route mới vào cụm Public Routes trong `velaro-frontend/src/routes/AppRoutes.jsx` (sử dụng MainLayout).
- [x] [T006] [US4] Cập nhật `velaro-frontend/src/components/layout/Footer.jsx`: Thay thế các `<span>` tĩnh bằng thẻ `<Link>` với hiệu ứng hover màu vàng kim và cuộn lên đầu trang khi chuyển trang.

---

## Phase 6: Verification & Quality Gate
- [x] [T007] Chạy xác minh build: `npm --prefix velaro-frontend run build` để kiểm tra toàn bộ bundle không có lỗi cú pháp hoặc import.
