# Implementation Plan: Eliminate N+1 Inventory Queries on Product Save & Load

**Branch**: `033-product-save-n-plus-one-optimization` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Technical Context
- **Backend**: Spring Boot 3, Java 17, Spring Data JPA + PostgreSQL (Supabase).
- **Frontend**: React 19, Vite 8.

## Implementation Changes

1. **`InventoryRepository.java`**:
   - Thêm `@Query("SELECT i.variant.variantId, i.quantity FROM Inventory i WHERE i.variant.variantId IN :variantIds") List<Object[]> findQuantitiesByVariantIds(@Param("variantIds") Collection<Integer> variantIds);`.
2. **`ProductServiceImpl.java`**:
   - Inject `InventoryRepository`.
   - Thêm helper `fetchStockMap(Collection<Integer> variantIds)` trả `Map<Integer, Integer>`.
   - Dùng `fetchStockMap` trong `getAllProducts()`, `toProductResponse()`, `getVariantsByProductId()`.
3. **`ProductList.jsx`**:
   - `openEdit`: gọi `productService.getImages` và `productService.getVariants` song song qua `Promise.allSettled`.
   - `handleSubmit`: validate giá dương cho toàn bộ `variants` trước khi gọi API cập nhật/tạo sản phẩm; chạy song song `updateVariant`/`createVariant` và `deleteVariant` bằng `Promise.all`.

## Verification Plan
- `.\velaro-backend\velaro-backend\mvnw.cmd -f velaro-backend/velaro-backend/pom.xml test-compile`
- `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`
- Restart Spring Boot backend daemon và xác nhận cổng `8080` hoạt động bình thường.
