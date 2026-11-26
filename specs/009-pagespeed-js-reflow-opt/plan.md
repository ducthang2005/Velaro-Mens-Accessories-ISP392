# Implementation Plan: Tối ưu JS Bundle, Lazy Google OAuth, Forced Reflow & Scroll Reveal (009)

**Branch**: `009-pagespeed-js-reflow-opt` | **Date**: 2026-11-26 | **Spec**: [spec.md](./spec.md)

## Summary

Giải quyết các vấn đề JavaScript runtime, unused JS (`356 KiB`), Forced Reflow (`32 ms + 6 ms + 56 ms`) và Non-composited Scroll-Reveal animations (`11` phần tử) trên `velaro-frontend/`:
1. **Route Code-Splitting & Dead Import Cleanup (`AppRoutes.jsx`, `HomePage.jsx`)**: Tách toàn bộ 25+ trang ngoài trang chủ sang `React.lazy` + `<Suspense>`, lazy-load `AiChatBox`, xoá 8 import thừa trong `AppRoutes.jsx`, giữ `HomePage` + `MainLayout` + `ProtectedRoute` eager để không làm chậm LCP.
2. **Cô lập Google OAuth SDK (`main.jsx`, `Login.jsx`)**: Chuyển `<GoogleOAuthProvider>` từ root app `main.jsx` vào riêng trang `/login` (`Login.jsx`), ngăn tải `/gsi/client` (`100,4 KiB`) ở trang chủ.
3. **Khắc phục Forced Reflow (`useHomeScrollReveal.js`)**: Tách hàm `update()` thành 2 pha **Batch DOM Reads** -> **Batch DOM Writes**, chỉ toggle class khi đổi trạng thái, và ngừng cập nhật `--reveal-blur`.
4. **GPU-Composited Scroll Reveal (`index.css`)**: Bỏ `filter: blur(...)` khỏi `[data-scroll-reveal]`, chuẩn hoá dùng `transform: translate3d(...) scale(...)` và `opacity` với `will-change: opacity, transform`.

## Technical Context

- **Framework**: React 19, Vite, React Router v7, `@react-oauth/google`
- **Verification Gate**: `npm --prefix velaro-frontend run build` (exit code `0`) và kiểm tra output bundle chunks trong `velaro-frontend/dist/assets/`.
- **Constraints**:
  - `HomePage`, `MainLayout` và `ProtectedRoute` PHẢI giữ import tĩnh (eager) trong `AppRoutes.jsx` để tránh thêm network round-trip cho trang chủ (LCP).
  - Xác nhận qua tìm kiếm trước đó: chỉ có `main.jsx` (`GoogleOAuthProvider`) và `Login.jsx` (`useGoogleLogin`) sử dụng `@react-oauth/google`, do đó chuyển provider vào `Login.jsx` an toàn cho `Register.jsx` và `ForgotPassword.jsx`.

## File-Level Architecture Plan

### 1. Code-Splitting & Lazy Google OAuth (US-01)
- `velaro-frontend/src/routes/AppRoutes.jsx`:
  - Giữ import tĩnh: `HomePage`, `MainLayout`, `ProtectedRoute`, `ROLES`, `Routes`, `Route`, `Navigate`.
  - Chuyển sang `lazy(() => import(...))`:
    - Public/Catalog: `ProductsPage`, `ProductDetail`, `ComboPage`, `ComboDetail`, `CartPage`, `ReturnPolicyPage`, `ShoppingGuidePage`, `TermsOfServicePage`.
    - Auth: `AuthLayout`, `Login`, `Register`, `ForgotPassword`.
    - Customer: `CustomerProfile`, `MyVouchersPage`, `CheckoutPage`, `BankTransferPage`, `PaymentReturnPage`, `OrderPage`, `OrderDetail`, `MySupportTickets`.
    - Dashboards & Layouts: `AdminLayout`, `InternalAccounts`, `SecurityLogs`, `StaffDashboard`, `ManagerDashboard`.
  - Xoá 8 import thừa chưa từng dùng trong JSX: `ProductList`, `BrandListPage`, `CustomerList`, `ShipmentPage`, `ReturnManagement`, `VoucherManagePage`, `CategoryList`, `InventoryPage`.
  - Bọc `<Routes>` trong `<Suspense fallback={<PageLoader />}>` nhẹ nhàng (`min-h-[60vh] flex items-center justify-center`).
