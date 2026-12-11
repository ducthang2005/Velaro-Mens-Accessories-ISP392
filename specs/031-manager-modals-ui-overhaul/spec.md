# Feature Specification: Unified Modern UI for All Manager Create/Edit & Action Modals

**Feature Branch**: `031-manager-modals-ui-overhaul`  
**Created**: 2026-12-11  
**Status**: Draft  
**Scope**: Frontend-only (`velaro-frontend/src/pages/manager/*`, `velaro-frontend/src/components/manager/*`)

## Problem Statement

Sau khi nâng cấp modal tạo/sửa **Sản phẩm** (`030-manager-product-edit-modal-ui`), rà soát toàn bộ 12 mục con trong **MENU QUẢN LÝ** cho thấy 7 phân hệ quản trị vẫn còn modal/hộp thoại thao tác cũ, thiếu đồng bộ, chật chội hoặc kém thân thiện:
1. **Combo / Bộ sưu tập (`ComboManagePage.jsx`)**: Modal dùng nền trắng cứng `bg-white text-black`, viền đen thô, khung hẹp `max-w-lg`, `<input type="file">` mặc định của trình duyệt, không có sticky header/footer, không hỗ trợ Dark mode, `react-select` fix cứng màu sáng.
2. **Kho hàng (`InventoryPage.jsx`)**: Modal cập nhật kho dùng `bg-white text-black`, bắt người dùng tự gõ dấu `-` khi xuất/hủy, không hiển thị tồn kho dự kiến sau cập nhật, không có nút chọn nhanh số lượng, lỗi tương phản nút xác nhận (`bg-primary text-textPrimary` trên nền trắng).
3. **Voucher (`VoucherManagePage.jsx`)**: Modal có padding lồng nhau, không sticky header/footer, dùng `<select>` rời rạc cho loại giảm giá/trạng thái/phạm vi, nút chính `bg-blue-600 text-textPrimary` và nút xóa `bg-red-600 text-textPrimary` bị tối chữ trên nền màu ở Light mode, thiếu trạng thái loading khi lưu.
4. **Khách hàng (`CustomerList.jsx`)**: Hai modal Thêm/Sửa rời rạc thiếu nút đóng `X`, không reset dữ liệu khi mở Thêm mới sau khi Sửa, lỗi tương phản nút `bg-blue-600 text-textPrimary`, dùng `window.alert()` thay vì toast.
5. **Thương hiệu (`BrandModal.jsx`)**: Dùng `<input type="file">` mặc định, thiếu dropzone kéo/chọn ảnh có nút gỡ ảnh, thiếu đóng bằng `Esc`/click nền, chưa đồng bộ ngôn ngữ thiết kế `#c2a45a` + sticky header/footer.
6. **Danh mục (`CategoryList.jsx`)**: Modal đơn điệu thiếu biểu tượng/header-footer chuẩn, thiếu đóng bằng `Esc`/click nền, có lỗi typo tooltip nút xóa `"Xóa khách hàng"` thay vì `"Xóa danh mục"`.
7. **Trả hàng / Hoàn tiền (`ReturnManagement.jsx`)**: Khi từ chối yêu cầu trả hàng vẫn bật `window.prompt()` thô của trình duyệt.
8. **Đơn hàng (`OrderList.jsx`)**: Nút `Xuất CSV` dùng `bg-green-600 text-textPrimary` bị lỗi tương phản chữ ở Light mode.

## User Stories

### US1 — Giao diện Tạo/Sửa Combo hiện đại, trực quan (Priority: P1)
Là Manager, tôi muốn modal **Thêm / Sửa Combo** rộng rãi (`max-w-4xl`), chia 2 cột thông tin & hình ảnh, tự tính phần trăm tiết kiệm khi nhập giá ưu đãi/giá gốc, upload ảnh dạng dropzone có preview, và chọn sản phẩm trong combo bằng `react-select` đồng bộ Light/Dark mode.

