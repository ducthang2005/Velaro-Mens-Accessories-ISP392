# Feature Specification: Staff Dashboard Loading States

**Feature Branch**: `020-staff-dashboard-loading-states`  
**Created**: 2026-12-09  
**Status**: Pending Review Gate  

## Overview
Improve loading-state feedback on the Staff Dashboard (`/staff/dashboard`, `/staff/orders`, `/staff/support`, `/staff/returns`) so Staff never sees misleading empty states ("Tìm thấy 0 đơn hàng", "Không tìm thấy đơn hàng nào", "Không có yêu cầu hỗ trợ nào", "Không có yêu cầu trả hàng") while data is still fetching from the backend.

## User Stories

### US1 — Explicit Loading Feedback Across Staff Dashboard Tabs
- **As a** Staff member, **I want** clear loading indicators (header status pill, loading banner, spinner text, and skeleton placeholders) whenever orders, support tickets, or return requests are loading, **so that** I know data is being fetched rather than assuming there are 0 records.
- **Acceptance Criteria**:
  1. On initial load, the Staff Dashboard header displays a loading status pill (`Đang tải dữ liệu...`), a manual `Làm mới` button, and a non-blocking loading banner until the initial concurrent fetch finishes.
  2. In the **Đơn hàng** tab while `loadingOrders` is `true`:
     - The summary counter shows `"Đang tải danh sách đơn hàng..."` with a spinner instead of `"Tìm thấy 0 đơn hàng"`.
     - The orders table body displays skeleton rows + loading message instead of `"Không tìm thấy đơn hàng nào"`.
  3. In the **Yêu cầu hỗ trợ** tab while `loadingTickets` is `true` (initial load):
     - The ticket list sidebar renders skeleton cards + `"Đang tải yêu cầu hỗ trợ..."` instead of `"Không có yêu cầu hỗ trợ nào"`.
     - Background 5s polling uses silent refresh so it never flickers skeletons over loaded tickets.
  4. In the **Trả hàng** tab while `loadingReturns` is `true` (initial load or status filter change):
     - The returns table body displays skeleton rows + `"Đang tải yêu cầu trả hàng..."` instead of `"Không có yêu cầu trả hàng"`.
  5. Empty state messages only appear once loading finishes and the resulting list is genuinely empty.

## Functional Requirements
- **FR-01**: Scoped strictly to `velaro-frontend/src/pages/staff/Dashboard.jsx` (Frontend-only; no backend modifications).
- **FR-02**: Reuse `lucide-react` icons (`Loader2`, `RefreshCw`) and existing Tailwind CSS theme tokens (`bg-secondary`, `bg-tertiary`, `border-borderColor`, `text-accentGold`) consistent with Manager Dashboard UX.

## Success Criteria
- **SC-01**: Zero misleading `"Không tìm thấy..."` or `"Tìm thấy 0 đơn hàng"` text rendered while `loadingOrders`, `loadingTickets`, or `loadingReturns` is `true`.
- **SC-02**: `npm --prefix velaro-frontend test` and `npm --prefix velaro-frontend run build` pass with exit code `0`.
