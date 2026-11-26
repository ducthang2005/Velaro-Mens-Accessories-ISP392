# Feature Specification: Tối ưu JS Bundle Code-Splitting, Lazy Google OAuth, Forced Reflow & GPU-Composited Scroll Reveal

**Feature Branch**: `009-pagespeed-js-reflow-opt`
**Created**: 2026-11-26
**Status**: Draft (Review Gate)
**Target Scope**: `velaro-frontend/`

## Bối cảnh & Chỉ số đầu vào (Baseline từ 11 ảnh PageSpeed Insights Desktop)

Từ 11 ảnh chụp bổ sung trong báo cáo PageSpeed Insights (chế độ Máy tính) cho `velaro-mens-accessories.vercel.app`:
1. **Giảm JavaScript không dùng đến — Mức tiết kiệm ước tính: `356 KiB`**:
   - `/assets/index-*.js` (Velaro first-party): **`358,8 KiB`** -> mức tiết kiệm **`269,8 KiB`** (do import tĩnh toàn bộ 25+ trang Customer, Admin, Manager, Staff, Policy, Auth và `AiChatBox` vào entry bundle trang chủ).
   - `/gsi/client` (`accounts.google.com`): **`100,4 KiB`** -> mức tiết kiệm **`85,8 KiB`** (do `<GoogleOAuthProvider>` bọc toàn app tại `main.jsx`, ép tải SDK Google Sign-In ngay ở trang chủ dù chỉ dùng ở `/login`).
2. **Tránh các tài nguyên lớn trên mạng — Tổng kích thước: `4.297 KiB`**:
   - Sau khi `008` xử lý cụm ảnh (`3.510 KiB` -> `< 400 KiB`) và `009` tách code JS + trì hoãn `/gsi/client`, tổng kích thước mạng trang chủ hướng tới **`< 800 KiB`**.
3. **Tránh những việc cần nhiều thời gian thực hiện trong chuỗi chính — 2 tác vụ dài tổng `149 ms`**:
   - `86 ms` + `63 ms` trong `/assets/index-*.js`.
4. **Buộc chỉnh lại luồng (Forced reflow)**:
   - Tổng thời gian chỉnh lại luồng trong `index-*.js`: **`32 ms` + `6 ms` + `56 ms`** (xảy ra khi JS đọc thuộc tính hình học `getBoundingClientRect()` / `offsetHeight` xen kẽ sau khi ghi DOM `classList.toggle` / `style.setProperty` trong `useHomeScrollReveal.js`).
5. **Ảnh động không được ghép (Non-composited animations — 11 phần tử)**:
   - Các phần tử `[data-scroll-reveal]` (`section` / card / `home-pin-heading` / nút danh mục) đang animate `filter: blur(var(--reveal-blur, 0px))` vốn thuộc thuộc tính có thể dịch chuyển pixel nhưng không được GPU compositor tối ưu hoàn toàn như `transform` và `opacity`.
6. **Ghi chú hạng mục không cần sửa**:
   - *Tối ưu hoá kích thước DOM* (`382` phần tử, chiều sâu `16`, max `6` con) đã ở mức xanh/tốt — giữ nguyên.

---

## User Stories

### US-01: Route Code-Splitting, Lazy `AiChatBox` & Cô lập Google OAuth SDK khỏi trang chủ
Là người dùng truy cập trang chủ Velaro lần đầu, tôi muốn trình duyệt chỉ tải mã JavaScript cần thiết cho trang chủ (không tải mã của trang Quản trị, Nhân viên, Checkout hay Google Sign-In `/gsi/client`) để giảm đáng kể JS không dùng đến và rút ngắn thời gian thực thi main thread.

**Acceptance Scenarios**:
1. **Given** `AppRoutes.jsx` đang import tĩnh toàn bộ 25+ trang con và `HomePage.jsx` import tĩnh `AiChatBox`, **When** chuyển các route ngoài trang chủ (`ProductsPage`, `ProductDetail`, `ComboPage`, `ComboDetail`, `CartPage`, 3 trang Policy, `AuthLayout`, `Login`, `Register`, `ForgotPassword`, Customer/Admin/Manager/Staff pages và `AdminLayout`) sang `React.lazy` + `<Suspense>`, đồng thời lazy-load `AiChatBox`, **Then** giữ nguyên `HomePage`, `MainLayout` và `ProtectedRoute` ở dạng eager để bảo vệ LCP, còn bundle trang chủ không còn chứa mã của các route khác.
2. **Given** `main.jsx` đang bọc `<GoogleOAuthProvider>` ở gốc ứng dụng khiến `/gsi/client` (`100,4 KiB`) tải ở mọi trang, **When** chuyển `<GoogleOAuthProvider>` vào riêng `velaro-frontend/src/pages/auth/Login.jsx`, **Then** trang chủ không tải `/gsi/client` và chức năng đăng nhập Google tại `/login` vẫn hoạt động bình thường.

### US-02: Khắc phục Forced Reflow trong `useHomeScrollReveal.js`
Là người dùng cuộn trang chủ Velaro, tôi muốn động cơ scrollytelling thực hiện gom toàn bộ thao tác đọc hình học trước khi ghi style/class để trình duyệt không bị ép tính lại layout (Forced Reflow) nhiều lần mỗi khung hình.