### US2 — Cập nhật Kho hàng thân thiện, tránh nhầm lẫn (Priority: P1)
Là Manager, tôi muốn modal **Cập nhật kho** cho phép chuyển đổi rõ ràng giữa chế độ **Nhập kho (+)** và **Xuất / Hủy kho (-)**, có nút chọn nhanh số lượng (`+5`, `+10`, `+20`, `+50`), và xem trước **Tồn kho sau cập nhật** theo thời gian thực để không nhập nhầm dấu hoặc làm âm kho.

### US3 — Tạo/Sửa Voucher, Khách hàng, Thương hiệu & Danh mục đồng nhất chuẩn Velaro (Priority: P1)
Là Manager, tôi muốn tất cả modal tạo/chỉnh sửa ở các mục **Voucher**, **Khách hàng**, **Thương hiệu**, **Danh mục** đều dùng chung ngôn ngữ thiết kế của Velaro (Sticky Header/Footer, `Esc`/backdrop close, card phân nhóm rõ ràng, segmented toggle trực quan, nút chính `#c2a45a` chữ trắng có spinner, tương thích 100% Light/Dark mode, thông báo toast thay cho `window.alert`).

### US4 — Hộp thoại Từ chối Trả hàng chuyên nghiệp thay `window.prompt` (Priority: P2)
Là Manager, tôi muốn khi bấm **Từ chối yêu cầu trả hàng**, một modal chuẩn Velaro hiện ra với các lý do mẫu gợi ý bấm chọn nhanh cùng ô nhập lý do tùy chỉnh thay cho hộp thoại `window.prompt` của trình duyệt.

## Functional Requirements

- **FR-001**: Xây dựng khung vỏ modal chuẩn dùng chung (`ManagerModalShell.jsx`) cung cấp backdrop mờ (`bg-black/55 backdrop-blur-xs`), đóng bằng `Esc`/click nền (khóa khi đang `submitting`), Sticky Header (icon badge `#c2a45a`, tiêu đề + phụ đề, nút `X`), vùng nội dung cuộn độc lập, và Sticky Footer (`Hủy` + nút hành động chính).
- **FR-002**: Giữ nguyên 100% contract API Backend, cấu trúc payload, logic kiểm tra hợp lệ và refresh dữ liệu ở tất cả các trang Manager; không thay đổi Backend.
- **FR-003**: Toàn bộ modal mới hỗ trợ đầy đủ cả chế độ Sáng (Light) và Tối (Dark) bằng hệ biến CSS Velaro (`bg-primary`, `bg-secondary`, `bg-tertiary`, `border-borderColor`, `text-textPrimary`, `text-textSecondary`, `text-textMuted`, `#c2a45a`).
- **FR-004**: Khắc phục các lỗi UX/UI nhỏ phát hiện trong quá trình audit: reset form khi mở Thêm khách hàng mới, thay `alert()` bằng `toast` ở `CustomerList.jsx`, sửa tooltip `"Xóa khách hàng"` → `"Xóa danh mục"` ở `CategoryList.jsx`, sửa tương phản chữ `text-white` trên các nút màu ở `VoucherManagePage.jsx`, `CustomerList.jsx`, `OrderList.jsx`.

## Success Criteria

- **SC-001**: Tất cả 7 phân hệ có thao tác tạo/sửa/nhập liệu trong Manager Dashboard đều hiển thị modal đồng bộ ngôn ngữ thiết kế với `ProductFormModal.jsx`, không còn modal nào dùng `bg-white text-black` cứng hoặc `window.prompt()`.
- **SC-002**: Mọi nút hành động trên nền màu (`#c2a45a`, `bg-red-600`, `bg-green-600`) đều dùng `text-white` đảm bảo độ tương phản rõ ràng trên cả Light và Dark mode.
- **SC-003**: `npm --prefix velaro-frontend run lint` đạt `0 errors`, `npm --prefix velaro-frontend test` pass 100%, và `npm --prefix velaro-frontend run build` thành công.
