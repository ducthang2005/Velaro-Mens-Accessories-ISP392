# Feature Specification: Tối ưu hình ảnh, LCP Preload, Preconnect & Non-composited Animations (PageSpeed Desktop)

**Feature Branch**: `008-pagespeed-image-font-opt`
**Created**: 2026-11-26
**Status**: Draft (Review Gate)
**Target Scope**: `velaro-frontend/`

## Bối cảnh & Chỉ số đầu vào (Baseline từ PageSpeed Insights Desktop)

Từ báo cáo PageSpeed Insights (chế độ Máy tính) cho `velaro-mens-accessories.vercel.app`:
- **Hiệu suất tổng thể**: `95/100`
- **FCP**: `0,4 giây` | **LCP**: `1,4 giây` (cảnh báo cam; tổng `690 ms` phần phụ gồm `410 ms` độ trễ tải tài nguyên, `40 ms` thời lượng tải, `240 ms` độ trễ hiển thị phần tử) | **TBT**: `50 mili giây` | **CLS**: `0` | **Speed Index**: `0,8 giây`
- **Các hạng mục được PageSpeed chỉ ra thuộc phạm vi tối ưu tài nguyên tĩnh, HTML `<head>`, LCP & Showcase**:
  1. **Cải thiện việc phân phối hình ảnh** — Mức tiết kiệm ước tính: **`3.103 KiB`** (`3.510,0 KiB` tổng kích thước, `3.102,5 KiB` có thể tiết kiệm) trên 13 ảnh tải ở trang chủ.
  2. **Phát hiện yêu cầu LCP (`velaro-boutique-hero.webp`)** — Hai mục bị đánh đỏ: ❌ *"Bạn nên áp dụng fetchpriority=high"* và ❌ *"Có thể tìm thấy yêu cầu trong tài liệu ban đầu"* (`410 ms` Resource load delay do Vite hash tên file ảnh trong JS bundle thay vì khai báo `<link rel="preload">` trong `index.html`).
  3. **Yêu cầu chặn hiển thị & Điểm gốc kết nối trước** — Mức tiết kiệm ước tính **`200 ms`** từ Google Fonts stylesheet (`1,8 KiB`, `200 ms`) và chưa có `<link rel="preconnect">` nào (`0` điểm gốc được kết nối trước) tới Google Fonts cũng như backend API (`https://velaro-backend.onrender.com`).
  4. **Ảnh động không được ghép (Non-composited animations) trong `CraftsmanshipShowcase.jsx`** — `<img>` dùng `transition-all` làm animate thuộc tính `scale`, còn `<button role="tab">` và badge `<span>` dùng `transition-all` / `transition-colors` gây animate các thuộc tính không hỗ trợ GPU compositing (`font-weight`, `background-color`, `border-*-color`, `border-*-width`, `color`, `box-shadow`), kèm timer 6s chạy liên tục kể cả khi section ngoài viewport.

---

## User Stories

### US-01: Chuyển đổi & Tối ưu phân phối 13 hình ảnh trang chủ + Preload LCP
Là người dùng truy cập trang chủ Velaro trên Desktop/Mobile, tôi muốn toàn bộ ảnh thương hiệu, showroom, danh mục và hero banner được phân phối ở định dạng WebP gọn nhẹ đúng tỷ lệ hiển thị 2x Retina, đồng thời trình duyệt phát hiện & ưu tiên tải ảnh Hero LCP ngay từ tài liệu HTML ban đầu để giảm mạnh `410 ms` Resource load delay.

