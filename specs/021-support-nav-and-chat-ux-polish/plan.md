# Implementation Plan: Support Navigation & Chat UX Polish

**Feature**: `021-support-nav-and-chat-ux-polish`  
**Spec**: [spec.md](./spec.md)

## Target Files (Frontend-Only)
1. **`velaro-frontend/src/constants/routes.js`**:
   - Add `CUSTOMER_SUPPORT: "/customer/support"`.
2. **`velaro-frontend/src/components/layout/Navbar.jsx`**:
   - Import `MessageSquare` (or `Headphones`) from `lucide-react`.
   - For logged-in `CUSTOMER` (`user && role === ROLES.CUSTOMER`):
     - Desktop `<nav>`: add `<NavLink to={ROUTES.CUSTOMER_SUPPORT}>Hỗ trợ</NavLink>` right after `Combo ưu đãi`.
     - Desktop account dropdown: add `<Link to={ROUTES.CUSTOMER_SUPPORT}>Yêu cầu hỗ trợ</Link>` under `Đơn hàng đã mua`.
     - Mobile drawer: add `<Link to={ROUTES.CUSTOMER_SUPPORT}>Yêu cầu hỗ trợ</Link>` under `Đơn hàng đã mua`.
3. **`velaro-frontend/src/pages/staff/Dashboard.jsx`**:
   - Change `<h1>Staff Dashboard</h1>` to `<h1>Bảng điều khiển Nhân viên</h1>`.
   - Shorten reply `<textarea>` placeholder back to `"Nhập nội dung phản hồi cho khách..."` (keep `onKeyDown` Enter-to-send).
4. **`velaro-frontend/src/pages/customer/MySupportTickets.jsx`**:
   - Shorten reply `<textarea>` placeholder back to `"Nhập tin nhắn của bạn..."` (keep `onKeyDown` Enter-to-send).

## Verification
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`
