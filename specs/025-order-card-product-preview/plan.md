# Implementation Plan: Order History Product Cards & Modern Shimmer Loading UI

**Feature**: `025-order-card-product-preview`
**Spec**: [spec.md](./spec.md)

## Scope & Data Readiness
- **Frontend-only**: Không sửa Backend hay Database vì `OrderServiceImpl` đã trả sẵn `items` trong `OrderResponse` và `OrderDetailResponse` với đầy đủ `productId`, `productName`, `imageUrl`, `color`, `size`, `comboId`, `quantity`, `unitPrice`, `subtotal`.

## Architecture & Frontend Design
1. **CSS Shimmer Animation (`velaro-frontend/src/index.css`)**:
   - Bổ sung utility `.velaro-shimmer` sử dụng gradient ánh sáng lướt mượt từ trái sang phải (Light mode `#e9e1d6 → #f7f3ec → #e9e1d6`, Dark mode `#1e1e1e → #2b2b2b → #1e1e1e`), kèm `@media (prefers-reduced-motion: reduce)`.
2. **Shared Loading Components (`velaro-frontend/src/components/common/VelaroLoader.jsx`)**:
   - `VelaroLoader` (`label`, `minHeight`, `compact`): vòng xoay kép vàng đồng (`#c2a45a`) ôm monogram `V` (`font-luxury`) + nhãn trạng thái + thanh tiến trình mảnh shimmer; căn giữa hoàn toàn bằng flexbox (`min-h-[65vh]`).
   - `OrderListSkeleton`: khung tiêu đề + thanh tab lọc + ô tìm kiếm + 3 Order Card skeleton.
   - `OrderDetailSkeleton`: khung mã đơn + stepper 5 mốc tròn nối ngang + 2 card thông tin + bảng sản phẩm skeleton.
   - `ProductGridSkeleton` (`count = 4`): lưới 4 card tỷ lệ ảnh 4:5 + 2 dòng chữ shimmer.
   - `TablePageSkeleton` (`rows = 6`): tiêu đề + bộ lọc + bảng dữ liệu shimmer cho các trang quản trị Manager/Admin.
3. **Product Preview Components**:
   - `velaro-frontend/src/components/order/OrderItemThumbnail.jsx`: ảnh thumbnail `loading="lazy"` + fallback icon `Package`.
   - `velaro-frontend/src/pages/customer/OrderPage.jsx`: Order Card thống nhất responsive (Header mã đơn/ngày/PTTT/badge/timer; Body tối đa 2 món kèm thumbnail + tên + tag `Combo` + phân loại + số lượng + giá + `"+ N sản phẩm khác"`; Footer tổng số món + thành tiền + cụm nút hành động) + dùng `OrderListSkeleton`.
   - `velaro-frontend/src/pages/customer/OrderDetail.jsx`: `OrderItemThumbnail` cạnh tên sản phẩm trong bảng *"Sản phẩm đã đặt"* + dùng `OrderDetailSkeleton`.
4. **Áp dụng đồng bộ toàn bộ màn hình Loading đã rà soát**:
   - **Customer & Public**: `AppRoutes.jsx` (`PageLoader`), `Profile.jsx`, `BankTransferPage.jsx`, `CartPage.jsx`, `ProductDetail.jsx`, `ComboDetail.jsx`, `ProductGrid.jsx`, `ComboSection.jsx`, `NotificationPreferencesPanel.jsx`.
   - **Manager & Admin**: `BrandListPage.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`, `ProductList.jsx`, `CustomerList.jsx`, `OrderList.jsx`, `ReturnManagement.jsx`, `InternalAccounts.jsx`, `SecurityLogs.jsx`.

## Verification
- `npm --prefix velaro-frontend run lint`
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`
