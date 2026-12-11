# Tasks: Customer Order Status Filter Tabs & Order Lifecycle Timeline

## Phase 1: Database & Backend Audit History
- [x] [T001] [US2] Tạo Flyway migration `V6__order_status_history.sql` cho bảng `"OrderStatusHistory"` và index truy vấn theo `orderId`, `createdAt`
- [x] [T002] [US2] Tạo Entity `OrderStatusHistory`, Repository `OrderStatusHistoryRepository`, DTO `OrderStatusHistoryDto` và thêm trường `timeline` vào `OrderDetailResponse`
- [x] [T003] [US2] Tạo `OrderStatusHistoryService` (hàm `record` và `getTimelineForOrder` có fallback cho đơn hàng cũ)
- [x] [T004] [US2] Tích hợp ghi nhận lịch sử trạng thái tại tất cả điểm chuyển trạng thái (`OrderServiceImpl`, `SepayServiceImpl`, `PaymentController`, `OrderScheduler`, `DeliverySimulationScheduler`, `ReturnService`) và nạp `timeline` trong `getOrderDetail`
- [x] [T005] [US2] Cập nhật `FlywayMigrationTest` (kiểm tra V6) và viết unit test `OrderStatusHistoryServiceTest`

## Phase 2: Frontend Status Filter & Order Timeline
- [x] [T006] [US1/US3] Tạo `velaro-frontend/src/constants/orderStatus.js` chuẩn hóa 8 tab lọc trạng thái Velaro và metadata nhãn/màu
- [x] [T007] [US1] Nâng cấp `velaro-frontend/src/pages/customer/OrderPage.jsx` với thanh tab lọc trạng thái (kèm số đếm), ô tìm kiếm mã đơn/sản phẩm, và empty state theo tab
- [x] [T008] [US3] Tạo component `velaro-frontend/src/components/order/OrderTimeline.jsx` (stepper 5 bước + rẽ nhánh Hủy/Thất bại/Trả hàng + chi tiết nhật ký mốc thời gian, hỗ trợ mobile & Dark mode)
- [x] [T009] [US3] Tích hợp `OrderTimeline` và thanh nút hành động nhanh (Đánh giá, Theo dõi vận đơn, Yêu cầu trả hàng, Liên hệ hỗ trợ) vào `velaro-frontend/src/pages/customer/OrderDetail.jsx`

## Phase 3: Verification
- [x] [T010] [VERIFY] Chạy `mvnw.cmd test` (Backend) và `lint + test + build` (Frontend), đánh dấu `[x]` toàn bộ task
