# Implementation Plan: Numbered Pagination & Light/Dark Status Badge Contrast

**Branch**: `037-manager-numbered-pagination` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

## Technical Context
- **Frontend**: React 19, Vite 8, Tailwind CSS v4, Lucide React (`ChevronLeft`, `ChevronRight`), Vitest.

## Architecture & Changes

1. **`ManagerPagination.jsx` & Unit Test**:
   - Export `buildPaginationItems(currentPage, totalPages)` trả danh sách số trang và `"ellipsis"`.
   - Hiển thị `Hiển thị {start}–{end} / {totalItems} {itemLabel} · Trang {safePage}/{totalPages}` bên trái, và dãy nút `< 1 … N >` với trang active `#c2a45a` bên phải.
2. **Tích hợp & Sửa tương phản badge Light/Dark mode across Manager pages**:
   - Nhóm 1: `ProductList.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`, `OrderList.jsx`, `ReturnManagement.jsx`.
   - Nhóm 2: `ShipmentPage.jsx`, `CustomerList.jsx`, `BrandListPage.jsx`, `VoucherManagePage.jsx`, `InventoryPage.jsx`, `NotificationCampaignPage.jsx`.
   - Quy tắc màu badge chuẩn Light/Dark:
     - Vàng/Chờ: `bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30`
     - Xanh lá/Hoàn tất: `bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30`
     - Xanh dương/Đang giao: `bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-600/30 dark:border-blue-500/30`
     - Cyan/Đã duyệt: `bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-600/30 dark:border-cyan-500/30`
     - Cam/Đang xử lý: `bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-600/30 dark:border-orange-500/30`
     - Tím/Hoàn trả: `bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-600/30 dark:border-purple-500/30`
     - Đỏ/Hủy-Từ chối: `bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30`
     - Hồng/MoMo: `bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-600/30 dark:border-pink-500/30`

## Verification Plan
- `npm --prefix velaro-frontend run lint`
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`
