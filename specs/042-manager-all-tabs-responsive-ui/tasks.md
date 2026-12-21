# Tasks: Responsive Mobile Card Views & Unified Luxury UI Across All 11 Manager Tabs

**Input**: Design documents from `specs/042-manager-all-tabs-responsive-ui/`  
**Prerequisites**: `spec.md`, `plan.md`  
**Scope**: Frontend-only (`velaro-frontend/src/pages/manager/*`, `velaro-frontend/src/components/manager/*`)

---

## Phase 1: Sales Operations Tabs (US1 & US4)

- [x] [T001] [P] [US1/US4] Tối ưu giao diện Mobile Card View, bảng tablet-safe (`min-w`) và Detail Sheet responsive trên `< lg` cho nhóm **Bán hàng**: `OrderList.jsx`, `ReturnManagement.jsx`, `ShipmentPage.jsx` (bao gồm đồng bộ nút Luxury CTA & thanh filter cuộn ngang).

---

## Phase 2: Catalog & Inventory Tabs (US2 & US4)

- [x] [T002] [P] [US2/US4] Tối ưu giao diện Mobile Card View, bảng tablet-safe và nút CTA chuẩn Velaro cho nhóm **Sản phẩm & Danh mục**: `ProductList.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`.
- [x] [T003] [P] [US2/US4] Tối ưu giao diện Mobile Card View, bảng tablet-safe và nút CTA chuẩn Velaro cho **Thương hiệu & Kho hàng**: `BrandListPage.jsx`, `BrandTable.jsx`, `InventoryPage.jsx`.

---

## Phase 3: Customer & Marketing Tabs (US3 & US4)

- [x] [T004] [P] [US3/US4] Tối ưu giao diện Mobile Card View, bảng tablet-safe và nút CTA chuẩn Velaro cho **Khách hàng & Marketing**: `CustomerList.jsx`, `VoucherManagePage.jsx` (gỡ `max-w-6xl mx-auto`), `NotificationCampaignPage.jsx`.

---

## Phase 4: Polish & Verification

- [x] [T005] [US4] Rà soát độ tương phản Light/Dark mode, `tabular-nums`, vùng chạm button và trạng thái rỗng/skeleton trên toàn bộ 11 tab con Manager.
- [x] [T006] [VERIFY] Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`; xác nhận không có lỗi và đánh dấu `[x]` toàn bộ task.
