# Tasks: Order History Product Cards & Modern Shimmer Loading UI

## Phase 1: Foundation (Shimmer CSS & Shared UI Components)
- [x] [T001] [US3] Thêm hiệu ứng `.velaro-shimmer` (Light/Dark + `prefers-reduced-motion`) vào `velaro-frontend/src/index.css`
- [x] [T002] [US3] Tạo `velaro-frontend/src/components/common/VelaroLoader.jsx` gồm `VelaroLoader` (brand spinner căn giữa), `OrderListSkeleton`, `OrderDetailSkeleton`, `ProductGridSkeleton` và `TablePageSkeleton`
- [x] [T003] [US1/US2] Tạo `velaro-frontend/src/components/order/OrderItemThumbnail.jsx` hiển thị ảnh sản phẩm kèm fallback icon khi thiếu/lỗi ảnh

## Phase 2: Order History Cards & Order Detail
- [x] [T004] [US1/US3] Thiết kế lại `velaro-frontend/src/pages/customer/OrderPage.jsx` sang dạng Order Card (ảnh, tên, phân loại, số lượng, giá, cụm nút thao tác) và dùng `OrderListSkeleton`
- [x] [T005] [US2/US3] Bổ sung `OrderItemThumbnail` và `OrderDetailSkeleton` vào `velaro-frontend/src/pages/customer/OrderDetail.jsx`

## Phase 3: Modernize Loading States across Customer, Public, Manager & Admin Pages
- [x] [T006] [US3] Thay loading trơ trụi ở Customer/Public: `AppRoutes.jsx` (`PageLoader`), `Profile.jsx`, `BankTransferPage.jsx`, `CartPage.jsx`, `ProductDetail.jsx`, `ComboDetail.jsx`, `ProductGrid.jsx`, `ComboSection.jsx`, `NotificationPreferencesPanel.jsx`
- [x] [T007] [US3] Thay loading dính góc trái ở Manager/Admin: `BrandListPage.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`, `ProductList.jsx`, `CustomerList.jsx`, `OrderList.jsx`, `ReturnManagement.jsx`, `InternalAccounts.jsx`, `SecurityLogs.jsx`

## Phase 4: Verification
- [x] [T008] [VERIFY] Chạy `npm --prefix velaro-frontend run lint`, `vitest`, `vite build` và đánh dấu `[x]`
