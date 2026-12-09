# Feature Specification: Support Navigation & Chat UX Polish

**Feature Branch**: `021-support-nav-and-chat-ux-polish`  
**Created**: 2026-12-09  
**Status**: Pending Review Gate  

## Overview
Polish Support & Dashboard UX based on user feedback:
1. Keep chat input placeholders concise (`"Nhập nội dung phản hồi cho khách..."` for Staff, `"Nhập tin nhắn của bạn..."` for Customer) without verbose keyboard hint suffixes, while keeping Enter-to-send (`Shift + Enter` for newline) active.
2. Localize the Staff Dashboard main heading to Vietnamese (`"Bảng điều khiển Nhân viên"`), consistent with `"Bảng điều khiển Quản lý"`.
3. Provide direct 1-click navigation to Customer Support Tickets (`/customer/support`) from the Navbar so customers do not have to hunt through past notifications to access their support conversations.

## User Stories

### US1 — Concise Chat Placeholders & Vietnamese Staff Dashboard Heading
- **As a** Staff member or Customer, **I want** clean, concise chat input placeholders and consistent Vietnamese headings across dashboards, **so that** the interface feels polished and uncluttered.
- **Acceptance Criteria**:
  1. `staff/Dashboard.jsx` renders heading `"Bảng điều khiển Nhân viên"` instead of `"Staff Dashboard"`.
  2. `staff/Dashboard.jsx` support reply `<textarea>` placeholder is `"Nhập nội dung phản hồi cho khách..."` while keeping Enter-to-send + `Shift + Enter` newline.
  3. `MySupportTickets.jsx` customer reply `<textarea>` placeholder is `"Nhập tin nhắn của bạn..."` while keeping Enter-to-send + `Shift + Enter` newline.

### US2 — Direct 1-Click Support Access for Customers
- **As a** logged-in Customer, **I want** direct access to my support ticket conversations from the navigation bar and account menu, **so that** I can view or create support tickets anytime without searching through notifications.
- **Acceptance Criteria**:
  1. `CUSTOMER_SUPPORT: "/customer/support"` is declared in `velaro-frontend/src/constants/routes.js`.
  2. Logged-in `CUSTOMER` users see a `"Hỗ trợ"` link in the desktop Navbar next to `"Combo ưu đãi"`, `"Yêu cầu hỗ trợ"` in the desktop account dropdown, and `"Yêu cầu hỗ trợ"` in the mobile navigation drawer.
  3. Clicking any of these entries navigates directly to `/customer/support`.

## Functional Requirements
- **FR-01**: Frontend-only scoped changes (`routes.js`, `Navbar.jsx`, `staff/Dashboard.jsx`, `MySupportTickets.jsx`); no backend changes required.
- **FR-02**: Preserve existing responsive Navbar layout and role gating (`ROLES.CUSTOMER` for customer support links).

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend test` and `npm --prefix velaro-frontend run build` pass with exit code `0`.
