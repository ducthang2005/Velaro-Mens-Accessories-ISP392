# Feature Specification: Unified Table Skeleton Loading Across Manager Pages & Inventory Query Optimization

**Feature Branch**: `035-manager-inventory-loading-skeleton`  
**Created**: 2026-12-12  
**Status**: Draft  
**Scope**: Frontend (`InventoryPage.jsx`, `ShipmentPage.jsx`, `VoucherManagePage.jsx`) & Backend (`InventoryServiceImpl.java`)

## Problem Statement

1. **Giao diện loading chưa đồng nhất ở Quản lý Kho**: Trong khi các trang quản lý khác (Sản phẩm, Danh mục, Combo, Đơn hàng, Trả hàng, Khách hàng, Thương hiệu) đều dùng `<TablePageSkeleton />` có hiệu ứng `velaro-shimmer`, trang **Quản lý Kho** (`InventoryPage.jsx`) vẫn hiển thị chữ `"Đang tải..."` trống trơn giữa bảng và `"Tổng số: 0 sản phẩm"`.
2. **Hai trang quản lý bảng khác còn sót**: **Vận chuyển** (`ShipmentPage.jsx`) cũng hiển thị `"Đang tải..."` trong bảng và **Voucher** (`VoucherManagePage.jsx`) hiển thị spinner xám đơn điệu thay vì `<TablePageSkeleton />`.
3. **Điểm nghẽn N+1 Query khi tải Quản lý Kho**: Trong Backend `InventoryServiceImpl.getAllInventories()`, hệ thống đang duyệt từng biến thể và gọi `getOrCreateInventory(variant.getVariantId())` (mỗi lần bắn 1 câu SQL `SELECT` riêng), khiến trang Quản lý Kho bị treo lâu ở trạng thái loading.

## User Stories

### US1 — Giao diện Loading đồng nhất bằng TablePageSkeleton (Priority: P1)
Là Manager, khi mở lần đầu các trang **Quản lý Kho**, **Quản lý Vận chuyển**, hoặc **Quản lý Voucher**, tôi muốn thấy giao diện `<TablePageSkeleton />` chuẩn Velaro giống các mục quản lý khác, không hiện `"Tổng số: 0..."` hay `"Đang tải..."` trống trơn.

### US2 — Tăng tốc tải dữ liệu Quản lý Kho bằng Bulk Fetch (Priority: P1)
Là Manager, khi mở hoặc làm mới **Quản lý Kho**, danh sách tồn kho phải tải nhanh chóng trong 1–2 truy vấn SQL thay vì N+1 query theo từng biến thể.

## Functional Requirements

- **FR-001**: Cập nhật `InventoryPage.jsx` sử dụng `<TablePageSkeleton title="Quản lý Kho" />` khi tải dữ liệu lần đầu (`isLoading && inventories.length === 0`), giữ nguyên biểu tượng quay ở nút `Làm mới` khi refresh lại trên dữ liệu đang có.
- **FR-002**: Cập nhật `ShipmentPage.jsx` và `VoucherManagePage.jsx` sử dụng `<TablePageSkeleton title="..." />` đồng bộ khi tải lần đầu (`loading && items.length === 0`).
- **FR-003**: Tối ưu `InventoryServiceImpl.getAllInventories()` để lấy danh sách tồn kho bằng `inventoryRepository.findAll()` kết hợp `Map<Integer, Inventory>` theo `variantId`, chỉ `saveAll(...)` cho những biến thể chưa có bản ghi tồn kho.

## Success Criteria

- **SC-001**: Toàn bộ các trang quản lý dạng bảng trong Manager Dashboard (bao gồm Kho, Vận chuyển, Voucher) dùng chung `<TablePageSkeleton />` khi khởi tạo dữ liệu.
- **SC-002**: `InventoryServiceImpl.getAllInventories()` không còn thực hiện N+1 query theo số biến thể.
- **SC-003**: `mvnw test-compile`, `npm --prefix velaro-frontend run lint`, `vitest`, và `vite build` pass 100%.
