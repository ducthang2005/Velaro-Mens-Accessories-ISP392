# Implementation Plan: Manager Tabs Performance Optimization

**Branch**: `041-manager-tabs-performance-optimization` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

---

## 1. Technical Context

- **Backend**: Java 17, Spring Boot 3.x, Spring Data JPA / Hibernate, PostgreSQL (Supabase).
- **Frontend**: React 19, Vite 8, Tailwind CSS v4, React Router v7.
- **Safety Constraint**: Mọi API trả về cùng cấu trúc DTO và dữ liệu y hệt trước đây; giữ nguyên mọi luồng bảo mật RBAC, `@Cacheable` / `@CacheEvict` và không thay đổi schema database.

---

## 2. Backend Optimization Plan (Eliminate JPA N+1 Queries)

### A. Customer Summary (`GET /api/users` — 2N+1 ➔ 3 queries)
1. **`OrderRepository.java`**:
   - Thêm `@Query("SELECT o.account.accountId, COUNT(o) FROM Order o GROUP BY o.account.accountId") List<Object[]> countOrdersGroupedByAccount();`
2. **`PaymentRepository.java`**:
   - Thêm `@Query("SELECT p.order.account.accountId, SUM(p.amount) FROM Payment p WHERE p.paymentStatus = 'completed' GROUP BY p.order.account.accountId") List<Object[]> sumCompletedAmountGroupedByAccount();`
3. **`CustomerServiceImpl.java`**:
   - Đánh dấu `@Transactional(readOnly = true)` cho `getAllCustomers()`.
   - Gọi 1 lần `countOrdersGroupedByAccount()` và 1 lần `sumCompletedAmountGroupedByAccount()`, dựng `Map<Integer, Long>` và `Map<Integer, BigDecimal>` rồi map cho từng `Account` trong bộ nhớ.

### B. Return Management (`GET /api/staff/returns` & `/api/returns/my` — 50–120+ ➔ 2 queries)
4. **`ReturnRequestRepository.java`**:
   - `findAllWithDetailsOrderByCreatedAtDesc()`:
     ```java
     @Query("SELECT r FROM ReturnRequest r JOIN FETCH r.order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher JOIN FETCH r.account LEFT JOIN FETCH r.reviewedByAccount ORDER BY r.createdAt DESC")
     ```
   - `findByReturnStatusWithDetailsOrderByCreatedAtDesc(String status)` (cùng `JOIN FETCH` lọc theo `r.returnStatus = :status`).
   - `findByAccountIdWithDetailsOrderByCreatedAtDesc(Integer accountId)` (cùng `JOIN FETCH` lọc theo `r.account.accountId = :accountId`).
5. **`ReturnItemRepository.java`**:
   - `findByReturnRequestIdsWithDetails(Collection<Integer> returnIds)`:
     ```java
     @Query("SELECT ri FROM ReturnItem ri JOIN FETCH ri.returnRequest JOIN FETCH ri.orderItem oi JOIN FETCH oi.order LEFT JOIN FETCH oi.variant v LEFT JOIN FETCH v.product p LEFT JOIN FETCH p.category LEFT JOIN FETCH p.brand WHERE ri.returnRequest.returnId IN :returnIds")
     ```
6. **`ReturnService.java`**:
   - Đánh dấu `@Transactional(readOnly = true)` cho `getAllReturns(String status)` và `getMyReturns(String email)`, chuyển sang dùng các method `JOIN FETCH` mới.

### C. Manager & Customer Orders (`GET /api/orders/manager/all` & `/api/orders` — 150–250+ ➔ ~5 queries)
7. **`OrderRepository.java`**:
   - `findAllWithDetailsOrderByCreatedAtDesc()`:
     ```java
     @Query("SELECT o FROM Order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher ORDER BY o.createdAt DESC")
     ```
   - `findByAccountIdWithDetailsOrderByCreatedAtDesc(Integer accountId)`:
     ```java
     @Query("SELECT o FROM Order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher WHERE o.account.accountId = :accountId ORDER BY o.createdAt DESC")
     ```
8. **`OrderItemRepository.java`**:
   - `findByOrderOrderIdInWithDetails(List<Integer> orderIds)`:
     ```java
     @Query("SELECT oi FROM OrderItem oi JOIN FETCH oi.order LEFT JOIN FETCH oi.variant v LEFT JOIN FETCH v.product p LEFT JOIN FETCH p.category LEFT JOIN FETCH p.brand WHERE oi.order.orderId IN :orderIds")
     ```
