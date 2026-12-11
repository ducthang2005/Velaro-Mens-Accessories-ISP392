# Feature Specification: Prevent Orphan Currency/Word Wrapping & Add Combo Buy Now

**Feature Branch**: `029-text-wrapping-and-combo-buy-now`
**Created**: 2026-12-11
**Status**: Pending Review Gate

## Overview
Qua kiểm tra giao diện thực tế:
1. Ở trang chi tiết sản phẩm (`ProductDetail.jsx`), nút **"THÊM VÀO GIỎ HÀNG"** bị thiếu chiều ngang nên rớt chữ **"HÀNG"** xuống một dòng riêng.
2. Ở timeline hành trình đơn hàng (`OrderTimeline.jsx`), nhãn **"Đã Thanh Toán (1.557.950 ₫)"** bị rớt ký tự **"₫)"** đứng lẻ một dòng, và một số ô giá tiền khác có nguy cơ rớt đơn vị `₫`/`đ`.
3. Ở trang chi tiết Combo (`ComboDetail.jsx`), mới chỉ có nút **"Thêm vào giỏ hàng"**, chưa có nút **"Mua ngay"** như trang sản phẩm lẻ.

## User Stories

### US1 — Prevent Orphan Word ("HÀNG") & Currency Symbol ("₫"/"đ") Wrapping
- **Là** Customer, **tôi muốn** chữ trên nút **"Thêm vào giỏ hàng"** và mọi giá tiền có đơn vị `₫` / `đ` luôn hiển thị gọn gàng trên cùng một cụm, **để** không bị rớt chữ `"HÀNG"` hay ký tự `"₫"` đơn lẻ xuống dòng mất thẩm mỹ.
- **Acceptance Criteria**:
  1. Nút **"Thêm vào giỏ hàng"** và **"Mua ngay"** ở `ProductDetail.jsx` và `ComboDetail.jsx` dùng `whitespace-nowrap` với độ giãn chữ (`tracking`) và padding cân đối, hiển thị trọn vẹn trên 1 dòng ở màn hình desktop.
  2. Trong `OrderTimeline.jsx`, phần giá trị tiền `(${totalFormatted})` dùng non-breaking space (`\u00A0`) và `whitespace-nowrap` (hiển thị gọn dạng dòng phụ hoặc cụm không tách rời) để ký tự `₫` không bao giờ rớt một mình xuống dòng.
  3. Các vị trí hiển thị giá tiền trên `OrderPage.jsx` và `OrderDetail.jsx` có `whitespace-nowrap`.

### US2 — Add "Mua ngay" Button on `ComboDetail.jsx`
- **Là** Customer đang xem chi tiết Combo, **tôi muốn** có nút **"Mua ngay"** bên cạnh nút **"Thêm vào giỏ hàng"**, **để** sau khi chọn phân loại các món trong combo có thể đi thẳng tới trang thanh toán chỉ với 1 bấm.
- **Acceptance Criteria**:
  1. Tách logic kiểm tra phân loại đã chọn & gọi `cartService.addItem(...)` dùng chung cho cả **"Thêm vào giỏ hàng"** và **"Mua ngay"** (không lặp code).
  2. Bấm **"Mua ngay"**: nếu chưa chọn đủ phân loại sẽ cảnh báo như Thêm giỏ; nếu hợp lệ thì thêm combo vào giỏ hàng, cập nhật sự kiện `cart-updated`, và điều hướng thẳng tới `ROUTES.CHECKOUT` (nếu đã đăng nhập) hoặc `ROUTES.LOGIN` với `state: { from: ROUTES.CHECKOUT }` (nếu chưa đăng nhập, giống `ProductDetail.jsx`).
  3. Hai nút **"Thêm vào giỏ hàng"** và **"Mua ngay"** hiển thị cân đối cạnh nhau trên desktop và xếp chồng gọn trên mobile, cùng `whitespace-nowrap`.

## Functional Requirements
- **FR-01**: Frontend-only (`ProductDetail.jsx`, `ComboDetail.jsx`, `OrderTimeline.jsx`, `OrderPage.jsx`, `OrderDetail.jsx`).
- **FR-02**: Hỗ trợ đầy đủ Light mode và Dark mode của Velaro.

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` pass (exit code 0).
