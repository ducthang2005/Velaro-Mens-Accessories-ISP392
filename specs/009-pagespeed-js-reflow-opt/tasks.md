# Tasks: Tối ưu JS Bundle Code-Splitting, Lazy Google OAuth, Forced Reflow & Scroll Reveal (009)

**Input**: `spec.md`, `plan.md` | **Scope**: `velaro-frontend/`

## Phase 1: Code-Splitting & Lazy Google OAuth (US-01)

- [x] [T001] [US1] Cập nhật `velaro-frontend/src/routes/AppRoutes.jsx` chuyển toàn bộ route ngoài trang chủ (`ProductsPage`, `ProductDetail`, `ComboPage`, `ComboDetail`, `CartPage`, 3 trang Policy, `AuthLayout`, `Login`, `Register`, `ForgotPassword`, toàn bộ Customer/Admin/Manager/Staff pages và `AdminLayout`) sang `React.lazy` + `<Suspense>`, giữ `HomePage`, `MainLayout`, `ProtectedRoute` eager để bảo vệ LCP, và xoá 8 import không sử dụng (`ProductList`, `BrandListPage`, `CustomerList`, `ShipmentPage`, `ReturnManagement`, `VoucherManagePage`, `CategoryList`, `InventoryPage`).
- [x] [T002] [US1] Cập nhật `velaro-frontend/src/pages/public/HomePage.jsx` lazy-load `AiChatBox` bằng `React.lazy` + `<Suspense fallback={null}>`.
- [x] [T003] [US1] Gỡ `<GoogleOAuthProvider>` khỏi `velaro-frontend/src/main.jsx` và bọc riêng `<GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>` bên trong `velaro-frontend/src/pages/auth/Login.jsx` (bọc `LoginContent` qua `export default function Login()`) để loại bỏ `/gsi/client` (`100,4 KiB`) khỏi trang chủ và các trang ngoài `/login`.

## Phase 2: Khắc phục Forced Reflow & Chuyển Scroll Reveal sang GPU Compositor (US-02, US-03)

- [x] [T004] [US2] Refactor hàm `update()` trong `velaro-frontend/src/hooks/useHomeScrollReveal.js` tách rõ **Phase 1 (Batch DOM Reads)**: đọc toàn bộ `stage.getBoundingClientRect()`, `viewport.offsetHeight`, `item.getBoundingClientRect().top`, `standalone.getBoundingClientRect().top` trước; rồi **Phase 2 (Batch DOM Writes)**: mới gọi `classList.toggle` (chỉ khi thay đổi), `style.setProperty("--stage-progress", ...)`, `dispatchEvent`, `applyElementState(...)`; đồng thời ngừng ghi `--reveal-blur` trong `applyElementState`.
- [x] [T005] [US3] Cập nhật `velaro-frontend/src/index.css` (vùng `.home-scroll-enabled [data-scroll-reveal]` và `@media (prefers-reduced-motion: reduce)`): gỡ `filter: blur(var(--reveal-blur, 0px))` khỏi selector, `transition`, `will-change`; chuyển sang `transform: translate3d(0, var(--reveal-shift, 0px), 0) scale(var(--reveal-scale, 1))` và `opacity` với `will-change: opacity, transform`.

## Phase 3: Kiểm tra Bundle & Build Verification

- [x] [T006] [US1] [US2] [US3] Chạy `npm --prefix velaro-frontend run build` (exit code `0`), kiểm tra danh sách chunk trong `velaro-frontend/dist/assets/*.js` xác nhận entry `index-D-gQyevF.js` giảm xuống `119.02 kB` gzip (`366.99 kB` raw) nhờ tách riêng `Dashboard` (`496.75 kB` / `128.42 kB` gzip), `react-select` (`86.05 kB`), `CheckoutPage`, `Profile`, `AiChatBox` và các route khác; `@react-oauth/google` chỉ nằm trong chunk `Login-BGxvif1K.js`.
- [x] [T007] [US1] [US2] [US3] Đánh dấu `[x]` trong `specs/009-pagespeed-js-reflow-opt/tasks.md` và báo cáo bảng đối chiếu trước/sau chi tiết.
