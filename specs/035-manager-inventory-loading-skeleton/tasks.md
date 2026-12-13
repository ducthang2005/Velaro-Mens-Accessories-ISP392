# Tasks: Unified Table Skeleton Loading Across Manager Pages & Inventory Query Optimization

- [x] [T001] [US1] Đồng nhất giao diện loading `<TablePageSkeleton title="Quản lý Kho" />` trong `velaro-frontend/src/pages/manager/InventoryPage.jsx`
- [x] [T002] [US1] Đồng bộ `<TablePageSkeleton />` cho 2 trang quản lý bảng còn lại: `velaro-frontend/src/pages/manager/ShipmentPage.jsx` và `velaro-frontend/src/pages/manager/VoucherManagePage.jsx`
- [x] [T003] [US2] Tối ưu N+1 query trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/InventoryServiceImpl.java` (`getAllInventories` bulk fetch + `saveAll` cho variant thiếu tồn kho)
- [x] [T004] [VERIFY] Chạy `mvnw test-compile`, `npm --prefix velaro-frontend run lint`, `vitest`, `vite build`, khởi động lại Backend daemon trên port 8080 và đánh dấu `[x]`
