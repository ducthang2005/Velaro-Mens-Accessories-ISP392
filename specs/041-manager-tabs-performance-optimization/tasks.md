# Tasks: Manager Tabs Performance Optimization

**Input**: Design documents from `specs/041-manager-tabs-performance-optimization/`  
**Prerequisites**: `spec.md`, `plan.md`  
**Scope**: Full-stack (`velaro-backend` + `velaro-frontend`)

---

## Phase 1: Backend JPA N+1 Elimination (US1)

- [x] [T001] [P] [US1] Thêm query `GROUP BY` vào `OrderRepository.java` & `PaymentRepository.java` và thay thế vòng lặp N+1 trong `CustomerServiceImpl.java` (`GET /api/users`: `2N+1` ➔ `3` queries).
- [x] [T002] [P] [US1] Thêm `JOIN FETCH` vào `ReturnRequestRepository.java` & `ReturnItemRepository.java` và cập nhật `ReturnService.java` với `@Transactional(readOnly = true)` (`GET /api/staff/returns` & `/api/returns/my`: `50–120+` ➔ `2` queries).
- [x] [T003] [P] [US1] Thêm `JOIN FETCH` vào `OrderRepository.java`, `OrderItemRepository.java`, `PaymentRepository.java` và cập nhật `OrderServiceImpl.java` (`GET /api/orders/manager/all` & `/api/orders`: `150–250+` ➔ `~5` queries).
- [x] [T004] [P] [US1] Thêm `JOIN FETCH` vào `ProductVariantRepository.java` & `InventoryRepository.java` và cập nhật `InventoryServiceImpl.java` (`GET /api/inventory`: `80–150+` ➔ `2` queries).
- [x] [T005] [US1] Thêm `findAllActiveWithCategoryAndBrand()` vào `ProductRepository.java`, áp dụng trong `ProductServiceImpl.java`, và cấu hình `hibernate.default_batch_fetch_size=50` + `spring.jpa.show-sql=${JPA_SHOW_SQL:false}` trong `application.properties`.

---

## Phase 2: Frontend Lazy-Visited Tab Cache & Active-Only Polling (US2)

- [x] [T006] [US2] Cập nhật `velaro-frontend/src/pages/manager/Dashboard.jsx` dùng `visitedTabs` (lazy-mount từng sub-page ở lần mở đầu tiên và giữ cache DOM ẩn khi chuyển sang tab khác) kèm truyền `isActive` xuống `OrderList` và `ReturnManagement`.
- [x] [T007] [US2] Cập nhật `velaro-frontend/src/pages/manager/OrderList.jsx` và `velaro-frontend/src/pages/manager/ReturnManagement.jsx` nhận prop `isActive`, dừng polling khi ẩn tab, dùng chu kỳ `15000ms` khi active và chỉ refresh ngầm khi quay lại tab đã tải.

---

## Phase 3: Build & Verification Gates

- [x] [T008] [VERIFY] Kiểm tra compile Backend: chạy `mvn -f "velaro-backend/velaro-backend/pom.xml" compile` và xác nhận `BUILD SUCCESS`.
- [x] [T009] [VERIFY] Kiểm tra Frontend: chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build` và đánh dấu `[x]` toàn bộ task.
