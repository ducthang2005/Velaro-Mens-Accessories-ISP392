# Plan 048 — Hiển Thị Số Lượng Tồn Kho Chính Xác & Multi-Banner Sự Kiện Landing Page

**Feature ID**: `048-variant-stock-display-and-landing-banners`  
**Created**: 2026-12-20  
**Tech Stack**: React 19 · Vite · Tailwind CSS · Lucide React · Vitest (100% Frontend)

---

## 1. Tuân Thủ Hiến Pháp & Nguyên Tắc Ponytail

- **Phạm vi tối giản**: 100% Frontend — Backend (`GET /api/products/{id}` và `GET /api/products/{id}/variants`) đã trả sẵn `totalStock` và `stockQuantity`, không cần sửa API hay tạo migration DB.
- **Không cài thêm dependency mới**: Dùng React hooks + Tailwind CSS + Lucide icons (`ChevronLeft`, `ChevronRight`, `ArrowRight`) đã có sẵn.
- **Tái sử dụng chuẩn Velaro**: Toàn bộ CTA route dùng `PATHS` (`src/constants/paths.js`) và `ROUTES` (`src/constants/routes.js`).
- **Shortcut có chủ đích**:
  `shortcut: landing page event banners are static config in landingBanners.js, move to backend CMS/SystemSettings API if managers need runtime banner uploads without redeploy`.

---

## 2. Thiết Kế Part 1 — Hiển Thị Số Lượng Tồn Kho Chính Xác

### 2.1 File mới
- `velaro-frontend/src/utils/stockDisplay.js`:
  - `export const LOW_STOCK_THRESHOLD = 5;`
  - `export function getAvailableStock(variants = [], selectedColor = null, selectedSize = null, fallbackTotalStock = 0)`:
    - Nếu `variants` rỗng → trả `Math.max(0, Number(fallbackTotalStock) || 0)`.
    - Lọc `variants` theo `selectedColor` (nếu có) và `selectedSize` (nếu có).
    - Cộng tổng `Math.max(0, Number(v.stockQuantity) || 0)` của các biến thể khớp.
  - `export function getOptionStock(variants = [], optionType, optionValue, otherSelectedValue = null)`:
    - `optionType`: `"color"` hoặc `"size"`.
    - Lọc các biến thể có `[optionType] === optionValue` và (nếu `otherSelectedValue` khác rỗng) khớp thuộc tính còn lại (`size` hoặc `color`).
    - Trả tổng `stockQuantity`.
  - `export function getStockStatusMeta(quantity)`:
    - `quantity == null || Number.isNaN(Number(quantity))` → `{ state: "in", badgeText: "Còn hàng", shortBadgeText: "Còn hàng", detailText: "" }` (tương thích ngược dữ liệu cũ thiếu `totalStock`).
    - `stock <= 0` → `{ state: "out", badgeText: "Hết hàng", shortBadgeText: "Hết hàng", detailText: "Đã hết hàng" }`.
    - `stock <= LOW_STOCK_THRESHOLD` → `{ state: "low", badgeText: "Chỉ còn X sản phẩm", shortBadgeText: "Chỉ còn X", detailText: "Chỉ còn X sản phẩm có sẵn" }`.
    - `stock > LOW_STOCK_THRESHOLD` → `{ state: "in", badgeText: "Còn X sản phẩm", shortBadgeText: "Còn X", detailText: "Còn X sản phẩm có sẵn" }`.
- `velaro-frontend/src/utils/stockDisplay.test.js`:
  - Unit test Vitest kiểm thử đầy đủ: tổng tồn khi chưa chọn, lọc 1 chiều (chỉ màu / chỉ size), biến thể cụ thể, option hết hàng, low-stock threshold (`1`, `5`, `6`), `0` biến thể fallback, `undefined` (tương thích ngược).

### 2.2 File cập nhật
- `velaro-frontend/src/pages/public/ProductDetail.jsx`:
  - Dùng `getAvailableStock(variants, selectedColor, selectedSize, product?.totalStock)`, `getOptionStock`, `getStockStatusMeta`.
  - Cập nhật badge cạnh giá: xanh lá (`state === "in"`), vàng hổ phách (`state === "low"`), đỏ (`state === "out"`).
  - Các nút màu sắc / kích thước có `optionStock === 0` hiển thị mờ + gạch ngang (`opacity-45 line-through`).
  - Thêm dòng trạng thái tồn kho ngắn gọn ngay cạnh stepper số lượng (`stockMeta.detailText`).
  - `useEffect` tự động clamp `quantity` về `Math.max(1, Math.min(q, availableStock))` khi `availableStock > 0` thay đổi do đổi biến thể.
  - Disable nút `+` khi `isOutOfStock || quantity >= availableStock`.
- `velaro-frontend/src/components/product/ProductCard.jsx`:
  - Dùng `getStockStatusMeta(product.totalStock)` để hiển thị `Còn X` / `Chỉ còn X` / `Hết hàng` (chỉ hiển thị số khi `totalStock` là số hợp lệ; giữ `"Còn hàng"` nếu `undefined` ở dữ liệu `localStorage` cũ).
  - Cập nhật chấm tròn trạng thái tương ứng (`bg-accentGold` / `bg-amber-500` / `bg-red-500`).
