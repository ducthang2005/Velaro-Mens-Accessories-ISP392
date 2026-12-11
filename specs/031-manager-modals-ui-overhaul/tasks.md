# Tasks: Unified Modern UI for All Manager Create/Edit & Action Modals

## Phase 1: Shared Foundation
- [x] [T001] [US1/US2/US3/US4] Tạo vỏ modal dùng chung `velaro-frontend/src/components/manager/ManagerModalShell.jsx` (backdrop mờ, Esc/click nền đóng có khóa khi submitting, sticky header với icon badge `#c2a45a`, vùng cuộn nội dung, sticky footer)

## Phase 2: Complex Create/Edit Modals (P1)
- [x] [T002] [US1] Tạo `velaro-frontend/src/components/manager/ComboFormModal.jsx` (2 cột `max-w-4xl`, preview `% tiết kiệm`, segmented status, dropzone ảnh đại diện & gallery, `react-select` hỗ trợ Light/Dark mode) và tích hợp vào `velaro-frontend/src/pages/manager/ComboManagePage.jsx`
- [x] [T003] [US2] Tạo `velaro-frontend/src/components/manager/InventoryAdjustModal.jsx` (segmented Nhập/Xuất, nút chọn nhanh `+5/+10/+20/+50`, live preview tồn kho sau cập nhật) và tích hợp vào `velaro-frontend/src/pages/manager/InventoryPage.jsx`
- [x] [T004] [US3] Tạo `velaro-frontend/src/components/manager/VoucherFormModal.jsx` (3 card phân nhóm `max-w-3xl`, segmented `% / ₫`, trạng thái & phạm vi, sửa tương phản nút, dùng `ConfirmModal` cho xác nhận xóa) và tích hợp vào `velaro-frontend/src/pages/manager/VoucherManagePage.jsx`

## Phase 3: Standard CRUD & Action Modals (P1/P2)
- [x] [T005] [US3] Tạo `velaro-frontend/src/components/manager/CustomerFormModal.jsx` (hợp nhất Thêm/Sửa, KPI strip khi sửa, segmented status, validation) và tích hợp vào `velaro-frontend/src/pages/manager/CustomerList.jsx` (reset form khi thêm mới, thay `alert()` bằng `toast`)
- [x] [T006] [US3] Nâng cấp `velaro-frontend/src/components/manager/BrandModal.jsx` (dùng `ManagerModalShell`, dropzone upload logo có preview/gỡ ảnh, bộ đếm ký tự)
- [x] [T007] [US3] Tạo `velaro-frontend/src/components/manager/CategoryFormModal.jsx`, tích hợp vào `velaro-frontend/src/pages/manager/CategoryList.jsx` và sửa tooltip `"Xóa khách hàng"` → `"Xóa danh mục"`
- [x] [T008] [US4] Tạo `velaro-frontend/src/components/manager/ReturnRejectModal.jsx` (chip lý do mẫu + textarea) thay `window.prompt()` trong `velaro-frontend/src/pages/manager/ReturnManagement.jsx`, đồng thời sửa tương phản chữ `text-white` nút `Xuất CSV` ở `velaro-frontend/src/pages/manager/OrderList.jsx`

## Phase 4: Verification
- [x] [T009] [VERIFY] Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build` và cập nhật `[x]` cho tất cả task