- `velaro-frontend/src/pages/public/HomePage.jsx`:
  - Chuyển `AiChatBox` sang `const AiChatBox = lazy(() => import("../../components/ai/AiChatBox"));` và render trong `<Suspense fallback={null}><AiChatBox /></Suspense>`.
- `velaro-frontend/src/main.jsx` & `velaro-frontend/src/pages/auth/Login.jsx`:
  - Gỡ `GoogleOAuthProvider` và `clientId` khỏi `main.jsx`.
  - Trong `Login.jsx`: chuyển component chính thành `function LoginContent()` (chứa `useGoogleLogin(...)`), rồi `export default function Login()` trả về `<GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}><LoginContent /></GoogleOAuthProvider>`.

### 2. Batch Read / Batch Write chống Forced Reflow (US-02)
- `velaro-frontend/src/hooks/useHomeScrollReveal.js`:
  - Bên trong `update()`:
    - **Phase 1 (Batch Reads)**: Đọc `window.innerHeight`, `window.innerWidth`; với mỗi `stage`, đọc `stage.getBoundingClientRect()`, `viewport.offsetHeight`; tính sẵn các giá trị `isPinnedStage`; với nhánh non-pinned thu thập `item.getBoundingClientRect().top` cho `pendingItems`; và thu thập `element.getBoundingClientRect().top` cho `pendingStandalone`.
    - **Phase 2 (Batch Writes)**: Duyệt kết quả đo đã tính ở Phase 1 để gọi `classList.toggle("is-pinned-stage", isPinnedStage)` (chỉ khi `stage.classList.contains("is-pinned-stage") !== isPinnedStage`), `stage.style.setProperty("--stage-progress", ...)`, `stage.dispatchEvent(...)`, và `applyElementState(...)`.
  - Trong `applyElementState(element, progress)`: bỏ tính toán và gọi `setProperty("--reveal-blur", ...)`.

### 3. GPU-Composited Scroll Reveal CSS (US-03)
- `velaro-frontend/src/index.css`:
  - Trong `.home-scroll-enabled [data-scroll-reveal]`:
    - Bỏ `filter: blur(var(--reveal-blur, 0px));`
    - Thay `translate: 0 var(--reveal-shift, 0px); scale: var(--reveal-scale, 1);` bằng `transform: translate3d(0, var(--reveal-shift, 0px), 0) scale(var(--reveal-scale, 1));`
    - Cập nhật `transition` và `will-change` chỉ giữ `opacity` và `transform`.
  - Trong `.home-scroll-enabled [data-scroll-reveal][data-revealed="true"]`: reset `transform: none !important;`, `opacity: 1 !important;`, `will-change: auto !important;`, `transition: none !important;`.
  - Trong `@media (prefers-reduced-motion: reduce)`: reset `opacity: 1; transform: none;`.

## Verification Plan

1. Chạy `npm --prefix velaro-frontend run build` và xác nhận exit code `0`.
2. Liệt kê các JS chunks trong `velaro-frontend/dist/assets/*.js`: xác nhận entry `index-*.js` giảm mạnh so với `358,8 KiB` ban đầu, các route đã tách chunk riêng, và chuỗi `accounts.google.com/gsi/client` hoặc `@react-oauth/google` chỉ nằm trong chunk `Login-*.js` (không nằm trong entry `index-*.js`).
3. Kiểm tra lại `useHomeScrollReveal.js` (không đọc DOM sau khi ghi DOM trong `update()`) và `index.css` (không còn `filter: blur` trên `[data-scroll-reveal]`).
