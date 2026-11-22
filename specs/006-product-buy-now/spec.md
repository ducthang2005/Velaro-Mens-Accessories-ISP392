# Spec 006 — Nút "Mua Ngay" Tại Trang Chi Tiết Sản Phẩm (`ProductDetail`)

**Feature ID**: 006-product-buy-now  
**Created**: 2026-11-22  
**Status**: Draft (Pending Approval)  
**Target User**: Khách hàng (Customer) và khách vãng lai xem chi tiết sản phẩm

---

## 1. Bối Cảnh & Mục Tiêu Nghiệp Vụ

Hiện tại trang chi tiết sản phẩm (`ProductDetail.jsx`) mới chỉ có bộ chọn số lượng và nút **"Thêm vào giỏ hàng"**. Khách hàng muốn mua nhanh sản phẩm đang xem phải bấm thêm vào giỏ rồi mở giỏ hàng để chuyển sang thanh toán.

**Mục tiêu**: Bổ sung nút **"Mua ngay"** nằm cạnh nút **"Thêm vào giỏ hàng"** trên cùng hàng thao tác mua sắm, giúp khách hàng thêm sản phẩm đã chọn (đúng màu sắc, kích thước, số lượng) và chuyển thẳng tới trang Thanh toán (`/customer/checkout`).

---

## 2. User Stories & Acceptance Criteria

### US-01 — Nút "Mua Ngay" Cạnh "Thêm Vào Giỏ Hàng"
> **As a** Customer, **I want** thấy nút **"Mua ngay"** đặt ngay cạnh nút **"Thêm vào giỏ hàng"** tại trang chi tiết sản phẩm, **so that** tôi có thể chuyển thẳng đến bước thanh toán chỉ với 1 lần bấm.

**Acceptance Criteria:**
- [ ] Tại `ProductDetail.jsx`, trên cùng hàng với bộ chọn số lượng (`- 1 +`), hiển thị song song 2 nút hành động cân đối (trên mobile tự xuống hàng gọn gàng nếu hẹp):
  - **"Thêm vào giỏ hàng"**: nút phụ phong cách luxury (viền `border-accentGold/60` hoặc nền tối/secondary, giữ nguyên icon túi xách và logic `handleAddToCart`).
  - **"Mua ngay"**: nút CTA chính nổi bật (`bg-accentGold hover:bg-accentHover text-black`, icon `Zap` hoặc `ArrowRight`).
- [ ] Khi sản phẩm hết hàng (`isOutOfStock === true`), cả 2 nút đều ở trạng thái `disabled` rõ ràng.
- [ ] Khi bấm **"Mua ngay"**:
  - Tái sử dụng logic kiểm tra bắt buộc đã chọn Màu sắc (nếu có), Kích thước (nếu có) và biến thể hợp lệ (`selectedVariant`).
  - Gọi `cartService.addItem(...)` với đúng `variantId` và `quantity` đang chọn.
  - Nếu đã đăng nhập (có `token`): điều hướng ngay tới `ROUTES.CHECKOUT` (`/customer/checkout`).
  - Nếu chưa đăng nhập: lưu sản phẩm vào giỏ tạm (`guest_cart` qua `cartService.addItem`), thông báo nhẹ *"Vui lòng đăng nhập để tiến hành thanh toán."* và điều hướng sang `ROUTES.LOGIN` (`/login`).
- [ ] Hiển thị trạng thái đang xử lý (`"Đang xử lý..."`) và khóa bấm lặp trong lúc gọi API `addItem`.

---

## 3. Non-Functional Requirements

- **Không trùng lặp logic**: Tách hàm kiểm tra & lấy biến thể hợp lệ dùng chung cho cả `handleAddToCart` và `handleBuyNow`.
- **Responsive**: Hiển thị đẹp trên cả Desktop (`flex-row`) và Mobile (`flex-wrap` không tràn viền).
- **Build Verification**: `npm --prefix velaro-frontend run build` kết thúc với exit code `0`.
