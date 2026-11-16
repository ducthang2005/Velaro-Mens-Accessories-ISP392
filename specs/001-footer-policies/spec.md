# Feature Specification: Thông tin nội dung & Quy định trong mục Khám phá của Shop

**Feature Directory**: `specs/001-footer-policies`  
**Created**: 2026-11-12  
**Status**: Draft  

---

## 1. Executive Summary
Hiện tại, ở phần Footer của website Velaro Men's Accessories, mục **"KHÁM PHÁ"** hiển thị 4 liên kết:
1. *Sản phẩm cao cấp* (Đã trỏ đến trang `/products`)
2. *Chính sách đổi trả* (Hiện là `<span>` tĩnh, chưa có trang nội dung)
3. *Hướng dẫn mua hàng* (Hiện là `<span>` tĩnh, chưa có trang nội dung)
4. *Điều khoản dịch vụ* (Hiện là `<span>` tĩnh, chưa có trang nội dung)

Tính năng này cung cấp đầy đủ hệ thống các trang chính sách, quy chế và hướng dẫn người dùng chính thức, đồng bộ giao diện phong cách sang trọng (Luxury Minimalism) của Velaro, giúp tăng độ tin cậy của thương hiệu đối với khách hàng và hoàn thiện tiêu chí trải nghiệm người dùng đồ án ISP392.

---

## 2. User Stories

### US1: Tra cứu Chính sách Đổi trả & Hoàn tiền (Return Policy)
* **Là một** khách hàng mua phụ kiện nam cao cấp tại Velaro,
* **Tôi muốn** đọc rõ các quy định về đổi trả sản phẩm trong vòng 7 ngày, điều kiện áp dụng, quy trình quay video mở hộp và phương thức hoàn tiền,
* **Để** tôi yên tâm đưa ra quyết định mua hàng và biết cách xử lý khi sản phẩm gặp vấn đề kỹ thuật.

### US2: Hướng dẫn Mua sắm & Thanh toán (Shopping Guide)
* **Là một** người mua sắm mới tại Velaro,
* **Tôi muốn** xem các bước hướng dẫn chi tiết từ chọn sản phẩm/size/màu, áp dụng mã giảm giá voucher sinh nhật, chọn hình thức thanh toán (VNPAY Sandbox / VietQR SePay / COD), và tra cứu vận chuyển qua Giao Hàng Nhanh (GHN),
* **Để** tôi hoàn tất quy trình đặt hàng thuận lợi mà không gặp bỡ ngỡ.

### US3: Tra cứu Điều khoản Dịch vụ & Bảo mật (Terms of Service)
* **Là một** người dùng tương tác với hệ thống website Velaro,
* **Tôi muốn** nắm rõ các điều khoản về quyền sở hữu trí tuệ thương hiệu, quyền riêng tư dữ liệu cá nhân, trách nhiệm tài khoản và cam kết chất lượng sản phẩm chính hãng,
* **Để** đảm bảo tính pháp lý và bảo vệ quyền lợi cá nhân của tôi khi giao dịch.

### US4: Điều hướng Mượt mà từ Footer (Footer Navigation)
* **Là một** khách hàng đang duyệt bất kỳ trang nào trên website,
* **Tôi muốn** nhấp chuột vào các liên kết trong mục "Khám phá" ở Footer để chuyển ngay đến đúng trang nội dung mong muốn,
* **Để** không gặp phải các liên kết "chết" (dead link) và có trải nghiệm liền mạch.

---

## 3. Functional Requirements

1. **Routing & URL Endpoints**:
   * Khai báo các route mới trong `src/constants/routes.js`:
     * `ROUTES.RETURN_POLICY = "/policy/returns"`
     * `ROUTES.SHOPPING_GUIDE = "/policy/guide"`
     * `ROUTES.TERMS_OF_SERVICE = "/policy/terms"`
   * Đăng ký hiển thị trong `AppRoutes.jsx` với layout chung (`MainLayout` - có Navbar và Footer).
2. **Trang Chính sách Đổi trả (`/policy/returns`)**:
   * Thời gian áp dụng: 7 ngày kể từ khi đơn hàng cập nhật trạng thái "Đã giao hàng".
   * Điều kiện đổi trả: Sản phẩm còn nguyên tem, mác, phụ kiện hộp sang trọng đi kèm, không có dấu hiệu đã qua sử dụng/trầy xước do va đập cá nhân.
   * Quy trình: Khách hàng vào *Đơn hàng của tôi* > Chọn *Yêu cầu trả hàng* > Tải video/ảnh chứng minh > Cửa hàng xác nhận > Hoàn tiền tự động qua hệ thống.
3. **Trang Hướng dẫn Mua hàng (`/policy/guide`)**:
   * Bước 1: Tìm kiếm & chọn phụ kiện (kính mắt, đồng hồ, ví da, thắt lưng, vòng tay).
   * Bước 2: Thêm giỏ hàng & quản lý sổ địa chỉ giao hàng (Địa chỉ 2 cấp chuẩn GHN).
   * Bước 3: Áp dụng mã Voucher tích lũy / Mã sinh nhật.
   * Bước 4: Lựa chọn cổng thanh toán an toàn (VNPAY / COD).
   * Bước 5: Theo dõi lộ trình vận chuyển GHN thời gian thực & nhận email thông báo tự động.
4. **Trang Điều khoản Dịch vụ (`/policy/terms`)**:
   * Quy định tài khoản & bảo mật thông tin (mã hóa mật khẩu, mã xác thực OTP).
   * Cam kết sản phẩm chính hãng 100% nguyên liệu cao cấp.
   * Bản quyền hình ảnh & nhận diện thương hiệu Velaro.
5. **Cập nhật Footer (`Footer.jsx`)**:
   * Thay thế toàn bộ các thẻ `<span>` bằng `<Link to={...}>` với hiệu ứng hover màu vàng kim (`#a77d45` / `text-accentGold`).
   * Tự động cuộn mượt lên đầu trang (`window.scrollTo(0, 0)`) khi chuyển trang.

---

## 4. Non-Functional & Design Requirements

1. **Giao diện chuẩn Velaro**:
   * Sử dụng font chữ tiêu đề sang trọng (`font-luxury`), tông màu vàng kim (`#a77d45`), nền tối giản cao cấp (`bg-primary`, `text-textPrimary`, `border-borderColor`).
   * Hỗ trợ Dark Mode & Light Mode 100% tương thích với cấu hình hiện tại.
2. **Khả năng tương thích thiết bị (Responsive)**:
   * Hiển thị sắc nét, dễ đọc trên cả điện thoại (Mobile), máy tính bảng (Tablet) và máy tính để bàn (Desktop).
3. **Hiệu năng & Tối ưu hóa**:
   * Sử dụng React Component chuẩn, tải trang tức thì, không gây gián đoạn bundle build (`npm run build` < 2s).

---

## 5. Success Criteria (Measurable)

* [ ] 100% các liên kết trong mục "Khám phá" ở Footer điều hướng đến đúng trang nội dung thực tế.
* [ ] Khách hàng đọc được đầy đủ 3 bộ quy định: Đổi trả (7 ngày), Hướng dẫn mua hàng (5 bước), và Điều khoản dịch vụ.
* [ ] Kiểm tra build Frontend `npm run build` kết thúc thành công với mã thoát 0.
