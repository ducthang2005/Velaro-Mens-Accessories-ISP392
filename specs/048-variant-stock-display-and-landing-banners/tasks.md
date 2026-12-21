# Tasks: 048-variant-stock-display-and-landing-banners

**Input**: `specs/048-variant-stock-display-and-landing-banners/spec.md`, `specs/048-variant-stock-display-and-landing-banners/plan.md`  
**Format**: `- [ ] [Txxx] [USx] Mô tả chi tiết`

---

## Phase 1: Exact Stock Display Logic & UI

- [x] [T001] [US1] Tạo helper thuần `velaro-frontend/src/utils/stockDisplay.js` (`LOW_STOCK_THRESHOLD = 5`, `getAvailableStock`, `getOptionStock`, `getStockStatusMeta`) và unit test `velaro-frontend/src/utils/stockDisplay.test.js`.
- [x] [T002] [US1] Cập nhật `velaro-frontend/src/pages/public/ProductDetail.jsx`: hiển thị chính xác tồn kho sản phẩm/biến thể ở badge cạnh giá và dòng trạng thái cạnh bộ chọn số lượng, thu hẹp theo màu/size đang chọn, làm mờ/gạch ngang option hết hàng, tự clamp `quantity` khi đổi biến thể và disable nút `+` khi đạt tồn kho tối đa.
- [x] [T003] [US1] Cập nhật `velaro-frontend/src/components/product/ProductCard.jsx` (hiển thị `Còn X` / `Chỉ còn X` / `Hết hàng`, tương thích ngược `"Còn hàng"` khi `totalStock === undefined`) và `velaro-frontend/src/pages/public/ComboDetail.jsx` (hiển thị số lượng tồn của biến thể đang chọn từng món trong combo, làm mờ và gắn `(Hết)` với biến thể hết hàng).

---

## Phase 2: Bespoke Landing Banners & Carousel UI

- [x] [T004] [US2] Tạo đầy đủ bộ 6 ảnh banner luxury thiết kế riêng bằng `image-generator` và nén toàn bộ sang `.webp` bằng `sharp` tại `velaro-frontend/src/assets/images/banners/` (`banner-holiday-event.webp`, `banner-combo-gift.webp`, `banner-leather-craft.webp`, `banner-watch-collection.webp`, `banner-side-wallet.webp`, `banner-side-ring.webp`).
- [x] [T005] [US2] Tạo file cấu hình `velaro-frontend/src/constants/landingBanners.js` (`MAIN_CAMPAIGN_BANNERS`, `SIDE_PROMO_BANNERS`) sử dụng đúng `PATHS` & `ROUTES` (kèm comment `shortcut: landing page event banners are static config in landingBanners.js, move to backend CMS/SystemSettings API if managers need runtime banner uploads without redeploy`).
- [x] [T006] [US2] Tạo component `velaro-frontend/src/components/home/CampaignBannerSection.jsx` (carousel trái `lg:col-span-8` với mũi tên trái/phải, pagination dots, auto-play 5.5s, tạm dừng khi hover/focus, phím mũi tên Left/Right, touch swipe mobile + 2 banner phụ cột phải `lg:col-span-4`, dark/light mode, lazy loading).
- [x] [T007] [US2] Tích hợp `<CampaignBannerSection />` vào `velaro-frontend/src/pages/public/HomePage.jsx` ngay sau `<BenefitsStrip />` và trước `<ProductList />`.

---

## Phase 3: Verification

- [x] [T008] Chạy kiểm chứng đầy đủ và đánh dấu `[x]` toàn bộ task trong `tasks.md`:
  - Unit test tồn kho: `npm --prefix velaro-frontend run test -- src/utils/stockDisplay.test.js`
  - Full Frontend tests: `npm --prefix velaro-frontend run test`
  - Frontend build: `npm --prefix velaro-frontend run build`
