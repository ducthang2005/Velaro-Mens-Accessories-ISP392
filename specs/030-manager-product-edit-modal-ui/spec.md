# Feature Specification: Modern Manager Product Create/Edit Modal UI

**Feature Branch**: `030-manager-product-edit-modal-ui`
**Created**: 2026-12-11
**Status**: Pending Review Gate

## Overview
Modal thêm/chỉnh sửa sản phẩm hiện tại trong `velaro-frontend/src/pages/manager/ProductList.jsx` quá hẹp (`max-w-lg`), dễ bị tràn/cắt phần đầu, dùng nền trắng cứng (`bg-white text-black`) không đồng bộ Light/Dark theme của Velaro, viền input đen thô, input chọn file nguyên bản khó nhìn, hàng biến thể bị ép 5 ô chật chội khó đọc và thiếu sticky header/footer.

Cần thiết kế lại modal theo phong cách quản trị hiện đại, rộng rãi (`max-w-4xl`), chia nhóm trực quan 2 cột (Thông tin cơ bản | Hình ảnh sản phẩm) + khu vực Biến thể rộng rãi phía dưới, đồng bộ hoàn toàn với design system Velaro (Light & Dark mode).

## User Stories

### US1 — Modern Modal Shell with Sticky Header & Footer
- **Là** Manager, **tôi muốn** modal chỉnh sửa sản phẩm rộng rãi, có nền mờ tập trung, tiêu đề và thanh nút hành động luôn cố định ở đầu/cuối modal, **để** không bị cắt tiêu đề hay phải cuộn xuống tận đáy mới bấm được nút Lưu.
- **Acceptance Criteria**:
  1. Overlay `bg-black/55 backdrop-blur-xs`, khung `max-w-4xl max-h-[90vh]` dùng `flex flex-col overflow-hidden`, đồng bộ hoàn toàn Light/Dark mode (`bg-primary`, `bg-secondary`, `border-borderColor`, `text-textPrimary`, `#c2a45a`).
  2. Header cố định hiển thị icon, tiêu đề (`Chỉnh sửa sản phẩm` / `Thêm sản phẩm mới`), ID sản phẩm khi đang sửa và nút đóng `X` (hỗ trợ phím `Escape`).
  3. Footer cố định hiển thị nút `Hủy` và nút chính `Cập nhật sản phẩm` / `Lưu sản phẩm` kèm spinner `Loader2` khi đang lưu.

### US2 — Organized 2-Column Info & Modern Image Uploader
- **Là** Manager, **tôi muốn** tách riêng nhóm Thông tin cơ bản và nhóm Hình ảnh thành 2 cột thoáng đãng với ô upload ảnh hiện đại có xem trước, **để** thao tác sửa thông tin và quản lý ảnh sản phẩm nhanh, dễ nhìn.
- **Acceptance Criteria**:
  1. Cột trái (`lg:col-span-7`): Card **"Thông tin cơ bản"** với Tên sản phẩm, Danh mục & Thương hiệu đặt song song 2 cột, Trạng thái dạng nút chọn trực quan (`Đang bán` / `Ngừng bán`), và Mô tả sản phẩm có đếm ký tự.
  2. Cột phải (`lg:col-span-5`): Card **"Hình ảnh sản phẩm"** hiển thị lưới ảnh hiện tại vuông vức (`aspect-square`), nhãn `"Ảnh đại diện"` nổi bật, nút xóa rõ ràng; hai khung upload ảnh đại diện & ảnh phụ dạng dropzone nét đứt hiện đại thay cho `<input type="file">` mặc định, kèm ảnh preview và nút xóa nhanh.

### US3 — Spacious, Readable Variant Editor
- **Là** Manager, **tôi muốn** bảng chỉnh sửa biến thể (SKU, Kích thước, Màu sắc, Giá bán) đủ rộng và có tiêu đề cột rõ ràng, **để** dễ nhập và kiểm tra giá/SKU mà không bị che chữ.
- **Acceptance Criteria**:
  1. Khu vực **"Biến thể sản phẩm"** chiếm trọn chiều ngang 12 cột bên dưới, có tiêu đề cột rõ ràng (`SKU`, `Kích thước`, `Màu sắc`, `Giá bán (₫)`, `Xóa`), ô nhập liệu rộng rãi, nút `"+ Thêm biến thể"` nổi bật và nút xóa icon `Trash2`.
  2. Sửa tooltip nhầm `"Xóa khách hàng"` thành `"Xóa sản phẩm"` ở nút xóa trong bảng `ProductList.jsx`.

## Functional Requirements
- **FR-01**: Frontend-only (`ProductFormModal.jsx`, `ProductList.jsx`); giữ nguyên 100% logic gọi API và validation hiện có.
- **FR-02**: Hỗ trợ đầy đủ Light mode và Dark mode của Velaro.

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` pass (exit code 0).
