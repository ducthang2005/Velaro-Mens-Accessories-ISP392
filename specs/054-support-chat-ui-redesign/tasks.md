# Tasks: Thiết kế lại UI Khung chat & Sidebar Yêu cầu hỗ trợ

**Input**: Design documents from `specs/054-support-chat-ui-redesign/`  
**Prerequisites**: `spec.md`, `plan.md`

- [x] [T001] [US1] Nâng cấp phần Page Header và Sidebar hội thoại trong `velaro-frontend/src/pages/customer/MySupportTickets.jsx` (khung inbox 2 cột bằng chiều cao, tìm kiếm & lọc trạng thái client-side, thẻ hội thoại hiện đại với badge tương phản tốt và thanh xóa đã đóng).
- [x] [T002] [US2] Thiết kế lại Cửa sổ chat trong `velaro-frontend/src/pages/customer/MySupportTickets.jsx` (header với avatar Velaro Support, thanh Mô tả ban đầu thu gọn/mở rộng, phân tách ngày DD/MM/YYYY, bong bóng tin nhắn hiện đại tách giờ HH:mm và thanh composer hợp nhất).
- [x] [T003] [US3] Hoàn thiện Empty State, nút quay lại danh sách trên mobile và đồng bộ giao diện Modal tạo yêu cầu mới (sửa nhãn "Create ticket" thành "Gửi yêu cầu", chuẩn typography tiếng Việt).
- [x] [T004] [US1] Chạy `npm run build` trong `velaro-frontend` để kiểm chứng biên dịch và không có lỗi cú pháp/CSS.
