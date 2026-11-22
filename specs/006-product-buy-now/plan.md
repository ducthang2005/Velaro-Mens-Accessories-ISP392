# Plan 006 — Nút "Mua Ngay" Tại Trang Chi Tiết Sản Phẩm (`ProductDetail`)

**Feature**: 006-product-buy-now  
**Updated**: 2026-11-22  
**Tech Stack**: React 19 · Tailwind CSS · React Router v7 (`useNavigate`, `ROUTES`) · `cartService`

---

## 1. Thiết Kế Giao Diện & Bố Cục (`ProductDetail.jsx`)

```
┌───────────┬──────────────────────────┬──────────────────────┐
│  −  1  +  │   🛍️ THÊM VÀO GIỎ HÀNG   │   ⚡ MUA NGAY        │
└───────────┴──────────────────────────┴──────────────────────┘
  (shrink-0)         (flex-1, h-11)           (flex-1, h-11)
```

- **Responsive**: Dùng `flex flex-wrap sm:flex-nowrap items-center gap-2.5` cho hàng nút:
  - Bộ chọn số lượng (`- 1 +`): `h-11 shrink-0`.
  - Nút **Thêm vào giỏ hàng**: `flex-1 min-w-[140px] h-11 border border-accentGold/60 bg-secondary hover:bg-accentGold/10 text-textPrimary` (khi còn hàng).
  - Nút **Mua ngay**: `flex-1 min-w-[130px] h-11 bg-accentGold hover:bg-accentHover text-black font-bold` (CTA chính nổi bật).
  - Khi `isOutOfStock`: cả 2 nút đều `disabled` (`bg-tertiary text-textMuted cursor-not-allowed`).

---

## 2. Logic Xử Lý (`handleBuyNow` & Shared Validation Helper)

1. Import `useNavigate` từ `react-router-dom`, `Zap` từ `lucide-react`, và `ROUTES` từ `../../constants/routes`.
2. Thêm state `const [buyingNow, setBuyingNow] = useState(false);`.
3. Tách helper `validateAndAddSelectedVariant()` dùng chung cho cả `handleAddToCart` và `handleBuyNow`:
   - Kiểm tra `colors.length > 0 && !selectedColor` → `toast.warning("Vui lòng chọn màu")`, return `false`.
   - Kiểm tra `sizes.length > 0 && !selectedSize` → `toast.warning("Vui lòng chọn kích thước")`, return `false`.
   - Kiểm tra `!selectedVariant` → `toast.error("Phiên bản này hiện chưa có sẵn")`, return `false`.
   - Gọi `await cartService.addItem(selectedVariant.variantId, quantity, { productId, productName, imageUrl: mainImage, size, color, price })` và return `true`.
4. `handleAddToCart`: gọi `validateAndAddSelectedVariant()`, nếu `true` thì `toast.success("Đã thêm vào giỏ hàng!")`.
5. `handleBuyNow`:
   - Đặt `setBuyingNow(true)` trong `try/finally`.
   - Gọi `const ok = await validateAndAddSelectedVariant()`. Nếu `!ok` thì return.
   - Kiểm tra `localStorage.getItem("token")`:
     - Có token → `navigate(ROUTES.CHECKOUT)`.
     - Chưa có token → `toast.info("Vui lòng đăng nhập để tiến hành thanh toán.")` và `navigate(ROUTES.LOGIN, { state: { from: ROUTES.CHECKOUT } })`.

---

## 3. Phạm Vi Thay Đổi & Cổng Xác Minh

| File | Loại thay đổi | Mô tả |
|---|---|---|
| `velaro-frontend/src/pages/public/ProductDetail.jsx` | Chỉnh sửa | Tách helper `validateAndAddSelectedVariant`, thêm `handleBuyNow` và nút **Mua ngay** cạnh **Thêm vào giỏ hàng** |

- **Cổng xác minh bắt buộc**:
  - `npm --prefix velaro-frontend run build` đạt exit code `0`.
