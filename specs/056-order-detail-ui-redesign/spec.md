# Feature Specification: Thiết kế lại UI trang Chi tiết đơn hàng

**Feature Branch**: `056-order-detail-ui-redesign`  
**Created**: 2026-12-28  
**Status**: Draft (Awaiting Review Gate)  
**Input**: User request: *"tôi muốn thay đổi UI trang chi tiết đơn hàng này nhìn 1 cách hiện đại bắt mắt người mua có được k, bạn đề xuất UI mẫu giúp tôi duyệt"* (kèm ảnh màn hình `/customer/orders/:id`).

## Problems Observed from Current UI

1. **Hộp bao ngoài nặng nề**: Toàn bộ trang bị lồng trong 1 khung viền lớn xếp dọc 4 khối màu be trùng lặp, tạo cảm giác cứng như form hành chính thay vì trang thương mại điện tử cao cấp.
2. **Lặp trạng thái quá nhiều**: Trạng thái `Đã Thanh Toán` lặp tới 4 lần (stepper, thanh action strip, thẻ giao hàng, nhật ký lịch sử).
3. **Nút `Thu gọn nhật ký` chưa tinh tế**: Thiếu nền pill gọn gàng và có viền focus đen gắt trên nền sáng.
4. **Bảng sản phẩm kiểu ERP & thiếu tiện ích**: Dùng `<table>` 5 cột rời rạc; chưa tách rõ `Tạm tính` vs `Phí vận chuyển` vs `Giảm giá` vs `Tổng thanh toán`; chưa có nút sao chép nhanh mã đơn hàng & mã giao dịch.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hero Header & Bố cục 2 cột hiện đại (Priority: P1)

Là khách hàng xem chi tiết đơn hàng, tôi muốn thấy ngay mã đơn, nút sao chép, trạng thái, thời gian đặt và các nút hành động phù hợp theo trạng thái đơn ngay ở đầu trang trên nền thoáng đãng, kèm bố cục 2 cột cân đối.

**Independent Test**: Mở `/customer/orders/:id` với các trạng thái khác nhau (`pending`, `paid`, `shipping`, `delivered`). Xác nhận không còn hộp bao ngoài nặng nề, không còn thanh Quick Action Strip trùng lặp, các nút hành động ngữ cảnh hiển thị gọn trên Hero Header và nút sao chép mã đơn hoạt động.

---

### User Story 2 - Hành trình đơn hàng (`OrderTimeline`) tinh gọn (Priority: P1)

Là khách hàng theo dõi đơn, tôi muốn thẻ `Hành trình đơn hàng` có thiết kế sang trọng (dải nhấn vàng mảnh trên cùng), nút đóng/mở nhật ký dạng pill mềm không có viền focus đen gắt, stepper cân đối và danh sách nhật ký dễ đọc.

**Independent Test**: Bấm bật/tắt `Thu gọn nhật ký` / `Xem chi tiết`, xác nhận hiển thị mượt trên desktop (ngang), mobile (dọc) và cả Light Mode / Dark Mode.

---

### User Story 3 - Thẻ sản phẩm hiện đại & Tóm tắt hóa đơn rõ ràng (Priority: P2)

Là khách hàng, tôi muốn xem danh sách sản phẩm đã đặt dạng thẻ trực quan (ảnh lớn, tên bấm xem sản phẩm, chip phân loại, đơn giá × số lượng, thành tiền vàng đồng), cùng thẻ `Tóm tắt thanh toán` tách rõ `Tạm tính`, `Phí vận chuyển`, `Giảm giá` (nếu có) và `Tổng thanh toán`.

**Independent Test**: Kiểm tra đơn có 1 và nhiều sản phẩm, kiểm tra click tên/ảnh mở trang chi tiết sản phẩm, kiểm tra nút sao chép mã giao dịch, kiểm tra polling 5s, thanh toán lại VNPAY/SePay, `TrackingModal` và `ReturnRequestModal` hoạt động bình thường.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tái cấu trúc `OrderDetail.jsx` sang `max-w-6xl` trực tiếp trên `bg-primary` với Hero Header + cụm nút hành động theo ngữ cảnh (loại bỏ Quick Action Strip và badge trạng thái lặp thừa trong thẻ Giao hàng).
- **FR-002**: Bổ sung nút sao chép nhanh mã đơn hàng & mã giao dịch (`navigator.clipboard.writeText` + `toast.success`).
- **FR-003**: Nâng cấp `OrderTimeline.jsx` với bề mặt `rounded-2xl bg-primary` có dải nhấn vàng mảnh 2px trên cùng, nút toggle nhật ký dạng pill mềm (`focus-visible:ring-accentGold/30`), stepper cân đối và danh sách nhật ký gọn gàng.
- **FR-004**: Thay bảng sản phẩm `<table>` bằng danh sách thẻ sản phẩm (click tên/ảnh dẫn tới chi tiết sản phẩm nếu có `productId`, giữ `OrderItemThumbnail`), kèm thẻ `Tóm tắt thanh toán` hiển thị `Tạm tính`, `Phí vận chuyển`, `Giảm giá` (khi `subtotal + shippingFee > totalAmount`), `Tổng thanh toán`.
- **FR-005**: Giữ nguyên 100% luồng dữ liệu & modal hiện có (`orderService`, polling 5s, timer 15 phút, `handleRetryPayment`, `TrackingModal`, `ReturnRequestModal`).
- **FR-006**: Tương thích đầy đủ Light/Dark Mode và tuân thủ Typography tiếng Việt (`text-balance`, `text-pretty`, `whitespace-nowrap`, `\u00A0`).

### Key Files

- `velaro-frontend/src/components/order/OrderTimeline.jsx`
- `velaro-frontend/src/pages/customer/OrderDetail.jsx`

## Success Criteria *(mandatory)*

- **SC-001**: Giao diện khớp bản demo tương tác đã duyệt, không còn trùng lặp trạng thái và không còn viền focus đen gắt.
- **SC-002**: Toàn bộ tính năng (polling 5s, thanh toán lại, theo dõi vận đơn, yêu cầu trả hàng, đánh giá, copy mã đơn/mã GD) hoạt động không lỗi hồi quy.
- **SC-003**: Hiển thị tốt trên desktop & mobile, cả Light Mode & Dark Mode.
- **SC-004**: `npm run build` trong `velaro-frontend` PASS không lỗi.
