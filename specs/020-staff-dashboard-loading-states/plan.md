# Implementation Plan: Staff Dashboard Loading States

**Feature**: `020-staff-dashboard-loading-states`  
**Spec**: [spec.md](./spec.md)

## Target File
- `velaro-frontend/src/pages/staff/Dashboard.jsx` (Frontend-only)

## Design Details
1. **Per-Resource Loading States**:
   - Add `loadingOrders` (`true`), `loadingTickets` (`true`), `loadingReturns` (`true`), and `isRefreshing` (`false`).
   - Update `loadOrders({ silent = false })`, `loadTickets({ silent = false })`, `loadReturns({ silent = false })` so non-silent fetches set their loading flag to `true` before `fetch` and `false` in `finally`.
   - Keep the 5-second ticket polling interval calling `loadTickets({ silent: true })` so background updates never trigger skeleton flicker.
2. **Header Loading Pill, Manual Refresh & Banner**:
   - Add a header right-side status pill (`Loader2` + `"Đang tải dữ liệu..."` / `"Đang đồng bộ dữ liệu mới..."`) and `"Làm mới"` button (`RefreshCw`) triggering concurrent reload of orders, tickets, and returns.
   - Show a subtle loading banner above the tabs while `loadingDashboard` is `true`.
3. **Tab-Specific Loading States**:
   - **Đơn hàng**:
     - Counter: when `loadingOrders` is `true`, render `<Loader2 className="animate-spin" /> Đang tải danh sách đơn hàng...` instead of `Tìm thấy 0 đơn hàng`.
     - Table `<tbody>`: when `loadingOrders` is `true`, render 5 skeleton rows with `"Đang tải danh sách đơn hàng..."`; only render `"Không tìm thấy đơn hàng nào"` when `!loadingOrders && paginatedOrders.length === 0`.
   - **Yêu cầu hỗ trợ**:
     - When `loadingTickets && tickets.length === 0`, render 4 skeleton cards + `"Đang tải yêu cầu hỗ trợ..."` instead of `"Không có yêu cầu hỗ trợ nào"`.
   - **Trả hàng**:
     - When `loadingReturns` is `true`, render 4 skeleton rows + `"Đang tải yêu cầu trả hàng..."` instead of `"Không có yêu cầu trả hàng"`.

## Verification
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`
