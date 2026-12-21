# Feature Specification: Thiết Kế Lại Bảng Điều Khiển Nhân Viên (Staff Operations Dashboard)

**Feature Branch**: `043-staff-dashboard-redesign`  
**Created**: 2026-12-16  
**Status**: Draft (Pending Review Gate)  
**Scope**: Frontend-only (`velaro-frontend/src/`) — Không thay đổi Backend, Database, DTO hay phân quyền API hiện có.

---

## 1. Tổng Quan & Chuẩn Hóa Yêu Cầu (Auto-Paraphrase)

### Mục tiêu nghiệp vụ
Nâng cấp toàn diện giao diện làm việc của vai trò **Nhân viên (`STAFF`)** từ một file đơn lẻ (`StaffDashboard`) đặt trong `MainLayout` (Navbar mua hàng + Footer công khai) thành một **Không gian Tác nghiệp Chuyên biệt (`StaffLayout`)** đồng bộ ngôn ngữ thiết kế **Quiet Luxury** của hệ thống **Velaro Manager** (`#FBF9F5` / `#111111`, accent vàng đồng `#A77D45` / `#CCA43B`, hỗ trợ Light & Dark mode), nhưng được tối ưu theo tư duy **Queue-first (Ưu tiên tốc độ xử lý hàng đợi)** cho nhân viên bán hàng & vận hành.

### Phạm vi đã chốt với người dùng
1. **Phạm vi màn hình**: Trọn bộ 4 màn hình tác nghiệp cốt lõi:
   - **Tổng quan ca làm** (`/staff/dashboard`)
   - **Xử lý Đơn hàng** (`/staff/orders`)
   - **Hỗ trợ khách hàng** (`/staff/support`)
   - **Đổi / Trả hàng** (`/staff/returns`)
   *(Không bổ sung tab Tồn kho; không thay đổi Backend).*
2. **Điều hướng Mobile (`< lg`)**: Sử dụng **Bottom Tab Bar cố định dưới đáy màn hình** (4 mục kèm badge đếm việc cần xử lý để thao tác 1 tay) **kết hợp** nút menu trên Topbar mở **Slide-over Sidebar Drawer**.
3. **Hiển thị chi tiết Đơn hàng & Trả hàng**: Sử dụng **Slide-over Drawer trượt từ bên phải** trên Desktop (giữ nguyên độ rộng bảng, không co hẹp giao diện) và **Full-screen / Bottom Sheet** với thanh hành động dính đáy trên Mobile.
4. **Tiện ích tăng tốc thao tác**: Bổ sung **nút xử lý nhanh 1 chạm** ngay trên từng dòng bảng (Desktop) và từng thẻ đơn hàng (Mobile) — cụ thể `Xác nhận` (cho đơn `pending` / `paid`) và `Đẩy GHN` (cho đơn `confirmed` / `processing` chưa có mã vận đơn). *(Không bao gồm Packing Checklist, Quick Replies hay Ctrl+K).*

---

## 2. Vấn Đề Ở Giao Diện Hiện Tại

1. **Dùng chung `MainLayout` bán hàng**: Navbar công khai, ô tìm sản phẩm và Footer chiếm diện tích, gây xao nhãng và thiếu đồng bộ với không gian quản trị của `ManagerLayout`.
2. **Thiếu màn hình Tổng quan ca làm**: Vào `/staff/dashboard` hiển thị thẳng bảng 208 đơn hàng; 5 thẻ KPI phía trên là thẻ tĩnh, không bấm lọc nhanh và chưa tách riêng nhóm **Chờ đẩy GHN**.
3. **Thao tác lặp lại tốn nhiều bước**: Muốn xác nhận đơn hoặc giao cho GHN phải click dòng → chờ tải panel phải → cuộn xuống mới bấm được nút; bảng thiếu cột thông tin khách hàng.
4. **Vỡ bố cục trên Mobile**: Cả 3 tab đều dùng `flex gap-4` + panel `w-80` cố định bên phải làm bảng bị co nát hoặc tràn ngang; khung chat Hỗ trợ không chuyển màn hình trên điện thoại.
5. **Hộp thoại thô & vi phạm chuẩn kiến trúc Frontend**: Còn dùng `window.prompt()` để nhập lý do từ chối trả hàng, `alert()` khi báo lỗi, chưa có modal xác nhận khi hủy đơn, còn lựa chọn MoMo trong bộ lọc thanh toán (đã gỡ bỏ theo Hiến pháp dự án), và nhiều lời gọi `fetch()` thô nằm rải rác trong `src/pages/staff/Dashboard.jsx` (1.710 dòng) thay vì đi qua `src/services/api.js` và `API_ENDPOINTS`.

