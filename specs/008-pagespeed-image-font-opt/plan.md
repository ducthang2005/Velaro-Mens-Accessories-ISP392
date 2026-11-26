# Implementation Plan: Tối ưu hình ảnh, LCP Preload, Preconnect & Craftsmanship Animations (008)

**Branch**: `008-pagespeed-image-font-opt` | **Date**: 2026-11-26 | **Spec**: [spec.md](./spec.md)

## Summary

Tối ưu toàn diện nhóm tài nguyên hình ảnh, phát hiện LCP, điểm kết nối trước (`preconnect`), nạp Google Fonts không chặn hiển thị (`200 ms`) và loại bỏ non-composited animations trong `CraftsmanshipShowcase.jsx` trên `velaro-frontend/`:
1. Chuyển đổi & nén lại 13 hình ảnh trang chủ bằng `sharp` sang WebP kích thước Retina 2x (tổng `dist/assets/` `< 400 KiB`, giảm từ `3.510,0 KiB`), cập nhật import, xoá ảnh cũ dư thừa và gắn `fetchPriority="high"` / `loading="lazy"` / `decoding="async"` / `width` & `height`.
2. Thêm Vite plugin `preloadHeroImage()` trong `vite.config.js` tự động inject `<link rel="preload" as="image" ... fetchpriority="high">` cho `velaro-boutique-hero*.webp` vào `dist/index.html` để trình duyệt tìm thấy yêu cầu LCP ngay từ HTML ban đầu.
3. Trong `velaro-frontend/index.html`, bổ sung 3 thẻ `preconnect` (`fonts.googleapis.com`, `fonts.gstatic.com`, `velaro-backend.onrender.com`) và tải Google Fonts non-blocking (`preload as="style"` + `onload` + `<noscript>`).
4. Chuẩn hoá hoạt ảnh `CraftsmanshipShowcase.jsx` sang `transition-[opacity,transform]`, bỏ transition gây repaint/layout trên tab & badge, và chỉ chạy `setInterval` khi section nằm trong viewport qua `IntersectionObserver`.

## Technical Context

- **Framework**: React 19, Vite (`vite.config.js`), Tailwind CSS (`velaro-frontend/`)
- **Image Processing Tooling**: `sharp` (có sẵn trong `velaro-frontend/node_modules`)
- **Verification Gate**: `npm --prefix velaro-frontend run build` (exit code `0`) + kiểm tra `dist/index.html` có preload hero image, `preconnect`, Google Fonts non-blocking và tổng dung lượng 13 ảnh WebP trong `dist/assets/`.
- **Constraints**:
  - Giữ tên file `velaro-boutique-hero.webp` in-place để `Login.jsx`, `Register.jsx`, `ForgotPassword.jsx` tự động hưởng lợi mà không cần sửa code Auth.
  - Giữ nguyên kênh alpha (nền trong suốt) cho `velaro-gold-crest.webp`, `chanel.webp` và `burberry.webp`.
  - Giới hạn đúng 3 thẻ `preconnect` trong `index.html` (`<= 4` theo khuyến nghị PageSpeed).

## Asset & File Mapping

### 1. Chuyển đổi & Nén ảnh (`velaro-frontend/src/assets/images/`)

| File nguồn cũ | File WebP đích | Kích thước đích (max) | Mục tiêu dung lượng |
|---|---|---|---|
| `contact_img.png` | `contact_img.webp` | maxWidth `860` | `< 35 KiB` |
| `category/watch.jpg` | `category/watch.webp` | maxWidth `1000` | `< 70 KiB` |
| `category/belt.jpg` | `category/belt.webp` | maxWidth `1100` | `< 65 KiB` |
| `category/wallet.jpg` | `category/wallet.webp` | maxWidth `800` | `< 50 KiB` |
| `category/ring.jpg` | `category/ring.webp` | maxWidth `800` | `< 45 KiB` |
| `velaro-gold-crest.png` | `velaro-gold-crest.webp` | `128x128` (alpha) | `< 8 KiB` |
| `velaro-boutique-hero.webp` | `velaro-boutique-hero.webp` | `1280x720` (in-place) | `< 105 KiB` |
| `brands/hermes.jpg` | `brands/hermes.webp` | maxWidth `200` | `< 6 KiB` |
| `brands/lacoste.jpg` | `brands/lacoste.webp` | maxWidth `200` | `< 6 KiB` |
| `brands/chanel.png` | `brands/chanel.webp` | maxWidth `200` (alpha) | `< 6 KiB` |
| `brands/burberry.png` | `brands/burberry.webp` | maxWidth `200` (alpha) | `< 6 KiB` |
| `brands/CDlogo.jpg` | `brands/CDlogo.webp` | maxWidth `200` | `< 6 KiB` |
| `brands/LVlogo.jpg` | `brands/LVlogo.webp` | maxWidth `200` | `< 6 KiB` |

