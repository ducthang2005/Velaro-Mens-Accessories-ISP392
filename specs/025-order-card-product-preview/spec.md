# Feature Specification: Order History Card Preview & Modern Shimmer Loading States

**Feature Branch**: `025-order-card-product-preview`
**Created**: 2026-12-11
**Updated**: 2026-12-11
**Status**: Pending Review Gate

## Overview
Feature mở rộng gồm 2 mảng nâng cấp UI/UX đồng bộ ở Frontend:
1. **Order History Card Preview (`OrderPage.jsx`, `OrderDetail.jsx`)**: Trang Lịch sử Đơn hàng hiện hiển thị dạng bảng phẳng chỉ có Mã đơn, Ngày đặt, Tổng tiền, Trạng thái, Hành động — thiếu hình ảnh và tên sản phẩm trong đơn nên nhìn đơn điệu và khó nhận diện đơn nào chứa món gì. Backend (`OrderResponse.items`) đã trả sẵn `productName`, `imageUrl`, `color`, `size`, `comboId`, `quantity`, `unitPrice`, `subtotal` nên chỉ cần nâng cấp ở Frontend.
2. **Modern Shimmer Skeleton & Branded Loading States (Toàn ứng dụng)**: Qua rà soát UI toàn dự án, nhiều trang đang hiển thị dòng chữ tải tĩnh nằm trơ trọi sát dưới Header/Navbar (`"Đang tải lịch sử đơn hàng..."`, `"Đang tải chi tiết đơn hàng..."`, `"Đang tải hồ sơ..."`, `"Đang tải..."`, `"Loading..."`) tạo cảm giác trống trải và giật bố cục (layout shift) khi dữ liệu về. Cần thay thế bằng hệ thống **Shimmer Skeleton khớp layout thật** và **Branded Dual-Ring Spinner** hiện đại, đồng bộ Light/Dark mode và tôn trọng `prefers-reduced-motion`.

## User Stories

### US1 — Rich Order Overview Cards in `OrderPage.jsx`
- **Là** Customer, **tôi muốn** nhìn thấy ngay ảnh thumbnail, tên sản phẩm, phân loại, số lượng và giá của từng món ngay ngoài danh sách Lịch sử Đơn hàng, **để** dễ nhận biết đơn hàng mà không cần bấm vào từng trang chi tiết.
- **Acceptance Criteria**:
  1. Thay bảng phẳng bằng danh sách **Order Card** responsive thống nhất cho cả desktop và mobile:
     - **Header card**: Mã đơn hàng `#VLR-...` (link sang chi tiết), ngày đặt, phương thức thanh toán, badge trạng thái và bộ đếm ngược thanh toán (nếu có).
     - **Body card**: Hiển thị danh sách sản phẩm trong đơn (tối đa 2 món đầu; nếu có hơn 2 món hiển thị dòng `"+ N sản phẩm khác"`). Mỗi dòng gồm ảnh thumbnail (`w-16 h-16 sm:w-[72px] sm:h-[72px]` có fallback icon khi thiếu hoặc lỗi ảnh), tên sản phẩm (kèm badge `Combo` nếu có `comboId`), phân loại (`color` / `size`), số lượng (`x1`), và giá sản phẩm.
     - **Footer card**: Tổng số lượng món, **Thành tiền (`totalAmount`)** nổi bật màu vàng đồng, và cụm nút hành động (`Xem chi tiết`, `Viết đánh giá`, `Hủy đơn hàng`, `Yêu cầu trả hàng`).

### US2 — Consistent Product Thumbnails in `OrderDetail.jsx`
- **Là** Customer, **tôi muốn** thấy ảnh thumbnail sản phẩm ngay trong bảng *"Sản phẩm đã đặt"* ở trang Chi tiết Đơn hàng, **để** giao diện đồng bộ với trang Lịch sử Đơn hàng.
- **Acceptance Criteria**:
  1. Bổ sung ảnh thumbnail (`w-12 h-12 rounded-lg object-cover` có fallback) bên cạnh tên sản phẩm trong bảng *"Sản phẩm đã đặt"* của `OrderDetail.jsx`.

### US3 — Modern Shimmer Skeleton & Centered Luxury Loading Across UI
- **Là** người dùng (Customer / Guest / Staff / Manager), **tôi muốn** nhìn thấy khung xương giả lập (Shimmer Skeleton) đúng bố cục trang hoặc vòng xoay tải đặt giữa màn hình tinh tế trong lúc chờ API, **để** không còn cảnh chữ `"Đang tải..."` trơ trọi sát header và giảm giật layout.
- **Acceptance Criteria**:
  1. Hiệu ứng ánh sáng lướt mượt (`velaroShimmer` / `.skeleton-shimmer`) chạy hài hòa trên cả Light Mode và Dark Mode, tự tắt chuyển động khi bật `prefers-reduced-motion: reduce`.
  2. Thay thế toàn bộ các màn hình loading chữ tĩnh sát header đã rà soát:
     - **Trang Customer**: `OrderPage.jsx` (`OrderListSkeleton`), `OrderDetail.jsx` (`OrderDetailSkeleton`), `Profile.jsx` (`ProfileSkeleton`), `BankTransferPage.jsx` & `NotificationPreferencesPanel.jsx` (`VelaroSpinner`), `MySupportTickets.jsx` (skeleton danh sách & khung chat).
     - **Trang Public / Storefront**: `AppRoutes.jsx` `PageLoader` (`VelaroSpinner`), `ProductGrid.jsx` & `ComboSection.jsx` (`CardGridSkeleton`).
     - **Trang Manager**: `BrandListPage.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`, `ProductList.jsx`, `OrderList.jsx`, `ReturnManagement.jsx`, `NotificationCampaignPage.jsx`, `InventoryPage.jsx`, `ShipmentPage.jsx` (skeleton bảng/card thay cho chữ `"Đang tải..."` trơ sát mép trên).

## Functional Requirements
- **FR-01**: Frontend-only (không thay đổi API hay database; tái sử dụng `items` từ `GET /api/orders` và `GET /api/orders/{id}`).
- **FR-02**: Hỗ trợ đầy đủ Light mode và Dark mode của Velaro.
- **FR-03**: Giữ nguyên toàn bộ chức năng tab lọc trạng thái, tìm kiếm nhanh, phân trang, hủy đơn, đếm ngược và yêu cầu trả hàng.

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` pass (exit code 0).