---

## 3. User Stories & Acceptance Criteria

### US1 — Không Gian Làm Việc Nhân Viên (`StaffLayout`) & Điều Hướng Mobile 1 Tay (Priority: P1)
Là **Nhân viên**, tôi muốn mở trang nhân viên trong một không gian làm việc riêng biệt có Sidebar, Topbar đồng bộ với Velaro Manager và thanh điều hướng đáy trên điện thoại để thao tác nhanh, không bị lẫn thanh mua hàng của khách.

**Acceptance Criteria**:
- Các route `/staff/dashboard`, `/staff/orders`, `/staff/support`, `/staff/returns` sử dụng `StaffLayout` (bỏ Navbar và Footer của `MainLayout`), giữ nguyên RBAC (`ROLES.STAFF` cho dashboard/orders/returns; `ROLES.STAFF`, `ROLES.MANAGER`, `ROLES.ADMIN` cho `/staff/support`).
- **Desktop (`>= lg`)**: Sidebar cố định bên trái hỗ trợ thu gọn/mở rộng (lưu trạng thái vào `localStorage`), hiển thị logo Velaro + huy hiệu `STAFF`, 4 mục điều hướng kèm badge số lượng việc cần xử lý theo thời gian thực (`pendingOrders + readyToShipOrders`, `openTickets`, `pendingReturns`), link `"Xem cửa hàng"`.
- **Sticky Topbar**: Nút mở Sidebar Drawer trên `< lg`, breadcrumb động (`Tác nghiệp / <Tên mục>`), nút chuyển Light/Dark mode (`ThemeContext`), `<NotificationBell />`, và menu tài khoản (`AuthContext`) có chức năng đăng xuất.
- **Mobile (`< lg`)**: Thanh **Bottom Tab Bar** cố định dưới đáy màn hình gồm 4 mục (`Tổng quan`, `Đơn hàng`, `Hỗ trợ`, `Trả hàng`) với badge đếm màu đỏ, vùng chạm tối thiểu `44px`, và chừa khoảng đệm đáy (`pb-20 lg:pb-6`) cho nội dung chính không bị che khuất.

---

### US2 — Màn Hình Tổng Quan Ca Làm (`/staff/dashboard`) (Priority: P1)
Là **Nhân viên**, khi bắt đầu ca làm việc, tôi muốn nhìn thấy ngay toàn bộ đầu việc gấp và bấm vào từng khối để nhảy thẳng sang hàng đợi cần xử lý.

**Acceptance Criteria**:
- Header hiển thị tiêu đề `"Tổng quan ca làm"`, thời điểm cập nhật gần nhất và nút `"Làm mới"` đồng bộ toàn bộ dữ liệu.
- **Dải `"Cần xử lý ngay"` (ActionNeededStrip)**: Hiển thị các pill việc tồn đọng (đơn chờ xác nhận, đơn chờ đẩy GHN, ticket chưa xử lý, yêu cầu trả hàng chờ duyệt) — bấm vào từng pill sẽ điều hướng sang đúng màn hình & bộ lọc tương ứng; khi không còn việc gấp sẽ hiển thị trạng thái xanh ổn định.
- **4 thẻ KPI Tác nghiệp (Bấm được)**:
  1. `Chờ xác nhận` (`pending` / `paid`) → click mở `/staff/orders?status=pending` (hoặc lọc nhóm chờ xác nhận).
  2. `Chờ giao GHN` (`confirmed` / `processing` và chưa có `trackingCode`) → click mở `/staff/orders` ở bộ lọc chờ giao GHN.
  3. `Đang giao hàng` (`shipping`) → click mở `/staff/orders?status=shipping`.
  4. `Hỗ trợ & Trả hàng` (`OPEN` tickets + `pending` returns) → điều hướng xử lý nhanh.
