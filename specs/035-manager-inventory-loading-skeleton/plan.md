# Implementation Plan: Unified Table Skeleton Loading Across Manager Pages & Inventory Query Optimization

**Branch**: `035-manager-inventory-loading-skeleton` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

## Technical Context
- **Frontend**: `InventoryPage.jsx`, `ShipmentPage.jsx`, `VoucherManagePage.jsx` (`VelaroLoader.jsx` -> `TablePageSkeleton`).
- **Backend**: `InventoryServiceImpl.java` (Spring Boot 3, JPA).

## Architecture & Changes

1. **`velaro-frontend/src/pages/manager/InventoryPage.jsx`**:
   - Import `TablePageSkeleton` từ `../../components/common/VelaroLoader`.
   - Khi `isLoading && inventories.length === 0`: return `<TablePageSkeleton title="Quản lý Kho" />`.
2. **`velaro-frontend/src/pages/manager/ShipmentPage.jsx` & `VoucherManagePage.jsx`**:
   - Import `TablePageSkeleton` từ `../../components/common/VelaroLoader`.
   - `ShipmentPage`: khi `loading && orders.length === 0`: return `<TablePageSkeleton title="Quản lý Vận chuyển" />`.
   - `VoucherManagePage`: khi `loading && vouchers.length === 0`: return `<TablePageSkeleton title="Quản lý Voucher" />` (thay spinner cũ).
3. **`velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/InventoryServiceImpl.java`**:
   - Trong `getAllInventories()`:
     - Lấy `List<ProductVariant> variants = productVariantRepository.findAll();`.
     - Lấy `Map<Integer, Inventory> existingByVariantId = inventoryRepository.findAll().stream()...` (lọc `inv.getVariant() != null`, giữ nguyên `inventoryId` tăng dần / map 1-1 theo `variantId`).
     - Gom các biến thể thiếu `Inventory` (nếu có), khởi tạo `quantity = 0` và `lastUpdated = LocalDateTime.now()`, gọi `inventoryRepository.saveAll(missing)` 1 lần duy nhất.
     - Trả về `List<InventoryResponse>` đầy đủ đúng như contract cũ.

## Verification Plan
- `.\velaro-backend\velaro-backend\mvnw.cmd -f velaro-backend/velaro-backend/pom.xml test-compile`
- `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`
- Khởi động lại Backend daemon trên cổng `8080`.
