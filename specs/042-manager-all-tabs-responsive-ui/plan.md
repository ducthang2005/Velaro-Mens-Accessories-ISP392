# Implementation Plan: Responsive Mobile Card Views & Unified Luxury UI Across All 11 Manager Tabs

**Branch**: `042-manager-all-tabs-responsive-ui` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

---

## 1. Technical Context & Design Standards

- **Tech Stack**: React 19, Tailwind CSS v4 (`@custom-variant dark`), Lucide React, `<ManagerPagination />`.
- **Unified Responsive Pattern (áp dụng đồng bộ cho cả 11 tab con)**:
  - **Container**: `p-4 sm:p-6`
  - **Header**: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5` với tiêu đề `text-xl sm:text-2xl font-bold text-textPrimary` + số lượng `text-xs sm:text-sm text-textSecondary`.
  - **Primary CTA**: `inline-flex items-center justify-center gap-2 rounded-xl bg-textPrimary px-4 py-2 text-xs sm:text-sm font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer` (hiển thị đẹp cả Light lẫn Dark mode, thay thế hoàn toàn `bg-white text-black shadow-lg`).
  - **Secondary CTA**: `inline-flex items-center justify-center gap-2 rounded-xl border border-borderColor bg-primary px-3.5 py-2 text-xs sm:text-sm font-semibold text-textPrimary transition-colors hover:border-accentGold hover:text-accentGold cursor-pointer dark:bg-[#141414]`.
  - **Search Bar**: `w-full sm:max-w-sm` với input `rounded-xl border border-borderColor bg-primary/80 dark:bg-[#141414]`.
  - **Mobile Card View (`md:hidden`)**: Danh sách card `space-y-3`, mỗi card `rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]`, dùng `tabular-nums` cho tiền tệ/số lượng, `whitespace-nowrap` cho badge, nút thao tác có vùng chạm `h-9` rõ ràng.
  - **Tablet/Desktop Table (`hidden md:block`)**: `overflow-x-auto rounded-xl border border-borderColor min-h-[354px]` kèm `min-w-[640px]` đến `min-w-[980px]` (bỏ `table-fixed` gây ép chữ), `whitespace-nowrap` cho cột ID, ngày tháng, badge trạng thái, thanh toán, giá tiền và nút hành động.

---

## 2. Per-Page Implementation Blueprint

### Group 1 — Bán hàng (`OrderList.jsx`, `ReturnManagement.jsx`, `ShipmentPage.jsx`)
1. **`OrderList.jsx`**:
   - **Mobile Cards (`md:hidden`)**: Card click-to-open chi tiết gồm: `#orderCode` + Badge trạng thái (`whitespace-nowrap`), lưới thông tin `Ngày đặt` · `Thanh toán` · `Tổng tiền` (`tabular-nums`), kèm gợi ý `"Chạm để xem chi tiết"`.
   - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[740px]` với `whitespace-nowrap` trên cả 5 cột.
   - **Responsive Detail Sheet**: Trên `< lg` mở dạng modal/sheet phủ màn hình (`fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4`), khung nội dung `w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl`; trên `>= lg` giữ panel sticky bên phải (`lg:w-80 xl:w-96 shrink-0 sticky top-20`).
2. **`ReturnManagement.jsx`**:
   - **Search + Filter**: `flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4`, ô search `w-full lg:w-72`, filter pills `flex gap-1.5 overflow-x-auto pb-1 no-scrollbar`.
   - **Mobile Cards (`md:hidden`)**: Card click-to-open gồm `#orderCode` + Badge trạng thái, lý do hoàn (`line-clamp-2`), ngày yêu cầu.
   - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[680px]`.
   - **Responsive Detail Sheet**: Cùng pattern responsive modal/sheet trên `< lg` và sticky right panel trên `>= lg` để Manager duyệt / từ chối / cập nhật hoàn tiền dễ dàng trên điện thoại.
3. **`ShipmentPage.jsx`**:
   - **Mobile Cards (`md:hidden`)**: `#orderId` · `orderCode` + Badge trạng thái, mã GHN (`font-mono`) và tổng tiền.
   - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[680px]`.
   - Nút `Làm mới` theo chuẩn Secondary CTA Luxury.

### Group 2 — Danh mục & Kho (`ProductList.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`, `BrandListPage.jsx`, `BrandTable.jsx`, `InventoryPage.jsx`)
4. **`ProductList.jsx`**:
   - **Mobile Cards (`md:hidden`)**: Tên sản phẩm + Badge trạng thái, thông tin `#ID · Danh mục · Thương hiệu`, 2 nút `Sửa` / `Xóa` có nhãn gọn dễ bấm.
   - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[760px]`.
5. **`CategoryList.jsx`**:
   - **Mobile Cards (`md:hidden`)**: Tên danh mục + `#ID`, mô tả `line-clamp-2`, nút `Sửa` / `Xóa`.
   - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[640px]`.
6. **`ComboManagePage.jsx`**:
   - **Mobile Cards (`md:hidden`)**: Thumbnail `w-16 h-12 rounded-lg` + Tên combo + Badge trạng thái, giá bán + giá gốc gạch ngang, nút `Sửa` / `Xóa`.
   - **Desktop Table (`hidden md:block`)**: Bọc `hidden md:block overflow-x-auto` với `min-w-[760px]`.
7. **`BrandListPage.jsx` & `BrandTable.jsx`**:
   - `BrandTable.jsx` render **Mobile Cards (`md:hidden`)** kèm `<BrandLogo />` + tên thương hiệu + mô tả + nút `Sửa` / `Xóa`, và **Desktop Table (`hidden md:block`)** với `min-w-[640px]`.
8. **`InventoryPage.jsx`**:
   - Header gom 2 nút `Làm mới` (Secondary CTA) + `⚡ Nạp nhanh +20` (Primary CTA) gọn trên 1 hàng có `flex-wrap`.
   - **Mobile Cards (`md:hidden`)**: Tên sản phẩm + Badge tồn kho màu chuẩn (`>10` xanh, `1–10` vàng, `0` đỏ), SKU + màu/size, 2 nút `+ Nhập kho` / `- Xuất kho` rõ ràng.
   - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[720px]`.

### Group 3 — Khách hàng & Marketing (`CustomerList.jsx`, `VoucherManagePage.jsx`, `NotificationCampaignPage.jsx`)
9. **`CustomerList.jsx`**:
   - **Mobile Cards (`md:hidden`)**: Họ tên (`#accountId`) + Badge trạng thái, Email & SĐT, lưới `Số đơn` · `Tổng chi tiêu` (`tabular-nums`), nút `Sửa` / `Xóa`.
   - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[820px]`.
10. **`VoucherManagePage.jsx`**:
    - Bỏ `max-w-6xl mx-auto` để đồng bộ chiều rộng toàn Shell.
    - **Mobile Cards (`md:hidden`)**: `voucherCode` (`font-mono font-bold`) + Badge trạng thái & phạm vi, `voucherName`, lưới `Giá trị giảm` · `Đơn tối thiểu` · `Hạn dùng` · `Đã dùng`, nút `Sửa` / `Xóa`.
    - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[980px]`.
11. **`NotificationCampaignPage.jsx`**:
    - Responsive header (`p-4 sm:p-6`), nút submit row (`flex-col sm:flex-row`).
    - **Mobile Cards (`md:hidden`)**: Tiêu đề + Badge trạng thái, nội dung tóm tắt, đối tượng & kênh gửi (`In-App` / `Email`), thanh tiến độ `sentCount / totalTargets` + nút `Hủy chiến dịch` (nếu `DRAFT`/`SCHEDULED`).
    - **Desktop Table (`hidden md:block`)**: `table w-full min-w-[720px]`.

---

## 3. Verification Plan

1. `npm --prefix velaro-frontend run lint` -> `0 errors` (và không sinh thêm warning mới trong các file vừa sửa).
2. `npm --prefix velaro-frontend test` -> Toàn bộ test pass.
3. `npm --prefix velaro-frontend run build` -> Exit code `0`.