- **2 khối hàng đợi ưu tiên trong ca**:
  - Khối **Đơn hàng cần xử lý gần nhất** (tối đa 5–6 đơn `pending`/`paid`/`confirmed`/`processing` chưa tracking) có sẵn nút xử lý nhanh 1 chạm (`Xác nhận` / `Đẩy GHN`) và nút xem chi tiết.
  - Khối **Yêu cầu Hỗ trợ & Trả hàng mới** hiển thị các ticket `OPEN` / chưa có nhân viên phụ trách và yêu cầu trả hàng `pending`, click để mở thẳng mục cần xử lý.

---

### US3 — Hàng Đợi Đơn Hàng, Thao Tác Nhanh 1 Chạm & Slide-over Chi Tiết (`/staff/orders`) (Priority: P1)
Là **Nhân viên**, tôi muốn lọc, tìm kiếm và xử lý đơn hàng thật nhanh bằng nút 1 chạm ngay trên danh sách hoặc xem đầy đủ chi tiết đóng gói qua Drawer trượt mà không làm co hẹp bảng.

**Acceptance Criteria**:
- **Status Tabs có số lượng trực tiếp**: `Tất cả`, `Chờ xác nhận` (`pending`), `Đã thanh toán` (`paid`), `Chờ giao GHN` (`confirmed`/`processing` chưa tracking), `Đang giao hàng` (`shipping`), `Hoàn thành` (`delivered`/`completed`), `Đã hủy` (`cancelled`) — hoặc giữ nhóm trạng thái đầy đủ kèm đếm số chính xác.
- **Bộ lọc tìm kiếm**:
  - Tìm kiếm theo mã đơn (`#VLR...`), mã tracking, tên/SĐT khách hàng, tên sản phẩm.
  - Lọc thời gian (`Tất cả`, `Hôm nay`, `Hôm qua`, `7 ngày qua`, `Tháng này`, `Tùy chọn` từ-đến), phương thức thanh toán (**chỉ gồm `VNPAY`, `SePay`, `COD` — loại bỏ MoMo**), và sắp xếp (`Mới nhất`, `Cũ nhất`, `Tổng tiền cao/thấp`).
  - Trên **Mobile (`< md`)**: Gộp bộ lọc phụ (Thời gian, Thanh toán, Sắp xếp) vào nút `"Bộ lọc"` (có badge số bộ lọc đang kích hoạt) mở **Bottom Sheet**, thanh tìm kiếm và dải status tabs trượt ngang gọn gàng.
- **Hiển thị thích ứng & Nút xử lý nhanh 1 chạm**:
  - **Desktop (`>= md`)**: Bảng `overflow-x-auto` (`min-w`) gồm: `Mã đơn & Thời gian`, `Khách hàng (Tên + SĐT)`, `Tổng tiền & PTTT`, `Trạng thái`, và **`Thao tác nhanh`**:
    - Đơn `pending` / `paid`: nút **`Xác nhận`** (1 chạm gọi API cập nhật sang `confirmed`, có spinner riêng theo dòng đang xử lý).
    - Đơn `confirmed` / `processing` chưa có `trackingCode`: nút **`Đẩy GHN`** (1 chạm gọi API tạo vận đơn GHN và toast mã vận đơn).
    - Đơn `shipping` / các trạng thái khác: nút **`Chi tiết`** mở Drawer.
  - **Mobile (`< md`)**: Chuyển sang **Order Card List** hiển thị mã đơn, badge trạng thái, tên & SĐT khách, số lượng món / PTTT / ngày tạo, tổng tiền và nút thao tác nhanh lớn dễ bấm bằng ngón cái.
- **Slide-over Detail Drawer (Desktop) / Full Sheet (Mobile)**:
  - Bấm vào dòng/thẻ đơn mở Drawer trượt từ bên phải (width ~`460px–520px` trên desktop, full-width/sheet trên mobile), đóng bằng nút `X`, phím `ESC` hoặc click nền mờ.
  - Hiển thị **Stepper tiến trình 4 bước** (`Đặt hàng → Xác nhận → Giao GHN → Hoàn tất`), thông tin khách hàng (Tên, SĐT, Địa chỉ), danh sách sản phẩm cần đóng gói (ảnh, tên, màu, size, số lượng), phí ship & tổng tiền, mã tracking GHN (nếu có).
  - Thanh hành động dính đáy (**Sticky Footer**): Thực hiện các chuyển trạng thái hợp lệ (`Xác nhận đơn & chuẩn bị hàng`, `Giao cho GHN`, `Xác nhận giao thành công` qua mock webhook như logic hiện tại) và nút `Hủy đơn` **bắt buộc mở `ConfirmModal`** xác nhận trước khi hủy.

