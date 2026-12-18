# Feature Specification: Manager Tabs Performance Optimization (Backend JPA N+1 Elimination & Frontend Tab Caching)

**Feature Branch**: `041-manager-tabs-performance-optimization`  
**Created**: 2026-12-16  
**Status**: Draft (Pending Review Gate)  
**Scope**: Full-stack (`velaro-backend` + `velaro-frontend`) — Tối ưu truy vấn Database/JPA (giữ nguyên hoàn toàn API contract/DTO) và cơ chế cache giữ state tab phía Frontend.

---

## 1. Root Cause Analysis (Nguyên nhân chậm cực độ ở các tab Quản lý)

Qua rà soát toàn bộ mã nguồn Backend & Database hiện tại, **nguyên nhân chính (80–90%) thực sự đến từ tầng truy vấn Database (JPA N+1 Query Explosion)** trên nền tảng PostgreSQL từ xa (Supabase), nơi mỗi network roundtrip mất ~50–100ms:

1. **`GET /api/users` (`CustomerServiceImpl.getAllCustomers`) — N+1 nặng nhất (`2N + 1` queries)**:
   - Với mỗi khách hàng trong vòng lặp, Backend gọi riêng lẻ `orderRepository.countByAccountAccountId(id)` và `paymentRepository.sumAmountByAccount(id)`. Với 32 khách hàng, một lần mở tab *Khách hàng* hoặc tải Tổng quan sẽ bắn **~65 câu SQL tuần tự** qua mạng.
2. **`GET /api/staff/returns` (`ReturnService.getAllReturns`) — `50–120+` queries/request**:
   - `ReturnRequest` và `ReturnItem` sử dụng `@ManyToOne` mặc định (`FetchType.EAGER`) tới `Order`, `Account`, `reviewedByAccount`, `OrderItem` → `ProductVariant` → `Product` → `Category` / `Brand`, nhưng các hàm repository không dùng `JOIN FETCH`. Hibernate tự động bắn hàng chục tới hàng trăm câu `SELECT` phụ theo từng dòng.
3. **`GET /api/orders/manager/all` (`OrderServiceImpl.getAllOrders`) — `150–250+` queries/request**:
   - Dù đã batch fetch `OrderItem` và `Payment`, nhưng `Order` (tới `Account`, `Voucher`), `OrderItem` (tới `ProductVariant` → `Product` → `Category`, `Brand`), và `Payment` (tới `PaymentMethod`) đều được load bằng `findAll` / `findByOrderOrderIdIn` không có `JOIN FETCH`, gây nổ hàng trăm câu `SELECT` phụ cho mỗi đơn hàng / biến thể / phương thức thanh toán.
4. **`GET /api/inventory` (`InventoryServiceImpl.getAllInventories`) — `80–150+` queries/request**:
   - `productVariantRepository.findAll()` và `inventoryRepository.findAll()` tải không kèm `JOIN FETCH`, khiến Hibernate chạy thêm truy vấn lẻ cho `Product`, `Category`, `Brand`, `Inventory` theo từng biến thể.
5. **`GET /api/products` (`ProductServiceImpl.getAllProducts`)**:
   - `productRepository.findAll()` không `JOIN FETCH` `Category` và `Brand`, phát sinh thêm query cho từng category/brand riêng biệt.
6. **Cấu hình Hibernate thiếu tối ưu trong `application.properties`**:
   - Thiếu `spring.jpa.properties.hibernate.default_batch_fetch_size` và bật `spring.jpa.show-sql=true` làm log đồng bộ hàng trăm câu SQL mỗi request, tăng độ trễ I/O.
7. **Frontend tái mount tab & polling dày đặc**:
   - Việc unmount sub-page mỗi khi chuyển tab buộc Manager phải chờ skeleton load lại từ đầu mỗi lần quay lại tab đã mở.
   - `OrderList` và `ReturnManagement` đang gọi API ngầm mỗi `5000ms` liên tục.

---

## 2. User Stories & Priorities

### US1 — Eliminate Backend JPA N+1 Queries on Manager List Endpoints (Priority: P1)
Là **Manager**, tôi muốn mọi API danh sách phục vụ trang Quản lý (`Khách hàng`, `Trả hàng`, `Đơn hàng`, `Kho hàng`, `Sản phẩm`) chỉ thực thi số lượng truy vấn SQL tối thiểu $O(1)$ thay vì hàng trăm câu tuần tự để thời gian phản hồi giảm từ vài giây/chục giây xuống còn dưới 1 giây.