9. **`PaymentRepository.java`**:
   - `findByOrderOrderIdInWithMethod(List<Integer> orderIds)`:
     ```java
     @Query("SELECT p FROM Payment p JOIN FETCH p.order JOIN FETCH p.paymentMethod WHERE p.order.orderId IN :orderIds")
     ```
10. **`OrderServiceImpl.java`**:
    - Cập nhật `getAllOrders()` và `getMyOrders()` sử dụng các query `JOIN FETCH` mới (giữ nguyên logic tính tiền, combo cache, image cache).

### D. Inventory (`GET /api/inventory` — 80–150+ ➔ 2 queries)
11. **`ProductVariantRepository.java`**:
    - `findAllWithProductDetails()`:
      ```java
      @Query("SELECT v FROM ProductVariant v JOIN FETCH v.product p JOIN FETCH p.category JOIN FETCH p.brand")
      ```
12. **`InventoryRepository.java`**:
    - `findAllWithVariantDetails()`:
      ```java
      @Query("SELECT i FROM Inventory i JOIN FETCH i.variant v JOIN FETCH v.product p JOIN FETCH p.category JOIN FETCH p.brand")
      ```
13. **`InventoryServiceImpl.java`**:
    - Cập nhật `getAllInventories()` dùng `findAllWithProductDetails()` và `findAllWithVariantDetails()`.

### E. Products & Hibernate Config (`GET /api/products`)
14. **`ProductRepository.java` & `ProductServiceImpl.java`**:
    - Thêm `findAllActiveWithCategoryAndBrand()` (`SELECT p FROM Product p JOIN FETCH p.category JOIN FETCH p.brand WHERE p.status IS NULL OR p.status <> 'inactive'`) trong `ProductRepository` và gọi trong `ProductServiceImpl.getAllProducts()`.
15. **`application.properties`**:
    - Sửa `spring.jpa.show-sql=${JPA_SHOW_SQL:false}`.
    - Thêm `spring.jpa.properties.hibernate.default_batch_fetch_size=50`.

---

## 3. Frontend Optimization Plan (Lazy-Visited Tab Caching & Active-Only Polling)

16. **`velaro-frontend/src/pages/manager/Dashboard.jsx`**:
    - Duy trì state `visitedTabs` (khởi tạo chứa `activeTab`, tự động bổ sung tab mới vào `visitedTabs` mỗi khi Manager điều hướng sang tab chưa từng mở).
    - Render từng trang con khi `visitedTabs.includes(tabKey)` và điều khiển ẩn/hiện bằng `className={activeTab === tabKey ? "block" : "hidden"}` -> giữ trọn 2 lợi ích: lần tải đầu không bắn request thừa cho 11 tab khác, và khi quay lại tab đã mở thì hiển thị ngay `0ms` không hiện skeleton lại.
    - Truyền `isActive={activeTab === "orders"}` xuống `<OrderList />` và `isActive={activeTab === "returns"}` xuống `<ReturnManagement />`.
17. **`velaro-frontend/src/pages/manager/OrderList.jsx`**:
    - Nhận prop `isActive = true`.
    - Chỉ chạy `setInterval(..., 15000)` khi `isActive` là `true`; khi chuyển sang tab ẩn thì dừng polling ngay. Khi `isActive` chuyển lại thành `true` sau lần tải đầu, chỉ đồng bộ ngầm (`fetchOrders(false)`) để không hiện lại skeleton che bảng dữ liệu cũ.
18. **`velaro-frontend/src/pages/manager/ReturnManagement.jsx`**:
    - Nhận prop `isActive = true`.
    - Tương tự `OrderList.jsx`: chỉ poll khi `isActive === true` với chu kỳ `15000ms`; khi quay lại tab đã tải thì cập nhật ngầm (`isInitial: false`) thay vì bật lại skeleton.

---

## 4. Verification Plan

1. **Backend**:
   - `mvn -f "velaro-backend/velaro-backend/pom.xml" compile` (`BUILD SUCCESS`).
2. **Frontend**:
   - `npm --prefix velaro-frontend run lint` (`0 errors`).
   - `npm --prefix velaro-frontend test` (toàn bộ test pass).
   - `npm --prefix velaro-frontend run build` (exit code `0`).