---

### US4 — Hộp Thư Hỗ Trợ Khách Hàng Responsive (`/staff/support`) (Priority: P1)
Là **Nhân viên CSKH**, tôi muốn lọc ticket chưa ai nhận, xem lịch sử hội thoại rõ ràng trên Desktop và trả lời tin nhắn mượt mà theo luồng 2 màn hình trên điện thoại.

**Acceptance Criteria**:
- Có ô tìm kiếm ticket (theo tiêu đề, tên khách, mã đơn) và dải chip lọc nhanh (`Tất cả`, `Đang mở`, `Đang xử lý`, `Khách vãng lai`, `Đã đóng`).
- **Desktop (`>= lg`)**: Giao diện 2 cột Helpdesk cân đối (cột trái danh sách ticket có chấm màu trạng thái, badge nguồn `Liên hệ` / `Khách vãng lai`, tên khách, preview tin nhắn cuối, người phụ trách; cột phải khung hội thoại chi tiết + composer trả lời).
- **Mobile (`< lg`)**: Cơ chế **2 màn hình (Master → Detail)**:
  - Khi chưa chọn ticket: Chỉ hiển thị danh sách ticket full-width.
  - Khi chọn 1 ticket: Chuyển sang màn hình chi tiết hội thoại toàn khung với nút **`← Danh sách`** ở đầu khung, chip chuyển trạng thái (`Mở`, `Đang xử lý`, `Đóng`), danh sách tin nhắn cuộn mượt (`useChatWindow`), và khung nhập phản hồi + đính kèm ảnh dính gọn phía dưới (trên Bottom Tab Bar hoặc full-height an toàn).
- Bảo toàn nguyên vẹn: Polling ngầm mỗi 5 giây khi mở tab/ticket, deep-link `?ticketId=...` / `?ticketTitle=...` từ thông báo, upload ảnh qua `supportService.uploadImage`.

---

### US5 — Quản Lý Đổi / Trả Hàng Chuẩn Modal & Drawer (`/staff/returns`) (Priority: P1)
Là **Nhân viên**, tôi muốn xử lý các yêu cầu đổi/trả hàng theo đúng từng bước quy trình, từ chối bằng hộp thoại chuẩn thay vì `window.prompt()` và xem chi tiết mượt trên cả Mobile lẫn Desktop.

**Acceptance Criteria**:
- Có dải status tabs kèm số đếm (`Tất cả`, `Chờ duyệt`, `Đã duyệt`, `Đã từ chối`, `Đang hoàn trả`, `Đã nhận hàng`, `Hoàn trả thành công`) và ô tìm kiếm theo mã đơn / lý do.
- **Desktop (`>= md`)**: Bảng yêu cầu trả hàng gọn rõ; **Mobile (`< md`)**: Card list dễ đọc.
- Click yêu cầu mở **Slide-over Detail Drawer** (Desktop) / Full Sheet (Mobile) hiển thị **Stepper trạng thái trả hàng**, mã đơn, lý do, mô tả, danh sách sản phẩm trả, lý do từ chối (nếu bị từ chối), số tiền hoàn & mã GD hoàn (nếu có).
- Khi bấm **`Từ chối`** ở trạng thái `pending`: Mở **`ReturnRejectModal`** (có các lý do gợi ý và ô nhập lý do bắt buộc) thay thế hoàn toàn `window.prompt()`.
- Toàn bộ thông báo thành công/thất bại dùng `react-toastify` thay thế hoàn toàn `window.alert()`.

---

## 4. Functional & Technical Requirements

