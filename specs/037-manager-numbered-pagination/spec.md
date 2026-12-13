# Feature Specification: Numbered Pagination & Light/Dark Status Badge Contrast Across All Manager Pages

**Feature Branch**: `037-manager-numbered-pagination`  
**Created**: 2026-12-13  
**Status**: Approved  
**Scope**: Frontend-only (`velaro-frontend/src/components/manager/ManagerPagination.jsx`, `velaro-frontend/src/pages/manager/*`)

## Problem Statement

1. **Phân trang chưa thân thiện**: Toàn bộ 10 trang bảng trong Menu Quản lý chỉ có 2 nút `"Trang trước"` / `"Trang sau"`, không hiển thị số trang hiện tại, tổng số trang, hay cho phép nhảy trang trực tiếp.
2. **Màu badge trạng thái bị nhạt / chói sáng ở Light mode**: Các badge và nhãn trạng thái trên bảng Quản lý (`ReturnManagement`, `OrderList`, `ShipmentPage`, `ProductList`, `CustomerList`, `InventoryPage`, `VoucherManagePage`, `NotificationCampaignPage`, `ComboManagePage`) đang dùng tông chữ `text-yellow-400`, `text-emerald-400`, `text-cyan-400`, `text-blue-400`, `text-purple-400`, `text-orange-400`, `text-red-400` trên nền mờ `bg-*/10` vốn hợp Dark mode nhưng rất mờ, nhòe sáng khó đọc trên nền kem sáng của Light mode.

## User Stories

### US1 — Phân trang đánh số chuẩn cho toàn bộ 10 trang Quản lý (Priority: P1)
Là Manager, tôi muốn dưới mỗi bảng quản lý đều có thanh phân trang đánh số (`< 1 2 3 … N >`) hiển thị khoảng bản ghi (`Hiển thị X–Y / Z mục`) và trang hiện tại/tổng trang để điều hướng nhanh.

### US2 — Màu sắc badge trạng thái sắc nét, dễ đọc trên cả Light & Dark mode (Priority: P1)
Là Manager, tôi muốn mọi badge trạng thái, nhãn phương thức thanh toán và số liệu nổi bật trên bảng quản lý đều có độ tương phản cao, rõ chữ trên nền kem Light mode (dùng tông đậm `-700`/`-800`) và dịu mắt trên nền tối Dark mode (`dark:text-*-300/400`).

## Functional Requirements

- **FR-001**: Xây dựng component dùng chung `ManagerPagination.jsx` tại `velaro-frontend/src/components/manager/ManagerPagination.jsx` kèm helper `buildPaginationItems(currentPage, totalPages)` rút gọn bằng `…` thông minh và unit test Vitest.
- **FR-002**: Tích hợp `<ManagerPagination />` thay thế hoàn toàn cặp nút `"Trang trước" / "Trang sau"` cũ tại cả 10 trang Manager: `ProductList`, `CategoryList`, `ComboManagePage`, `OrderList`, `ReturnManagement`, `ShipmentPage`, `CustomerList`, `BrandListPage`, `VoucherManagePage`, `InventoryPage`.
- **FR-003**: Chuẩn hóa màu badge trạng thái và các nhãn nổi bật (`text-*-700/800 dark:text-*-300/400` kèm `border-*-600/30 dark:border-*-500/30` và nền `bg-*-500/15`) trên tất cả các trang Manager (`ReturnManagement`, `OrderList`, `ShipmentPage`, `ProductList`, `CustomerList`, `InventoryPage`, `VoucherManagePage`, `ComboManagePage`, `NotificationCampaignPage`).

## Success Criteria

- **SC-001**: Tất cả 10 trang bảng của Manager sử dụng `<ManagerPagination />` đánh số đồng nhất.
- **SC-002**: Tất cả badge trạng thái (đặc biệt là `Chờ duyệt`, `Hoàn trả thành công`, `Đã duyệt`, `Đã thanh toán`, `Đang giao`, v.v.) đọc rõ nét ngay lập tức trên Light mode và giữ nguyên vẻ hiện đại trên Dark mode.
- **SC-003**: `npm --prefix velaro-frontend run lint` (`0 errors`), `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` thành công.
