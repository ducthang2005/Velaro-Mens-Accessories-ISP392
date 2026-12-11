# Feature Specification: Customer Order Status Filter Tabs & Order Lifecycle Timeline

**Feature Branch**: `024-order-status-filter-and-timeline`
**Created**: 2026-12-11
**Status**: Pending Review Gate

## Overview
Hiện tại trang **Lịch sử Đơn hàng** (`OrderPage.jsx`) chỉ liệt kê toàn bộ đơn hàng dạng bảng/card phẳng không có thanh tab lọc theo trạng thái và không có ô tìm kiếm nhanh; đồng thời trang **Chi tiết Đơn hàng** (`OrderDetail.jsx`) chỉ hiển thị một badge trạng thái hiện tại, chưa thể hiện hành trình (timeline) các mốc trạng thái mà đơn hàng đã đi qua kèm thời gian cụ thể.

Cần:
1. Thêm thanh tab lọc theo **đúng các trạng thái thực tế của hệ thống Velaro** (kèm bộ đếm số đơn trên mỗi tab) và ô tìm kiếm nhanh theo mã đơn / tên sản phẩm ở `OrderPage.jsx`.
2. Xây dựng **Audit Log lịch sử trạng thái đơn hàng (`OrderStatusHistory`)** ở Backend và hiển thị **Timeline hành trình đơn hàng** (Stepper ngang 5 bước + rẽ nhánh Hủy/Thất bại/Trả hàng + chi tiết nhật ký từng mốc giờ + nút hành động nhanh) ở `OrderDetail.jsx`.

## User Stories

### US1 — Filter & Search Customer Order History by Real Velaro Statuses
- **Là** Customer, **tôi muốn** lọc nhanh danh sách đơn hàng theo từng nhóm trạng thái thực tế của Velaro và tìm theo mã đơn / tên sản phẩm, **để** theo dõi đơn hàng dễ dàng thay vì phải dò từng trang.
- **Acceptance Criteria**:
  1. Thanh tab lọc ở `OrderPage.jsx` hỗ trợ đầy đủ 8 nhóm phản ánh đúng vòng đời đơn hàng Velaro:
     - `Tất cả` (`all`)
     - `Chờ xử lý` (`pending` — gồm COD chờ xác nhận & Online chờ thanh toán)
     - `Đã thanh toán` (`paid`)
     - `Đang chuẩn bị` (`confirmed`, `processing`)
     - `Đang giao` (`shipping`)
     - `Hoàn thành` (`delivered`, `completed`)
     - `Đã hủy` (`cancelled`, `failed`)
     - `Trả hàng / Hoàn tiền` (`returning`, `returned`)
  2. Mỗi tab hiển thị số lượng đơn tương ứng; hỗ trợ cuộn ngang mượt trên màn hình nhỏ (mobile).
  3. Có thanh tìm kiếm theo `orderCode` (VD: `VLR-...`) hoặc tên sản phẩm trong đơn (`items[].productName`).
  4. Khi đổi tab lọc hoặc nhập từ khóa tìm kiếm, phân trang tự reset về trang 1; nếu không có đơn phù hợp hiển thị trạng thái rỗng rõ ràng theo tab hiện tại.

### US2 — Persistent Order Status Audit History (Backend)
- **Là** hệ thống Velaro, **tôi muốn** lưu vết mọi lần chuyển trạng thái đơn hàng kèm thời gian chính xác, tác nhân và ghi chú, **để** hiển thị timeline minh bạch cho khách hàng ở mọi trạng thái.
- **Acceptance Criteria**:
  1. Tạo bảng `"OrderStatusHistory"` qua Flyway migration `V6__order_status_history.sql`, tương thích PostgreSQL và H2 (`ddl-auto=validate`).
  2. Tự động ghi nhận lịch sử tại tất cả các điểm chuyển trạng thái: tạo đơn (`pending`), thanh toán VNPay/MoMo/SePay (`paid`/`failed`), xác nhận/cập nhật trạng thái (`confirmed`, `processing`, `shipping`, `delivered`, `completed`), gán mã vận đơn GHN (`shipping`), khách/quản lý/scheduler hủy đơn (`cancelled`), và luồng trả hàng/hoàn tiền (`returning`, `returned`).
  3. `GET /api/orders/{id}` (`OrderDetailResponse`) trả thêm mảng `timeline` sắp xếp tăng dần theo thời gian; với các đơn hàng cũ đã tạo trước khi có bảng `"OrderStatusHistory"`, backend tự tổng hợp fallback timeline từ `Order.createdAt`, `Payment.paidAt`, `Shipment.shippedAt`, `Shipment.deliveredAt`, `ReturnRequest`, và `Order.updatedAt`.

### US3 — Order Lifecycle Timeline UI on Order Detail
- **Là** Customer, **tôi muốn** xem thanh tiến trình trực quan các bước đơn hàng đã trải qua kèm mốc thời gian ngay đầu trang `OrderDetail.jsx`, **để** biết rõ đơn đang ở giai đoạn nào và từng thay đổi vào lúc mấy giờ.
- **Acceptance Criteria**:
  1. Luồng tiêu chuẩn hiển thị Stepper ngang 5 bước (responsive chuyển dọc gọn trên mobile):
     - `Đơn hàng đã đặt` → `Đã thanh toán / Đã xác nhận` → `Đã giao cho ĐVVC` → `Đã nhận được hàng` → `Đánh giá`
     - Các bước đã đi qua được tô nổi bật (màu vàng đồng/xanh theo theme Velaro) kèm mốc thời gian `HH:mm DD/MM/YYYY`; bước chưa tới ở trạng thái nhạt.
  2. Luồng ngoại lệ hiển thị rõ ràng:
     - Đơn `cancelled` / `failed`: hiển thị các bước đã hoàn tất trước khi dừng + bước kết thúc màu đỏ (`Đã hủy` / `Thanh toán thất bại`) kèm thời gian & ghi chú.
     - Đơn `returning` / `returned`: hiển thị nối tiếp nhánh `Đang hoàn trả` → `Hoàn trả thành công`.
  3. Bên dưới stepper có khu vực nhật ký chi tiết các mốc cập nhật (có thể thu gọn/mở rộng) và các nút thao tác nhanh phù hợp trạng thái (`Đánh giá sản phẩm`, `Theo dõi vận đơn` mở `TrackingModal`, `Yêu cầu trả hàng`, `Liên hệ hỗ trợ`).

## Functional Requirements
- **FR-01**: Không breaking-change các API hiện có; chỉ bổ sung field `timeline` vào `OrderDetailResponse` (không expose Entity JPA).
- **FR-02**: Dùng chung một bảng constant trạng thái (`velaro-frontend/src/constants/orderStatus.js`) giữa `OrderPage.jsx` và `OrderDetail.jsx`.
- **FR-03**: Hỗ trợ cả Light mode và Dark mode của Velaro.

## Success Criteria
- **SC-01**: Backend `mvnw.cmd -f velaro-backend/velaro-backend/pom.xml -B test` pass (bao gồm `FlywayMigrationTest` kiểm tra migration `V6` và unit test cho `OrderStatusHistoryService`).
- **SC-02**: Frontend `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` pass (exit code 0).
