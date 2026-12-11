# Feature Specification: Bottom-Right Toast Notification Placement & Compact Styling

**Feature Branch**: `023-toast-position-and-styling`
**Created**: 2026-12-11
**Status**: Pending Review Gate

## Overview
Hiện tại `ToastContainer` trong `App.jsx` đang đặt ở `position="top-right"`, khiến thông báo toast (ví dụ `"Đã lưu tùy chọn thông báo!"`) hiển thị đè lên khu vực tài khoản, chuông thông báo và giỏ hàng trên Navbar, đồng thời kích thước/giao diện mặc định của `react-toastify` chưa đồng bộ với theme sáng/tối của Velaro. Cần chuyển vị trí hiển thị toast xuống góc dưới bên phải (`bottom-right`) và tinh chỉnh kích thước, bo góc, màu sắc gọn đẹp hơn.

## User Stories

### US1 — Move ToastContainer to bottom-right
- **Là** người dùng (Customer / Staff / Manager / Admin), **tôi muốn** thông báo toast xuất hiện ở góc dưới bên phải màn hình, **để** không che khuất Navbar, tên tài khoản, chuông thông báo và các nút thao tác phía trên.
- **Acceptance Criteria**:
  1. `ToastContainer` sử dụng `position="bottom-right"` trên toàn bộ ứng dụng.
  2. Giới hạn tối đa 3 toast xếp chồng (`limit={3}`) để không chắn nội dung trang khi thao tác liên tiếp nhiều lần.
  3. Toast có `z-index` cao hơn các widget nổi khác (`z-50`) để luôn đọc rõ khi hiển thị và tự đóng đúng thời gian.

### US2 — Compact & theme-aligned toast sizing and styling
- **Là** người dùng, **tôi muốn** hộp thoại toast có kích thước gọn gàng, bo góc thanh lịch và đồng bộ Light/Dark mode, **để** trải nghiệm thị giác hài hòa với giao diện Velaro.
- **Acceptance Criteria**:
  1. Chiều rộng toast được thu gọn cân đối (`min-width: 240px`, `max-width: 320px` trên desktop; tối đa `calc(100vw - 2rem)` trên mobile), chiều cao tối thiểu gọn (`min-height: 44px`), padding và cỡ chữ (`13px`) vừa mắt.
  2. Nền, viền, màu chữ và thanh tiến trình ăn theo biến CSS theme của Velaro (`--bg-primary` / `--border-color` / `--text-primary` / `--accent-gold`), hiển thị đẹp ở cả Light mode và Dark mode.

## Functional Requirements
- **FR-01**: Chỉ cập nhật ở tầng cấu hình toàn cục Frontend (`velaro-frontend/src/App.jsx`, `velaro-frontend/src/index.css`); không thay đổi các lời gọi `toast.*(...)` rải rác ở các trang/component.
- **FR-02**: Giữ nguyên hành vi `autoClose`, `closeOnClick`, `pauseOnHover`, và thanh progress bar.

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` pass (exit code 0).