**Acceptance Scenarios**:
1. **Given** trang chủ đang phân phối 13 ảnh gốc PNG/JPG/WebP dung lượng lớn (`3.510,0 KiB` theo báo cáo), **When** chuyển đổi sang WebP chất lượng cao và resize về kích thước tối đa phù hợp khung hiển thị Retina 2x, **Then** tổng dung lượng 13 asset sau build (`dist/assets/`) giảm tối thiểu 88% (còn `< 400 KiB`) mà không vỡ nét hay mất nền trong suốt (alpha channel của emblem).
2. **Given** ảnh Hero (`velaro-boutique-hero.webp`) là phần tử LCP chính đang thiếu `fetchpriority="high"` và chưa được khai báo sớm trong HTML ban đầu, **When** trang build hoàn tất, **Then** `HeroSection.jsx` gắn `fetchPriority="high"` + `decoding="async"`, đồng thời `vite.config.js` tự động inject `<link rel="preload" as="image" type="image/webp" href="/<hashed-hero>" fetchpriority="high">` vào `<head>` của `dist/index.html`.
3. **Given** các ảnh showroom, danh mục, quy trình chế tác và logo đối tác nằm dưới màn hình đầu tiên (below the fold), **When** trang chủ render ban đầu, **Then** các thẻ `<img>` sử dụng `loading="lazy"` và `decoding="async"` (riêng emblem trên Navbar có `width="40" height="40"` để giữ `CLS = 0`).

### US-02: Loại bỏ chặn hiển thị Google Fonts & Bổ sung Preconnect tối đa `<= 4` origin
Là người dùng mở website Velaro lần đầu, tôi muốn trình duyệt thiết lập kết nối sớm tới các nguồn tài nguyên thiết yếu (Google Fonts và API backend) và không bị chặn bởi stylesheet Google Fonts trong critical rendering path, nhưng vẫn đảm bảo hiển thị đủ 3 họ font (`Be Vietnam Pro`, `Playfair Display`, `Cormorant Garamond`).

**Acceptance Scenarios**:
1. **Given** `velaro-frontend/index.html` hiện có 0 thẻ `preconnect` và đang nạp Google Fonts đồng bộ (`200 ms` render-blocking), **When** thêm 3 thẻ `preconnect` (`https://fonts.googleapis.com`, `https://fonts.gstatic.com` với `crossorigin`, và `https://velaro-backend.onrender.com` với `crossorigin`) kết hợp nạp Google Fonts qua `rel="preload" as="style"` + `onload` + `<noscript>`, **Then** số `preconnect` giữ ở mức `3` (`<= 4` theo khuyến nghị PageSpeed) và Google Fonts không còn chặn first paint.

### US-03: Chuyển hoạt ảnh `CraftsmanshipShowcase.jsx` sang GPU-Composited & Pause ngoài Viewport
Là người dùng tương tác với khu vực "Nghệ thuật chế tác vượt thời gian" (`CraftsmanshipShowcase.jsx`), tôi muốn hiệu ứng chuyển công đoạn mượt trên GPU và không phát sinh non-composited animations trên tab nút bấm hay ảnh ngoài khung nhìn.

**Acceptance Scenarios**:
1. **Given** ảnh trong `CraftsmanshipShowcase.jsx` đang dùng `transition-all` và `<button role="tab">` đang animate `font-weight`, `border-width`, `background-color`, `color`, `box-shadow`, **When** chuẩn hoá sang các thuộc tính thuần compositor (`transition-[opacity,transform]` cho `<img>`, giữ cố định `border` với `border-transparent` khi selected và cố định `font-semibold`, bỏ `transition-all` / `transition-colors` trên tab & badge) và chỉ chạy `setInterval` 6s khi `#craftsmanship` nằm trong viewport qua `IntersectionObserver`, **Then** loại bỏ hoàn toàn các cảnh báo non-composited animation trong `CraftsmanshipShowcase.jsx`.

---

## Functional Requirements

