# Tasks: Thiết kế lại UI trang Chi tiết đơn hàng

**Input**: Design documents from `specs/056-order-detail-ui-redesign/`  
**Prerequisites**: `spec.md`, `plan.md`

- [x] [T001] [US2] Nâng cấp `velaro-frontend/src/components/order/OrderTimeline.jsx` với card hiện đại có dải nhấn vàng, nút toggle nhật ký dạng pill mềm (bỏ viền focus gắt), stepper cân đối và danh sách nhật ký dạng timeline.
- [x] [T002] [US1] Thiết kế lại `velaro-frontend/src/pages/customer/OrderDetail.jsx` với Hero Header + nút sao chép mã đơn + cụm hành động ngữ cảnh (bỏ hộp bao ngoài và thanh trạng thái trùng lặp).
- [x] [T003] [US3] Chuyển khu vực sản phẩm sang danh sách thẻ sản phẩm hiện đại và bố trí cột phải gồm thẻ Tóm tắt thanh toán (Tạm tính / Phí vận chuyển / Giảm giá / Tổng + copy mã GD) và thẻ Thông tin nhận hàng (giữ nguyên toàn bộ logic polling, retry payment và modal).
- [x] [T004] [US1] Chạy `npm run build` trong `velaro-frontend` để kiểm chứng biên dịch và không có lỗi cú pháp/CSS.