- `velaro-frontend/src/pages/public/ComboDetail.jsx`:
  - Với từng món trong combo: tìm biến thể đang chọn (`selectedVariant`), dùng `getStockStatusMeta(selectedVariant?.stockQuantity)` để hiển thị tồn kho cạnh `SL: {item.quantity}`.
  - Trên các nút variant pills: nếu `v.stockQuantity != null && v.stockQuantity <= 0`, làm mờ + gạch ngang và gắn `(Hết)`.

---

## 3. Thiết Kế Part 2 — Multi-Banner Sự Kiện & Ưu Đãi Trên Landing Page

### 3.1 Bộ ảnh banner thiết kế riêng (`velaro-frontend/src/assets/images/banners/`)
Tạo bằng `image-generator` trong giai đoạn Implement (6 ảnh tỉ lệ 16:9, phong cách chụp ảnh thương mại luxury tối giản, tông màu đen obsidian / nâu da / vàng champagne / kem ấm, vùng trái có khoảng tối/mềm để chữ tiếng Việt nổi bật, không chèn text rối trong ảnh):
- **4 ảnh Main Carousel**:
  1. `banner-holiday-event.png` — Sự kiện ưu đãi mùa lễ hội phụ kiện nam cao cấp (hộp quà đen vàng, đồng hồ, thắt lưng, ví da).
  2. `banner-watch-collection.png` — Bộ sưu tập đồng hồ nam tinh xảo.
  3. `banner-leather-craft.png` — Nghệ thuật da thật Ý (thắt lưng khóa tự động & ví da).
  4. `banner-combo-gift.png` — Combo quà tặng quý ông trọn bộ.
- **2 ảnh Side Promo**:
  5. `banner-side-combo.png` — Banner phụ Combo ưu đãi tiết kiệm.
  6. `banner-side-wallet.png` — Banner phụ Bộ sưu tập ví da tối giản.

### 3.2 File mới
- `velaro-frontend/src/constants/landingBanners.js`:
  - Import tĩnh 6 ảnh banner từ `../assets/images/banners/...`.
  - Xuất `MAIN_CAMPAIGN_BANNERS` (4 slides) và `SIDE_PROMO_BANNERS` (2 banners) gồm: `id`, `badge`, `title`, `subtitle`, `meta`, `ctaLabel`, `to` (chỉ dùng `PATHS` / `ROUTES`), `image`, `imageAlt`.
- `velaro-frontend/src/components/home/CampaignBannerSection.jsx`:
  - Wrapper: `max-w-[1320px] mx-auto px-4 sm:px-6 py-6 sm:py-8 lg:py-10` trên nền `#f8f5ef` / `dark:bg-[#151412]`.
  - Bố cục `grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4`.
  - **Cột trái (`lg:col-span-8`) — Interactive Carousel**:
    - State: `activeIndex` (0), `isPaused` (false), `touchStartX` ref.
    - Auto-play `5500ms` bằng `setInterval`, tự tạm dừng khi `isPaused` (hover/focus) hoặc `banners.length <= 1`, dọn sạch khi unmount.
    - Chuyển slide mượt bằng `opacity`/`transform` CSS.
    - Nút mũi tên trái (`<`) / phải (`>`) tròn tinh tế có viền mảnh + backdrop blur (`aria-label="Banner trước"` / `"Banner tiếp theo"`).
    - Thanh pagination dots ở đáy giữa (dot active dạng pill dài màu vàng champagne `#cca43b`).
    - Hỗ trợ phím `ArrowLeft` / `ArrowRight` (`onKeyDown` trên container `tabIndex={0}`) và touch swipe (`onTouchStart` / `onTouchEnd`, ngưỡng `40px`).
    - Lớp phủ gradient tối bên trái để đảm bảo độ tương phản chữ WCAG trên mọi ảnh nền.
  - **Cột phải (`lg:col-span-4`) — 2 Banner Phụ**:
    - Desktop (`lg`): xếp dọc 2 tầng bằng tổng chiều cao carousel (`lg:grid-rows-2`).
    - Tablet / Mobile (`< lg`): lưới 2 cột (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 sm:gap-4`).
    - Hiệu ứng hover phóng nhẹ ảnh (`group-hover:scale-105`), toàn thẻ là `<Link>` điều hướng tới trang đích.
    - Tất cả ảnh phụ và slide > 0 dùng `loading="lazy" decoding="async"`.

### 3.3 File cập nhật
- `velaro-frontend/src/pages/public/HomePage.jsx`:
  - Import và render `<CampaignBannerSection />` ngay sau `<BenefitsStrip />` và trước `<ProductList />`.

---

## 4. Verification Gates (Cho Giai Đoạn Implement)

- Unit test helper tồn kho: `npm --prefix velaro-frontend run test -- src/utils/stockDisplay.test.js`
- Full Frontend tests: `npm --prefix velaro-frontend run test`
- Production build: `npm --prefix velaro-frontend run build`
