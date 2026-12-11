# Implementation Plan: Unified Modern UI for All Manager Create/Edit & Action Modals

**Branch**: `031-manager-modals-ui-overhaul` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Technical Context

- **Frontend Stack**: React 19, Vite 8, Tailwind CSS v4, Lucide React, React Select (`ComboManagePage`), React Toastify.
- **Backend Impact**: None (giữ nguyên toàn bộ API endpoints & DTO contracts).
- **Design Reference**: `velaro-frontend/src/components/manager/ProductFormModal.jsx` (từ feature `030`).

## Architecture & Component Plan

### 1. Shared Modal Shell (`velaro-frontend/src/components/manager/ManagerModalShell.jsx`)
- Props: `isOpen`, `onClose`, `title`, `subtitle`, `icon` (Lucide icon component), `maxWidth` (mặc định `max-w-lg`, hỗ trợ `max-w-3xl`, `max-w-4xl`), `submitting`, `footer`, `children`.
- Tự động xử lý:
  - Phím `Escape` để đóng (chặn khi `submitting === true`).
  - Click backdrop bên ngoài để đóng (chặn khi `submitting === true`).
  - Khóa cuộn body nền hoặc giữ khung `max-h-[90vh] flex flex-col overflow-hidden`.
  - Sticky Header (`bg-secondary border-b border-borderColor`) + Scrollable Body (`bg-primary overflow-y-auto`) + Sticky Footer (`bg-secondary border-t border-borderColor`).

### 2. Per-Module Modal Components (`velaro-frontend/src/components/manager/`)
1. **`ComboFormModal.jsx`** (tích hợp vào `ComboManagePage.jsx`):
   - `max-w-4xl`, bố cục 2 cột (`lg:col-span-7` Thông tin & Giá + badge tự động tính `% tiết kiệm` + Segmented Status toggle; `lg:col-span-5` Dropzone ảnh đại diện + Dropzone ảnh phụ với lưới preview & nút xóa ảnh).
   - Card full-width bên dưới: **Sản phẩm trong Combo** với `react-select` được style bằng CSS custom properties (`var(--bg-primary)`, `var(--border-color)`, `var(--text-primary)`, highlight `#c2a45a`) hỗ trợ cả Light/Dark mode + bộ điều chỉnh số lượng + nút xóa.
2. **`InventoryAdjustModal.jsx`** (tích hợp vào `InventoryPage.jsx`):
   - `max-w-lg`, card tóm tắt sản phẩm (Tên, SKU, Phân loại, Tồn hiện tại).
   - Segmented Toggle rõ ràng: **Nhập kho (+)** (xanh lá) vs **Xuất / Hủy kho (-)** (đỏ).
   - Ô nhập số lượng dương + dãy nút chọn nhanh (`5`, `10`, `20`, `50`).
   - Khung xem trước trực tiếp: `Tồn hiện tại → Tồn sau cập nhật` (cảnh báo đỏ và chặn submit nếu âm).
   - Tính toán `signedDelta = mode === 'subtract' ? -Math.abs(qty) : Math.abs(qty)` trước khi gọi `inventoryService.adjustStock`.
3. **`VoucherFormModal.jsx`** (tích hợp vào `VoucherManagePage.jsx`):
   - `max-w-3xl`, chia 3 card gọn gàng:
     - Card 1: Thông tin mã & tên voucher (2 cột).
     - Card 2: Giá trị & Điều kiện áp dụng — Segmented Toggle `Phần trăm (%)` / `Số tiền cố định (₫)`, ô nhập có hậu tố `%`/`₫`, điều kiện đơn tối thiểu, số lượng SP tối thiểu, giảm tối đa.
     - Card 3: Thời gian hiệu lực (`datetime-local`), giới hạn lượt dùng, Segmented Toggle **Trạng thái** (`Hoạt động` / `Ngưng dùng`) & **Phạm vi** (`Công khai` / `Chỉ định riêng` kèm banner giải thích).
   - Thay Delete confirm modal inline bằng `ConfirmModal` sẵn có (đã có `text-white` tương phản chuẩn).
4. **`CustomerFormModal.jsx`** (tích hợp vào `CustomerList.jsx`):
   - Hợp nhất 2 modal Thêm/Sửa thành 1 component `max-w-lg`.
   - Khi Sửa: hiển thị dải KPI tóm tắt (`ID`, `Số đơn`, `Tổng chi tiêu`) + Segmented Toggle trạng thái tài khoản (`Hoạt động` / `Chờ xử lý` / `Tạm khóa`).
   - Validation inline (`fullName`, `email`), trạng thái `submitting`, thay `alert()` trong `CustomerList.jsx` bằng `toast.success` / `toast.error`, đảm bảo reset `formData` khi mở Thêm mới.
5. **`BrandModal.jsx`** (nâng cấp tại chỗ):
   - Chuyển sang dùng `ManagerModalShell` (`max-w-lg`), thay `<input type="file">` bằng Dropzone Upload Logo có preview đẹp + nút gỡ logo mới, thêm bộ đếm ký tự mô tả và nút `#c2a45a` kèm spinner `Loader2`.
6. **`CategoryFormModal.jsx`** (tích hợp vào `CategoryList.jsx`):
   - Dùng `ManagerModalShell` (`max-w-lg`), banner lỗi inline, bộ đếm ký tự mô tả, nút `#c2a45a` + spinner `Loader2`.
   - Sửa tooltip nút xóa trong `CategoryList.jsx` từ `"Xóa khách hàng"` sang `"Xóa danh mục"`.
7. **`ReturnRejectModal.jsx`** (tích hợp vào `ReturnManagement.jsx`):
   - Thay `window.prompt("Nhập lý do từ chối:")` bằng `ManagerModalShell` (`max-w-lg`) với các chip chọn nhanh lý do phổ biến (VD: *"Sản phẩm đã qua sử dụng / mất tem mác"*, *"Quá thời hạn đổi trả 7 ngày"*, *"Thiếu hình ảnh / video bằng chứng lỗi"*) + textarea nhập lý do chi tiết + nút xác nhận đỏ `text-white`.
8. **Minor Contrast Fix (`OrderList.jsx`)**:
   - Đổi nút `Xuất CSV` từ `text-textPrimary` thành `text-white` trên nền `bg-green-600`.

## Verification Plan
- `npm --prefix velaro-frontend run lint` (0 errors, 0 warnings trên tất cả file mới/sửa).
- `npm --prefix velaro-frontend test` (pass toàn bộ test suites).
- `npm --prefix velaro-frontend run build` (build production thành công).