**Acceptance Scenarios**:
1. **Given** hàm `update()` trong `velaro-frontend/src/hooks/useHomeScrollReveal.js` hiện đọc `getBoundingClientRect()` / `offsetHeight` rồi ghi `classList.toggle`, `style.setProperty`, `applyElementState` đan xen trong vòng lặp `stages.forEach`, **When** tách thành **Phase 1 (Batch DOM Reads)** đọc hết các rect và `offsetHeight` rồi mới sang **Phase 2 (Batch DOM Writes)** cập nhật DOM và ngừng ghi `--reveal-blur`, **Then** loại bỏ nguyên nhân layout thrashing / Forced Reflow trong frame cuộn trang.

### US-03: Chuyển Scroll-Reveal sang GPU Compositor (`transform` + `opacity`) trong `index.css`
Là người dùng xem trang chủ trên trình duyệt Desktop/Mobile, tôi muốn hiệu ứng `[data-scroll-reveal]` chỉ sử dụng `transform: translate3d(...) scale(...)` và `opacity` thay cho `filter: blur(...)` để toàn bộ 11 phần tử hoạt ảnh chạy mượt trên GPU compositor.

**Acceptance Scenarios**:
1. **Given** `velaro-frontend/src/index.css` đang định nghĩa `filter: blur(var(--reveal-blur, 0px))` và `will-change: opacity, translate, scale, filter` trên `.home-scroll-enabled [data-scroll-reveal]`, **When** gỡ bỏ hoàn toàn `filter` / `--reveal-blur` và chuyển sang `transform: translate3d(0, var(--reveal-shift, 0px), 0) scale(var(--reveal-scale, 1))` với `will-change: opacity, transform`, **Then** giữ nguyên cảm giác xuất hiện mượt mà mà không gây non-composited `filter` animation.

---

## Functional Requirements

- **FR-01**: Refactor `velaro-frontend/src/routes/AppRoutes.jsx` sử dụng `React.lazy` + `<Suspense>` cho toàn bộ route ngoài trang chủ (`ProductsPage`, `ProductDetail`, `ComboPage`, `ComboDetail`, `CartPage`, `ReturnPolicyPage`, `ShoppingGuidePage`, `TermsOfServicePage`, `AuthLayout`, `Login`, `Register`, `ForgotPassword`, tất cả Customer/Admin/Manager/Staff pages và `AdminLayout`), giữ eager `HomePage`, `MainLayout`, `ProtectedRoute`, và xoá 8 import dư thừa không dùng (`ProductList`, `BrandListPage`, `CustomerList`, `ShipmentPage`, `ReturnManagement`, `VoucherManagePage`, `CategoryList`, `InventoryPage`).
- **FR-02**: Lazy-load `AiChatBox` trong `velaro-frontend/src/pages/public/HomePage.jsx` với `<Suspense fallback={null}>`.
- **FR-03**: Di chuyển `<GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>` từ `velaro-frontend/src/main.jsx` vào bọc bên trong `velaro-frontend/src/pages/auth/Login.jsx` (tách `LoginContent` được bọc bởi `<GoogleOAuthProvider>` ở `export default function Login()`), đảm bảo `@react-oauth/google` và `/gsi/client` chỉ nạp khi truy cập `/login`.
- **FR-04**: Refactor hàm `update()` trong `velaro-frontend/src/hooks/useHomeScrollReveal.js` theo mẫu 2 pha rõ ràng:
  - Phase 1 (Batch DOM Reads): thu thập toàn bộ dữ liệu đo đạc (`stage.getBoundingClientRect()`, `viewport.offsetHeight`, `item.getBoundingClientRect().top`, `standalone.getBoundingClientRect().top`) trước khi sửa bất kỳ style/class nào.
  - Phase 2 (Batch DOM Writes): mới thực hiện `classList.toggle` (chỉ gọi khi trạng thái thay đổi), `stage.style.setProperty("--stage-progress", ...)`, `dispatchEvent`, và `applyElementState(...)`. Ngừng ghi `--reveal-blur` trong `applyElementState`.
- **FR-05**: Cập nhật `velaro-frontend/src/index.css` (vùng `.home-scroll-enabled [data-scroll-reveal]` và `@media (prefers-reduced-motion: reduce)`): gỡ `filter: blur(...)`, `transition: ... filter`, và `will-change: ... filter`; sử dụng `transform: translate3d(0, var(--reveal-shift, 0px), 0) scale(var(--reveal-scale, 1))`, `opacity`, và `will-change: opacity, transform`.

## Success Criteria

- **SC-01**: `npm --prefix velaro-frontend run build` thành công với exit code `0`, entry chunk `dist/assets/index-*.js` tách thành nhiều route chunk nhỏ và giảm đáng kể dung lượng so với `358,8 KiB` gốc.
- **SC-02**: `@react-oauth/google` chỉ xuất hiện trong chunk `Login` (không nằm trong entry `index-*.js` hay chunk trang chủ), loại bỏ tải `/gsi/client` (`100,4 KiB`) ở trang chủ.
- **SC-03**: Kết hợp với `008`, tổng kích thước mạng trang chủ giảm từ `4.297 KiB` xuống `< 800 KiB`; loại bỏ vòng lặp read-after-write gây Forced Reflow trong `useHomeScrollReveal.js` và loại bỏ `filter: blur` trong `index.css`.
