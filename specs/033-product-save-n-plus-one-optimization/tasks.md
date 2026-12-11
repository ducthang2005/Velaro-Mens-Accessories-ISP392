# Tasks: Eliminate N+1 Inventory Queries on Product Save & Load

- [x] [T001] [US1] Thêm bulk projection query `findQuantitiesByVariantIds` vào `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/repository/InventoryRepository.java`
- [x] [T002] [US1] Loại bỏ N+1 query tồn kho trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/ProductServiceImpl.java` (`getAllProducts`, `toProductResponse`, `getVariantsByProductId`) bằng `fetchStockMap`
- [x] [T003] [US2] Tối ưu song song hóa request (`Promise.allSettled` / `Promise.all`) và pre-validation giá trong `velaro-frontend/src/pages/manager/ProductList.jsx`
- [x] [T004] [VERIFY] Kiểm tra `mvnw test-compile`, `npm run lint`, `vitest`, `vite build`, khởi động lại Backend daemon trên port 8080 và đánh dấu `[x]`