- **FR-001**: Xây dựng `StaffLayout`, `StaffSidebar`, `StaffTopbar`, `StaffBottomNav`, `StaffShellContext` và `staffNavigation.js` đồng bộ hệ thống design token của Velaro (`bg-primary`, `bg-secondary`, `border-borderColor`, `text-textPrimary`, `accentGold`, hỗ trợ Light/Dark).
- **FR-002**: Phân rã `velaro-frontend/src/pages/staff/Dashboard.jsx` thành các module chuyên biệt trong `velaro-frontend/src/components/staff/` (`StaffOverviewView`, `StaffOrdersView`, `StaffSupportView`, `StaffReturnsView`, `StaffSlideOver`) và hàm tiện ích thuần trong `velaro-frontend/src/utils/staffDashboardHelpers.js`.
- **FR-003**: Chuẩn hóa toàn bộ lời gọi API của Staff về Axios instance (`src/services/api.js`) và `API_ENDPOINTS` (`src/constants/apiEndpoints.js`) thông qua `orderService`, `shipmentService`, `supportService`, `returnService`; xóa bỏ toàn bộ `fetch()` thô và `localStorage.getItem("token")` thủ công trong component Staff.
- **FR-004**: Loại bỏ hoàn toàn tùy chọn thanh toán MoMo khỏi bộ lọc đơn hàng của Staff theo đúng Hiến pháp dự án (chỉ giữ `VNPAY`, `COD`, `SePay`).
- **FR-005**: Hỗ trợ nút xử lý nhanh 1 chạm trên từng đơn hàng ở Overview, Orders Table (Desktop) và Orders Card (Mobile) với cơ chế chống bấm đúp theo từng `orderId`.
- **FR-006**: Bọc hành động `Hủy đơn` bằng `ConfirmModal` và hành động `Từ chối trả hàng` bằng `ReturnRejectModal`.
- **FR-007**: Cập nhật `AppRoutes.jsx` để dùng `StaffLayout` cho nhóm `/staff/*`, giữ nguyên đường dẫn và quyền truy cập từng route (`STAFF` cho dashboard/orders/returns; `STAFF`, `MANAGER`, `ADMIN` cho `/staff/support`).

---

## 5. Edge Cases

- **Thao tác nhanh đồng thời / tránh bấm đúp**: Khi nhân viên bấm `Xác nhận` hoặc `Đẩy GHN` trên 1 dòng đơn hàng, chỉ disable các nút thao tác của chính đơn hàng đó (`busyOrderIds` / `processingOrderId`) kèm icon `Loader2`, không khóa toàn trang; nếu đang mở Drawer của đơn đó thì cập nhật đồng bộ trạng thái ngay sau khi thành công.
- **Deep-link từ Thông báo (`/staff/support?ticketId=...` hoặc `?ticketTitle=...`)**: Tự động mở đúng ticket trên cả Desktop lẫn Mobile (trên Mobile tự chuyển sang màn hình Detail thread và cho phép bấm `← Danh sách` để quay lại).
- **Lỗi mạng / 401 / 403**: Axios interceptor ở `api.js` xử lý chuẩn xác, đồng thời hiển thị `toast.error` thân thiện và trạng thái empty/retry rõ ràng nếu tải dữ liệu thất bại.
- **Trình duyệt Mobile kích thước nhỏ (`375px`)**: Không phát sinh thanh cuộn ngang ở cấp độ trang (`overflow-x-hidden` trên wrapper nội dung), Bottom Tab Bar luôn rõ chữ và không che mất phần phân trang hoặc nút gửi phản hồi chat.

---

## 6. Measurable Success Criteria

- **SC-001**: 100% route `/staff/*` chạy trong `StaffLayout` mới (không còn Navbar mua hàng / Footer công khai) và giữ nguyên đúng ma trận phân quyền tại `AppRoutes.jsx`.
- **SC-002**: 0 lần xuất hiện `fetch(...)` trực tiếp, `window.prompt(...)`, `window.alert(...)` hoặc chuỗi `momo` trong mã nguồn Staff Dashboard mới.
- **SC-003**: Toàn bộ 4 màn hình (`Tổng quan`, `Đơn hàng`, `Hỗ trợ`, `Trả hàng`) hiển thị sạch sẽ, không vỡ chữ, không tràn ngang ở viewport Mobile (`375px–440px`), Tablet (`768px`) và Desktop (`>= 1280px`) ở cả Light mode lẫn Dark mode.
- **SC-004**: `npm --prefix velaro-frontend run lint` (`0 errors`), `npm --prefix velaro-frontend test` (bao gồm unit test cho `staffDashboardHelpers`), và `npm --prefix velaro-frontend run build` đạt exit code `0`.
