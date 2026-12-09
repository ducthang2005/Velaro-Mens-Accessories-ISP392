# Tasks: Staff Dashboard Loading States

- [x] [T001] [US1] Add `loadingOrders`, `loadingTickets`, `loadingReturns`, and `isRefreshing` states plus `{ silent }` support in `loadOrders`, `loadTickets`, and `loadReturns` in `velaro-frontend/src/pages/staff/Dashboard.jsx`
- [x] [T002] [US1] Add header loading status pill, manual refresh button, and initial loading banner to `velaro-frontend/src/pages/staff/Dashboard.jsx`
- [x] [T003] [US1] Replace `"Tìm thấy 0 đơn hàng"` and `"Không tìm thấy đơn hàng nào"` with loading spinner & skeleton rows while `loadingOrders` is true in `velaro-frontend/src/pages/staff/Dashboard.jsx`
- [x] [T004] [US1] Add skeleton loading states to the Support Tickets sidebar (`loadingTickets`) and Returns table (`loadingReturns`) in `velaro-frontend/src/pages/staff/Dashboard.jsx`
- [x] [T005] [VERIFY] Run `npm --prefix velaro-frontend test` and `npm --prefix velaro-frontend run build`, then mark all tasks `[x]`