**Acceptance Criteria**:
- `GET /api/users` sử dụng truy vấn gộp `GROUP BY` cho tổng số đơn và tổng chi tiêu (`~65+` queries ➔ **3 queries**).
- `GET /api/staff/returns` (và `/api/returns/my`) sử dụng `JOIN FETCH` trên `ReturnRequest` và `ReturnItem` (`50–120+` queries ➔ **2 queries**).
- `GET /api/orders/manager/all` (và `/api/orders`) sử dụng `JOIN FETCH` trên `Order`, `OrderItem`, `Payment` (`150–250+` queries ➔ **~5 queries**).
- `GET /api/inventory` sử dụng `JOIN FETCH` trên `ProductVariant` và `Inventory` (`80–150+` queries ➔ **2 queries**).
- `GET /api/products` sử dụng `JOIN FETCH` `Category` & `Brand` (`~20+` queries ➔ **~5 queries**).
- Cấu hình `hibernate.default_batch_fetch_size=50` và chuyển `spring.jpa.show-sql=${JPA_SHOW_SQL:false}` (mặc định `false`).
- Giữ nguyên 100% schema JSON trả về của mọi DTO để không ảnh hưởng bất kỳ màn hình Customer/Staff/Manager nào.

---

### US2 — Instant Tab Re-Entry & Active-Only Polling on Manager Frontend (Priority: P1)
Là **Manager**, tôi muốn khi chuyển qua lại giữa các tab đã mở trước đó trong thanh điều hướng, nội dung hiển thị ngay lập tức mà không hiện skeleton chờ đợi lại từ đầu, đồng thời các tab ẩn không tự động poll ngầm gây nghẽn máy chủ.

**Acceptance Criteria**:
- `Dashboard.jsx` theo dõi tập `visitedTabs`: chỉ mount từng trang con lần đầu tiên khi Manager truy cập (giữ lần tải đầu ở `/manager/dashboard` thật nhẹ), sau đó giữ nguyên DOM các tab đã mở (`hidden`) để khi quay lại hiển thị tức thì (`0ms`).
- Truyền prop `isActive` xuống `OrderList` và `ReturnManagement` để chỉ chạy interval polling khi tab đang active, đồng bộ ngầm nhẹ nhàng khi quay lại tab (không bật lại skeleton toàn trang khi đã có dữ liệu) và điều chỉnh chu kỳ polling từ `5s` lên `15s`.

---

## 3. Functional Requirements

- **FR-001**: Bổ sung truy vấn `GROUP BY` (`countOrdersGroupedByAccount`, `sumCompletedAmountGroupedByAccount`) vào `OrderRepository` & `PaymentRepository` và thay thế vòng lặp N+1 trong `CustomerServiceImpl.getAllCustomers()`.
- **FR-002**: Bổ sung truy vấn `JOIN FETCH` vào `ReturnRequestRepository` & `ReturnItemRepository` và áp dụng `@Transactional(readOnly = true)` trong `ReturnService`.
- **FR-003**: Bổ sung truy vấn `JOIN FETCH` vào `OrderRepository`, `OrderItemRepository`, `PaymentRepository` và áp dụng trong `OrderServiceImpl.getAllOrders()` & `getMyOrders()`.
- **FR-004**: Bổ sung truy vấn `JOIN FETCH` vào `ProductVariantRepository` & `InventoryRepository` và áp dụng trong `InventoryServiceImpl.getAllInventories()`.
- **FR-005**: Bổ sung `findAllActiveWithCategoryAndBrand()` vào `ProductRepository` để tối ưu `ProductServiceImpl.getAllProducts()`, đồng thời cấu hình `hibernate.default_batch_fetch_size=50` và `spring.jpa.show-sql=${JPA_SHOW_SQL:false}` trong `application.properties`.
- **FR-006**: Cập nhật `Dashboard.jsx` dùng `visitedTabs` (lazy-mount lần đầu + giữ cache DOM khi chuyển tab).
- **FR-007**: Cập nhật `OrderList.jsx` và `ReturnManagement.jsx` nhận prop `isActive`, tạm dừng polling khi ẩn tab, dùng chu kỳ `15000ms` khi đang active và làm mới ngầm khi quay lại tab.

---

## 4. Measurable Success Criteria

- **SC-001**: Mỗi endpoint danh sách Manager (`users`, `staff/returns`, `orders/manager/all`, `inventory`, `products`) thực thi cố định `2–5` câu SQL bất kể số lượng bản ghi tăng lên.
- **SC-002**: Không có thay đổi phá vỡ cấu trúc DTO hoặc hành vi của các vai trò `CUSTOMER`, `STAFF`, `MANAGER`, `ADMIN`.
- **SC-003**: Quay lại các tab Quản lý đã mở hiển thị tức thì (`0ms`), không hiện skeleton load lại; tab đang ẩn không phát sinh request polling.
- **SC-004**: `mvn -f "velaro-backend/velaro-backend/pom.xml" compile` đạt `BUILD SUCCESS`.
- **SC-005**: `npm --prefix velaro-frontend run lint` (`0 errors`), `npm --prefix velaro-frontend test` và `npm --prefix velaro-frontend run build` thành công với exit code `0`.
