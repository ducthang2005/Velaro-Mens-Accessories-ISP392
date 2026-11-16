# Implementation Plan: Footer Policy & Discovery Pages

**Feature**: `specs/001-footer-policies`  
**Spec Reference**: `specs/001-footer-policies/spec.md`  
**Constitution Reference**: `.specify/memory/constitution.md`  

---

## 1. Technical Context & Scope
* **Phạm vi tác động**: Frontend (`velaro-frontend/`).
* **Không yêu cầu thay đổi Backend**: Các trang chính sách là thông tin tĩnh chuẩn hóa cho thương hiệu, không cần lưu trữ động vào cơ sở dữ liệu để tối ưu tốc độ tải trang (Zero latency, SEO-friendly, statically renderable).
* **Công nghệ áp dụng**:
  * React 19, React Router v7 (`Link`, `Routes`, `Route`).
  * Tailwind CSS (Lucide Icons: `ShieldCheck`, `RotateCcw`, `HelpCircle`, `FileText`, `CheckCircle2`, `Truck`, `CreditCard`, `ArrowRight`, `Clock`).
  * Tông màu chủ đạo: Nền `#ffffff` / Dark `#121212`, viền tinh tế, điểm nhấn Vàng Gold thương hiệu (`#a77d45` / `text-accentGold`).

---

## 2. Constitution Check Section

| Tiêu chuẩn Hiến pháp | Đánh giá | Ghi chú tuân thủ |
| :--- | :---: | :--- |
| **I. Frontend Architecture** | ✓ PASS | Khai báo hằng số route trong `src/constants/routes.js`. Định tuyến trong `AppRoutes.jsx`. Không dùng hardcoded URL. |
| **II. Brand & Security** | ✓ PASS | Nội dung chính sách bám sát cam kết thanh toán VNPAY/SePay/COD và vận chuyển GHN. |
| **III. Quality Gates** | ✓ PASS | `npm --prefix velaro-frontend run build` phải kết thúc thành công với mã 0. |

---

## 3. Component Architecture & File Structure

### File mới được tạo:
1. `src/pages/public/ReturnPolicyPage.jsx`: Trang Chính sách Đổi trả & Hoàn tiền.
   * Gồm: Điều kiện đổi trả trong 7 ngày, quy trình 4 bước trả hàng qua website, chính sách hoàn tiền qua tài khoản, lưu ý quay video mở hộp.
2. `src/pages/public/ShoppingGuidePage.jsx`: Trang Hướng dẫn Mua sắm & Thanh toán.
   * Gồm: 5 bước đặt hàng từ chọn sản phẩm, áp voucher, chọn địa chỉ 2 cấp, thanh toán VNPAY/COD, tra cứu mã vận đơn GHN.
3. `src/pages/public/TermsOfServicePage.jsx`: Trang Điều khoản Dịch vụ & Cam kết thương hiệu.
   * Gồm: Quyền sở hữu trí tuệ Velaro, bảo mật thông tin khách hàng, trách nhiệm hai bên, chính sách bảo hành phụ kiện trọn đời.

### File được cập nhật:
1. `src/constants/routes.js`: Thêm 3 hằng số `RETURN_POLICY`, `SHOPPING_GUIDE`, `TERMS_OF_SERVICE`.
2. `src/routes/AppRoutes.jsx`: Đăng ký 3 route mới vào cụm Public Routes bọc trong `MainLayout`.
3. `src/components/layout/Footer.jsx`: Thay thế các thẻ `<span>` thành `<Link to={...}>` tương ứng.

---

## 4. Phase Breakdown

* **Phase 1: Setup & Constants**
  * Đăng ký constants trong `routes.js`.
* **Phase 2: UI Implementation**
  * Tạo `ReturnPolicyPage.jsx` với giao diện thẻ accordion/card trực quan, phong cách cao cấp.
  * Tạo `ShoppingGuidePage.jsx` với các bước infographic dạng step timeline tinh tế.
  * Tạo `TermsOfServicePage.jsx` với cấu trúc điều khoản rõ ràng, chuyên nghiệp.
* **Phase 3: Integration & Wiring**
  * Nối route vào `AppRoutes.jsx`.
  * Cập nhật `Footer.jsx` với `Link` và hiệu ứng cuộn trang mượt mà.
* **Phase 4: Verification**
  * Kiểm tra build Frontend: `npm run build`.
