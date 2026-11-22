# Tasks 006 — Nút "Mua Ngay" Tại Trang Chi Tiết Sản Phẩm (`ProductDetail`)

**Feature**: 006-product-buy-now  
**Updated**: 2026-11-22  
**Status**: Implemented (Pending Visual Check)

---

## Phase 1 — Logic & UI Nút "Mua Ngay" (`US-01`)

- [x] [T001] [US-01] Import `useNavigate` (`react-router-dom`), `Zap` (`lucide-react`), `ROUTES` (`../../constants/routes`) và thêm state `buyingNow` trong `velaro-frontend/src/pages/public/ProductDetail.jsx`.
- [x] [T002] [US-01] Tách helper `validateAndAddSelectedVariant()` dùng chung cho `handleAddToCart` và `handleBuyNow` trong `ProductDetail.jsx` (tránh lặp logic validate màu/size/variant và gọi `cartService.addItem`).
- [x] [T003] [US-01] Cài đặt `handleBuyNow`: gọi `validateAndAddSelectedVariant()`, nếu thành công và đã có `token` thì chuyển sang `ROUTES.CHECKOUT` (`/customer/checkout`), nếu chưa đăng nhập thì thông báo và chuyển sang `ROUTES.LOGIN`.
- [x] [T004] [US-01] Cập nhật hàng nút mua sắm trong `ProductDetail.jsx`: đặt nút **"Mua ngay"** (`bg-accentGold hover:bg-accentHover text-black`) cạnh nút **"Thêm vào giỏ hàng"** (`border-accentGold/60 bg-secondary`), hỗ trợ responsive và trạng thái `disabled` khi hết hàng hoặc đang xử lý.

---

## Phase 2 — Verification

- [x] [T005] [Verify] Chạy `npm --prefix velaro-frontend run build` đảm bảo exit code `0`.
- [ ] [T006] [Verify] Kiểm tra trực quan trên trang chi tiết sản phẩm (`/products/:id`) và bấm thử **Mua ngay** để xác nhận chuyển thẳng sang `/customer/checkout`.
