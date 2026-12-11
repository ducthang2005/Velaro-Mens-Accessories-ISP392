# Feature Specification: Eliminate N+1 Inventory Queries on Product Save & Load

**Feature Branch**: `033-product-save-n-plus-one-optimization`  
**Created**: 2026-12-11  
**Status**: Draft  
**Scope**: Backend (`InventoryRepository`, `ProductServiceImpl`) & Frontend (`ProductList.jsx`)

## Problem Statement

Khi Manager nhấn **Cập nhật sản phẩm** (dù chỉ sửa giá 1 biến thể), hệ thống mất khoảng ~10 giây mới phản hồi hoàn tất. Nguyên nhân chính:
1. `updateProduct` và `updateVariant` thực hiện `@CacheEvict(value = {"products", "productDetail"}, allEntries = true)`.
2. Ngay sau đó, `ProductList.jsx` gọi `productService.getAll()` (`GET /products`) khiến `ProductServiceImpl.getAllProducts()` phải nạp lại dữ liệu từ Supabase PostgreSQL.
3. Trong `buildProductResponse()`, với mỗi biến thể của mọi sản phẩm, Backend gọi lẻ `inventoryService.getInventoryByVariantId(v.getVariantId()).getQuantity()`, tạo ra hàng chục đến hàng trăm truy vấn `SELECT` tuần tự qua mạng (N+1 query). Tương tự, `getVariantsByProductId()` và `toProductResponse()` cũng lặp gọi `getInventoryByVariantId()` từng phần tử.
4. Ở Frontend (`ProductList.jsx`), vòng lặp `for ... await` cập nhật/xóa biến thể và `openEdit()` tải ảnh + biến thể đang chạy tuần tự từng request một.

## User Stories

### US1 — Cập nhật sản phẩm & Tải danh sách sản phẩm nhanh (< 1 giây) (Priority: P1)
Là Manager & Buyer, khi lưu thay đổi sản phẩm hoặc tải danh sách sản phẩm lúc cache trống, hệ thống phải lấy tồn kho theo lô (1 câu SQL cho toàn bộ danh sách biến thể) thay vì N+1 query từng biến thể.

### US2 — Tối ưu thao tác mở form sửa & lưu biến thể song song (Priority: P1)
Là Manager, khi mở modal chỉnh sửa sản phẩm hoặc bấm lưu nhiều biến thể, Frontend tải song song ảnh/biến thể và xử lý cập nhật/xóa biến thể song song bằng `Promise.all`, đồng thời validate giá dương trước khi gửi request ghi dữ liệu.

## Functional Requirements

- **FR-001**: Thêm projection query `findQuantitiesByVariantIds(Collection<Integer> variantIds)` trong `InventoryRepository` chỉ lấy `(variantId, quantity)` trong 1 truy vấn SQL duy nhất.
- **FR-002**: Trong `ProductServiceImpl`, gom `variantIds` và fetch tồn kho 1 lần qua `fetchStockMap(...)` cho `getAllProducts()`, `toProductResponse()`, và `getVariantsByProductId()`. Giữ nguyên 100% cấu trúc DTO trả về (`ProductResponse`, `ProductVariantResponse`).
- **FR-003**: Trong `ProductList.jsx`, validate giá tất cả biến thể trước khi ghi DB, dùng `Promise.allSettled` trong `openEdit` và `Promise.all` cho các lệnh update/create/delete biến thể trong `handleSubmit`.

## Success Criteria

- **SC-001**: `getAllProducts()` giảm số query Inventory từ $N$ query (theo số biến thể) xuống tối đa **1 query** duy nhất.
- **SC-002**: `mvnw test-compile`, `npm run lint`, `npm test`, và `npm run build` đều pass không lỗi; Backend khởi động lại thành công trên cổng `8080`.