- **FR-01**: Chuyển đổi toàn bộ 12 ảnh PNG/JPG bị PageSpeed cảnh báo sang định dạng `.webp` và nén lại `velaro-boutique-hero.webp` in-place bằng thư viện `sharp` đã cài sẵn trong `velaro-frontend/node_modules`.
- **FR-02**: Áp dụng kích thước mục tiêu (Retina 2x theo khung hiển thị thực tế):
  - `contact_img.png` (`1376x768`, `1.365,2 KiB`) -> `contact_img.webp` (max width `860px`, `< 35 KiB`)
  - `category/watch.jpg` (`4000x6000`, `811,8 KiB`) -> `category/watch.webp` (max width `1000px`, `< 70 KiB`)
  - `category/belt.jpg` (`2768x1848`, `523,9 KiB`) -> `category/belt.webp` (max width `1100px`, `< 65 KiB`)
  - `category/wallet.jpg` (`736x736`, `99,6 KiB`) -> `category/wallet.webp` (max width `800px`, `< 50 KiB`)
  - `category/ring.jpg` (`720x1153`, `79,8 KiB`) -> `category/ring.webp` (max width `800px`, `< 45 KiB`)
  - `velaro-gold-crest.png` (`444x444`, `179,0 KiB`) -> `velaro-gold-crest.webp` (`128x128`, giữ alpha, `< 8 KiB`)
  - `velaro-boutique-hero.webp` (`1672x941`, `199,5 KiB`) -> `velaro-boutique-hero.webp` (`1280x720`, `< 105 KiB`)
  - 6 logo đối tác (`hermes.jpg`, `lacoste.jpg`, `chanel.png`, `burberry.png`, `CDlogo.jpg`, `LVlogo.jpg`) -> `.webp` max width `200px`, mỗi file `< 6 KiB`.
- **FR-03**: Cập nhật toàn bộ đường dẫn import tới các ảnh `.webp` mới trong `velaro-frontend/src/` và xoá các file ảnh gốc cũ đã thay thế.
- **FR-04**: Gắn `fetchPriority="high"` và `decoding="async"` cho ảnh Hero trong `HeroSection.jsx`; gắn `loading="lazy"` và `decoding="async"` cho các `<img>` below-the-fold (`ContactSection.jsx`, `CraftsmanshipShowcase.jsx`, `CategorySection.jsx`, `BrandStory.jsx`, `Navbar.jsx` mega menu thumbnails); thêm `width="40" height="40"` cho logo `Navbar.jsx` và cập nhật `Footer.jsx`, `BrandLogo.jsx`, `brandLogos.js`.
- **FR-05**: Bổ sung plugin Vite `preloadHeroImage()` trong `velaro-frontend/vite.config.js` dùng `transformIndexHtml(html, ctx)` tự động tìm asset `velaro-boutique-hero*.webp` trong `ctx?.bundle` và inject `<link rel="preload" as="image" type="image/webp" href="/<fileName>" fetchpriority="high">` vào `<head>` của `dist/index.html`.
- **FR-06**: Cập nhật `velaro-frontend/index.html` bổ sung 3 thẻ `preconnect` (`https://fonts.googleapis.com`, `https://fonts.gstatic.com` có `crossorigin`, và `https://velaro-backend.onrender.com` có `crossorigin`) và nạp Google Fonts non-blocking (`rel="preload" as="style"` + `onload="this.onload=null;this.rel='stylesheet'"` + `<noscript>`).
- **FR-07**: Tối ưu `CraftsmanshipShowcase.jsx`: đổi `transition-all` trên `<img>` sang `transition-[opacity,transform]`; bỏ `transition-all` và `transition-colors` trên `<button role="tab">` và badge `<span>`, cố định `border` (`border-transparent` khi active) và `font-semibold`; gắn `IntersectionObserver` + `useRef` để chỉ chạy `setInterval` 6s khi `#craftsmanship` nằm trong viewport.

## Success Criteria

- **SC-01**: Tổng dung lượng 13 asset hình ảnh sau build trong `dist/assets/` đạt **`< 400 KiB`** (giảm `> 88%` so với `3.510,0 KiB` ban đầu).
- **SC-02**: `dist/index.html` sau build chứa `<link rel="preload" as="image" type="image/webp" href="/assets/velaro-boutique-hero-*.webp" fetchpriority="high">`, đủ 3 `<link rel="preconnect">` và Google Fonts non-blocking kèm `<noscript>`.
- **SC-03**: `npm --prefix velaro-frontend run build` thành công với exit code `0`, không còn import ảnh cũ hoặc cảnh báo non-composited animation tại `CraftsmanshipShowcase.jsx`.
