# Implementation Plan: Prevent Orphan Currency/Word Wrapping & Add Combo Buy Now

**Feature**: `029-text-wrapping-and-combo-buy-now`
**Spec**: [spec.md](./spec.md)

## Design (Frontend-only)
1. **`velaro-frontend/src/pages/public/ProductDetail.jsx`**:
   - Thu gọn nhẹ kích thước bộ chọn số lượng (`w-8` mỗi nút/số) và giảm tracking nút **"Thêm vào giỏ hàng"** (`text-[11px] sm:text-xs tracking-[0.06em] whitespace-nowrap px-3.5`) + **"Mua ngay"** (`whitespace-nowrap tracking-[0.08em]`) để cả hàng `[Số lượng] [Thêm vào giỏ hàng] [Mua ngay]` nằm phẳng 1 dòng, không bao giờ rớt chữ `"HÀNG"`.
2. **`velaro-frontend/src/pages/public/ComboDetail.jsx`**:
   - Tách helper `addComboSelectionToCart()` dùng chung cho `handleAddToCart` và `handleBuyNow`.
   - Thêm state `buyingNow`, import `Zap` (`lucide-react`) và `ROUTES` (`constants/routes`).
   - Đặt 2 nút cạnh nhau (`grid grid-cols-1 sm:grid-cols-2 gap-2.5`):
     - **"Thêm vào giỏ hàng"** (secondary button, `whitespace-nowrap`).
     - **"Mua ngay"** (primary accentGold button với icon `Zap`, `whitespace-nowrap`).
3. **`velaro-frontend/src/components/order/OrderTimeline.jsx`**:
   - Tách `subLabel` cho phần số tiền `(1.557.950 ₫)` của bước **Đã Thanh Toán** (hoặc dùng `\u00A0` + `whitespace-nowrap`) để hiển thị 2 dòng gọn gàng có chủ đích (`Đã Thanh Toán` ở trên, `(1.557.950\u00A0₫)` không tách rời ở dưới) thay vì rớt mỗi dấu `₫)` xuống dòng.
4. **`velaro-frontend/src/pages/customer/OrderPage.jsx` & `OrderDetail.jsx`**:
   - Thêm `whitespace-nowrap` cho các nhãn hiển thị giá tiền `₫` nhằm chặn rớt ký tự `₫` trên mọi kích thước màn hình.

## Verification
- `npm --prefix velaro-frontend run lint`
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`
