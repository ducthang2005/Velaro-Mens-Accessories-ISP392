# Implementation Plan: Thiết kế lại UI trang Chi tiết đơn hàng

**Branch**: `056-order-detail-ui-redesign` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Nâng cấp trang **Chi tiết đơn hàng** (`/customer/orders/:id`) từ dạng form hộp lồng nhau kiểu cũ sang giao diện thương mại điện tử hiện đại: Hero Header trực tiếp trên nền kem/đen của Velaro, thẻ **Hành trình đơn hàng** tinh gọn có dải nhấn vàng mảnh, và lưới bất đối xứng 2 cột (`lg:col-span-8` thẻ sản phẩm sang trọng + dải cam kết / `lg:col-span-4` thẻ **Tóm tắt thanh toán** & **Thông tin nhận hàng**). Áp dụng **Ponytail mode**: chỉ chỉnh **2 file Frontend**, **0** dependency mới, **0** thay đổi Backend/API.

## Technical Context

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, `lucide-react`, `react-toastify` (`velaro-frontend`)
- **Theme Tokens**: `bg-primary`, `bg-secondary`, `bg-tertiary`, `text-textPrimary`, `text-textSecondary`, `text-textMuted`, `border-borderColor`, `accentGold`, `accentHover`

## Design Changes (2 Files)

### 1. `velaro-frontend/src/components/order/OrderTimeline.jsx`
- Đổi card sang `rounded-2xl border border-borderColor bg-primary shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)] relative overflow-hidden` kèm hairline vàng 2px trên cùng.
- Đổi nút bật/tắt nhật ký thành pill mềm (`rounded-full border border-borderColor bg-secondary/60 px-3 py-1.5 text-xs font-semibold text-accentGold hover:border-accentGold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accentGold/30 transition cursor-pointer whitespace-nowrap`).
- Stepper desktop (`w-11 h-11`) & mobile cân đối hơn; nhật ký mở rộng dùng nền `bg-secondary/40` bo `rounded-xl` sắc nét, badge rõ tương phản trên cả Light & Dark Mode.

### 2. `velaro-frontend/src/pages/customer/OrderDetail.jsx`
- Bỏ hộp bao ngoài `border` cồng kềnh; dùng khung `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10`.
- **Hero Header**:
  - Link `← Lịch sử mua hàng`.
  - Eyebrow `Chi tiết đơn hàng`, heading `font-luxury` *"Đơn hàng #..."* kèm nút sao chép mã đơn (`Copy`/`Check`), badge trạng thái có chấm tròn, dòng thời gian đặt + countdown pill (nếu `isOnlinePending`) / tracking pill (nếu có `trackingCode`).
  - Cụm nút hành động ngữ cảnh bên phải: `Thanh toán lại`, `Đánh giá sản phẩm`, `Theo dõi vận đơn`, `Yêu cầu trả hàng`, `Liên hệ hỗ trợ`.
- **Timeline**: `<OrderTimeline order={order} />`.
- **Asymmetric 2-Column Grid (`grid-cols-1 lg:grid-cols-12 gap-6 items-start`)**:
  - `lg:col-span-8`: Thẻ **Sản phẩm đã đặt** thay bảng `<table>` bằng danh sách card-row hiện đại (dùng `OrderItemThumbnail`, link xem chi tiết sản phẩm nếu có `productId`, chip phân loại màu/kích thước, đơn giá, pill số lượng `SL: x`, thành tiền vàng đồng) + dải cam kết Velaro (`Chính hãng 100%`, `Đổi trả 7 ngày`, `Hộp quà Velaro`).
  - `lg:col-span-4 space-y-5`:
    - Thẻ **Tóm tắt thanh toán**: header kèm badge phương thức (`VNPAY` / `SePay` / `COD`), dòng `Mã giao dịch` có nút copy, đường kẻ nét đứt, `Tạm tính (N món)`, `Phí vận chuyển`, `Giảm giá` (nếu `subtotal + shippingFee > totalAmount`), footer nền vàng champagne nhạt cho `Tổng thanh toán`.
    - Thẻ **Thông tin nhận hàng**: icon gọn gàng cho người nhận, số điện thoại, địa chỉ đã làm sạch (`formatCleanAddress`), và chip `Mã vận đơn` khi có `trackingCode`.
- Giữ nguyên 100% logic: polling 5s, `timeLeft` 15 phút, `handleRetryPayment`, `TrackingModal`, `ReturnRequestModal`.

## Non-Goals (Ponytail Discipline)
- Không thay đổi API Backend.
- Không sửa `OrderPage.jsx`, `TrackingModal`, `ReturnRequestModal`.
- Không thêm dependency mới.
