# Tasks: Tối ưu hình ảnh, LCP Preload, Preconnect & Craftsmanship Animations (008)

**Input**: `spec.md`, `plan.md` | **Scope**: `velaro-frontend/`

## Phase 1: Tối ưu 13 Hình ảnh trang chủ & Loading Attributes (US-01)

- [x] [T001] [US1] Chạy script Node dùng `sharp` (`velaro-frontend/node_modules/sharp`) để chuyển đổi 12 ảnh PNG/JPG sang `.webp` đúng kích thước Retina 2x và nén in-place `velaro-boutique-hero.webp` (`1280x720`) tại `velaro-frontend/src/assets/images/`, đồng thời xoá 12 file ảnh gốc cũ sau khi xác nhận kích thước đạt ngưỡng mục tiêu.
- [x] [T002] [US1] Cập nhật `velaro-frontend/src/components/home/HeroSection.jsx` để gắn `fetchPriority="high"` và `decoding="async"` cho ảnh LCP Hero.
- [x] [T003] [US1] Thêm Vite plugin `preloadHeroImage()` trong `velaro-frontend/vite.config.js` (hook `transformIndexHtml`) để tự động inject `<link rel="preload" as="image" type="image/webp" href="/<hashed-hero>" fetchpriority="high">` vào `<head>` của `dist/index.html`.
- [x] [T004] [US1] [US3] Cập nhật `velaro-frontend/src/components/home/CraftsmanshipShowcase.jsx`: đổi 4 ảnh category sang `.webp` + `loading="lazy" decoding="async"`; thay `transition-all` trên `<img>` bằng `transition-[opacity,transform]`; bỏ `transition-all` / `transition-colors` trên `<button role="tab">` và badge `<span>` (giữ cố định `border` với `border-transparent` khi selected và cố định `font-semibold`); đồng thời dùng `IntersectionObserver` + `useRef` để chỉ chạy `setInterval` 6s khi `#craftsmanship` nằm trong viewport.
- [x] [T005] [US1] Cập nhật `velaro-frontend/src/components/home/ContactSection.jsx`, `velaro-frontend/src/components/home/CategorySection.jsx` và `velaro-frontend/src/components/home/BrandStory.jsx` sang đường dẫn `.webp` mới và bổ sung `loading="lazy" decoding="async"` cho toàn bộ `<img>` below-the-fold.
- [x] [T006] [US1] Cập nhật `velaro-frontend/src/components/layout/Navbar.jsx`, `velaro-frontend/src/components/layout/Footer.jsx`, `velaro-frontend/src/components/common/BrandLogo.jsx` và `velaro-frontend/src/constants/brandLogos.js` sang các asset `.webp` mới; bổ sung `width="40" height="40"` cho logo Navbar và `loading="lazy" decoding="async"` cho ảnh mega-menu/footer.

## Phase 2: Loại bỏ Render-Blocking Google Fonts & Bổ sung Preconnect (US-02)

- [x] [T007] [US2] Cập nhật `velaro-frontend/index.html` bổ sung 3 `<link rel="preconnect">` (`https://fonts.googleapis.com`, `https://fonts.gstatic.com` có `crossorigin`, và `https://velaro-backend.onrender.com` có `crossorigin`), đồng thời chuyển link Google Fonts sang nạp bất đồng bộ (`rel="preload" as="style"` + `onload="this.onload=null;this.rel='stylesheet'"` + `<noscript>` fallback).

## Phase 3: Kiểm tra tích hợp & Build Verification

- [x] [T008] [US1] Quét lại `velaro-frontend/src` đảm bảo không còn tham chiếu import trỏ tới 12 ảnh `.png`/`.jpg` cũ đã xoá (`OLD_REFS_COUNT: 0`).
- [x] [T009] [US1] [US2] [US3] Chạy `npm --prefix velaro-frontend run build` (exit code `0`), xác nhận tổng dung lượng 13 asset `.webp` còn `336.6 KiB` (`326.6 KiB` file trong `dist/assets/` + `~10 KiB` inline 5 logo nhỏ, giảm `90.4%` so với `3,510.0 KiB`) và `dist/index.html` có preload ảnh Hero LCP, 3 preconnect cùng Google Fonts non-blocking; đánh dấu `[x]` vào `tasks.md`.
