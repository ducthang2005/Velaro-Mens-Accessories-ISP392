# Feature Specification: Order Detail Button & Status Row Polish

**Feature Branch**: `027-order-detail-button-polish`
**Created**: 2026-12-11
**Status**: Pending Review Gate

## Overview
Hiện tại trong trang **Chi tiết Đơn hàng** (`OrderDetail.jsx`), cụm hiển thị **"Trạng thái đơn hàng"** và các nút thao tác đang gặp lỗi thẩm mỹ và trải nghiệm:
1. Container dùng `overflow-x-auto custom-scrollbar` trên một hàng cố định khiến nút **"Thử thanh toán lại"** bị cắt mất chữ và hiện thanh cuộn ngang dày bên dưới.
2. Các badge trạng thái, bộ đếm ngược hết hạn và nút **"← Lịch sử mua hàng"**, **"Thử thanh toán lại"** vẫn dùng `rounded-none` (góc vuông thô), `text-black` trên nền vàng đậm khó đọc ở Light mode, thiếu icon và chưa đồng bộ với các nút `rounded-lg` khác trên trang.

Cần chỉnh sửa lại bố cục, bo góc, màu sắc, icon và trạng thái loading để toàn bộ nút bấm và badge trong `OrderDetail.jsx` thân thiện, sắc nét và không bao giờ bị cắt chữ.

## User Stories

### US1 — Fix Clipped Retry Button & Wrap Status Controls Cleanly
- **Là** Customer xem chi tiết đơn hàng đang chờ thanh toán hoặc thất bại, **tôi muốn** badge trạng thái, bộ đếm ngược và nút **"Thử thanh toán lại"** tự xuống dòng gọn gàng, **để** không bị cắt chữ hoặc xuất hiện thanh cuộn ngang xấu mắt.
- **Acceptance Criteria**:
  1. Xóa `overflow-x-auto custom-scrollbar` ở cụm `"Trạng thái đơn hàng"`, thay bằng `flex flex-wrap items-center gap-2.5`.
  2. Badge trạng thái và bộ đếm ngược sử dụng `rounded-full`, padding cân đối, tương thích Dark mode (`dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/60`).
  3. Nút **"Thử thanh toán lại"** có trạng thái loading (`retryingPayment`) tránh bấm đúp, bo góc `rounded-lg`, icon `CreditCard`, chữ dễ đọc trên cả Light và Dark mode (`text-white dark:text-black`).

### US2 — Cohesive Rounded Buttons & Icons across `OrderDetail.jsx`
- **Là** Customer, **tôi muốn** mọi nút bấm trên trang Chi tiết Đơn hàng (`← Lịch sử mua hàng`, `Đánh giá sản phẩm`, `Theo dõi vận đơn`, `Yêu cầu trả hàng`, `Liên hệ hỗ trợ`, `Thử thanh toán lại`) có phong cách bo góc, độ tương phản và icon đồng bộ, **để** giao diện hài hòa và dễ thao tác.
- **Acceptance Criteria**:
  1. Nút `"← Lịch sử mua hàng"` chuyển từ `rounded-none` sang `rounded-lg` với icon `ArrowLeft`.
  2. Các nút trong thanh Quick Action Strip (`Đánh giá sản phẩm`, `Theo dõi vận đơn`, `Yêu cầu trả hàng`, `Liên hệ hỗ trợ`, và nút `Thanh toán lại` khi cần) có icon `lucide-react` đi kèm, `rounded-lg`, `cursor-pointer`, hiệu ứng hover mượt.

## Functional Requirements
- **FR-01**: Frontend-only (chỉ sửa `velaro-frontend/src/pages/customer/OrderDetail.jsx`).
- **FR-02**: Giữ nguyên logic điều hướng SePay và gọi `API_ENDPOINTS.PAYMENT_RETRY` cho VNPay.

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` pass (exit code 0).