### 2. Cập nhật HTML, Vite Config & React Components (`velaro-frontend/`)

- `velaro-frontend/index.html`:
  - Thêm 3 `<link rel="preconnect">`: `https://fonts.googleapis.com`, `https://fonts.gstatic.com` (`crossorigin`), `https://velaro-backend.onrender.com` (`crossorigin`).
  - Đổi link Google Fonts sang `rel="preload" as="style"` + `onload="this.onload=null;this.rel='stylesheet'"` + `<noscript>`.
- `velaro-frontend/vite.config.js`:
  - Thêm plugin `preloadHeroImage()` trong mảng `plugins` sử dụng hook `transformIndexHtml(html, ctx)`: tìm entry `velaro-boutique-hero` kết thúc bằng `.webp` trong `ctx?.bundle` và trả về tag `{ tag: 'link', attrs: { rel: 'preload', as: 'image', type: 'image/webp', href: '/' + asset.fileName, fetchpriority: 'high' }, injectTo: 'head' }`.
- `velaro-frontend/src/components/home/HeroSection.jsx`: Thêm `fetchPriority="high"` và `decoding="async"` cho ảnh LCP `boutiqueHero`.
- `velaro-frontend/src/components/home/ContactSection.jsx`: Đổi import sang `contact_img.webp`, thêm `loading="lazy"` và `decoding="async"`.
- `velaro-frontend/src/components/home/CraftsmanshipShowcase.jsx`:
  - Đổi import 4 ảnh category sang `.webp`, thêm `loading="lazy"` và `decoding="async"` trên `<img>`.
  - Đổi `transition-all duration-700 ease-out` trên `<img>` thành `transition-[opacity,transform] duration-700 ease-out`.
  - Trên `<button role="tab">`: bỏ `transition-all`, giữ cố định `border` (`border-transparent` khi selected) và `font-semibold` để không animate `border-width`, `font-weight`, `box-shadow`, `background-color`, `color`; bỏ `transition-colors` trên badge `<span>`.
  - Gắn `sectionRef` + `IntersectionObserver` để chỉ chạy `setInterval` auto-advance 6s khi `#craftsmanship` nằm trong viewport.
- `velaro-frontend/src/components/home/CategorySection.jsx`: Đổi import 4 ảnh category sang `.webp`, thêm `loading="lazy"` và `decoding="async"`.
- `velaro-frontend/src/components/home/BrandStory.jsx`: Đổi import 6 logo sang `.webp`, thêm `loading="lazy"` và `decoding="async"`.
- `velaro-frontend/src/components/layout/Navbar.jsx`: Đổi import `velaro-gold-crest.webp` và 4 ảnh category `.webp`; thêm `width="40" height="40"` cho logo header và `loading="lazy" decoding="async"` cho ảnh mega-menu.
- `velaro-frontend/src/components/layout/Footer.jsx`: Đổi import sang `velaro-gold-crest.webp` và thêm `loading="lazy" decoding="async"`.
- `velaro-frontend/src/components/common/BrandLogo.jsx`: Đổi import sang `velaro-gold-crest.webp`.
- `velaro-frontend/src/constants/brandLogos.js`: Đổi import 6 logo đối tác sang `.webp`.

## Verification Plan

1. Chạy script Node sử dụng `sharp` để chuyển đổi, resize 13 ảnh, in bảng thống kê dung lượng trước/sau và xoá 12 file ảnh gốc cũ.
2. Quét `velaro-frontend/src` bằng `Select-String` đảm bảo không còn import nào trỏ tới 12 file ảnh cũ.
3. Chạy `npm --prefix velaro-frontend run build` (exit code `0`) và kiểm tra:
   - Tổng dung lượng 13 asset `.webp` trong `velaro-frontend/dist/assets/` nhỏ hơn `400 KiB`.
   - `velaro-frontend/dist/index.html` có đủ `<link rel="preload" as="image" ... fetchpriority="high">`, 3 `<link rel="preconnect">` và Google Fonts non-blocking.
