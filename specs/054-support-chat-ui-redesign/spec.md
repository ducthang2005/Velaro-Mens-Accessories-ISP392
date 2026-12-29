# Feature Specification: Thiết kế lại UI Khung chat & Sidebar Yêu cầu hỗ trợ

**Feature Branch**: `054-support-chat-ui-redesign`  
**Created**: 2026-12-28  
**Status**: Draft (Awaiting Review Gate)  
**Input**: User request: *"bạn sửa lại windows chat, và chat bên sidebar cho đẹp đẹp hiện đại 1 chút được k, có thể cho tôi ảnh demo UI bạn làm trước khi implement"* (kèm ảnh màn hình `/customer/support`).

## Problems Observed from Current UI

1. **Sidebar thiếu cấu trúc & lệch chiều cao**: `self-start` khiến cột danh sách hội thoại lơ lửng không bằng chiều cao khung chat; thiếu tiêu đề/đếm số lượng, ô tìm kiếm nhanh và bộ lọc trạng thái; thẻ đang chọn thiếu điểm nhấn; badge `Đang xử lý` (`text-yellow-400`) mờ và khó đọc trên nền kem sáng.
2. **Cửa sổ chat đơn điệu**: Header thiếu ngữ cảnh **Velaro Support**; khối `Mô tả chi tiết` chiếm diện tích nền đặc cồng kềnh; bong bóng tin nhắn dồn tên + nội dung + ngày giờ vào một hộp vuông thiếu avatar và thiếu mốc phân cách ngày; thanh nhập tin nhắn tách rời 3 khối thô kệch.
3. **Empty state & modal tạo ticket chưa hoàn thiện**: Trạng thái chưa chọn hội thoại trống trải; modal tạo ticket còn nhãn tiếng Anh sót lại (`"Create ticket"`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sidebar hội thoại hiện đại, đồng bộ chiều cao (Priority: P1)

Là khách hàng (Buyer), tôi muốn danh sách các cuộc trò chuyện ở Sidebar có chiều cao đồng nhất với khung chat, dễ tìm kiếm/lọc theo trạng thái và phân biệt rõ hội thoại đang mở.

**Why this priority**: Trực tiếp giải quyết phản ánh về *"chat bên sidebar"* và khắc phục badge trạng thái khó đọc.

**Independent Test**: Mở `/customer/support`, kiểm tra sidebar cao bằng khung chat trên desktop, thử gõ từ khóa tìm kiếm và bấm các chip lọc (`Tất cả`, `Đang mở`, `Đang xử lý`, `Đã đóng`), chọn chuyển giữa các ticket và xóa đoạn chat đã đóng.

**Acceptance Scenarios**:

1. **Given** người dùng có danh sách ticket, **When** xem trên desktop, **Then** Sidebar và Chat Window nằm chung trong khung inbox 2 cột cao bằng nhau (`md:h-[76vh]`, `min-h-[560px]`).
2. **Given** người dùng nhập từ khóa hoặc chọn chip trạng thái, **When** danh sách lọc lại client-side, **Then** chỉ hiển thị các hội thoại khớp tiêu đề/preview/mã đơn và trạng thái tương ứng.
3. **Given** ticket ở trạng thái `OPEN`, `IN_PROGRESS`, hoặc `CLOSED`, **When** hiển thị trên Light Mode hoặc Dark Mode, **Then** badge có chấm tròn và độ tương phản văn bản rõ ràng.

---

### User Story 2 - Cửa sổ chat hiện đại & thanh soạn tin hợp nhất (Priority: P1)

Là khách hàng, tôi muốn khung chat rõ ràng, có avatar Velaro Support, phân tách ngày/giờ gọn gàng, phần mô tả ban đầu không chiếm chỗ và khung nhập tin hiện đại.

**Why this priority**: Trực tiếp giải quyết phản ánh về *"windows chat"*.

**Independent Test**: Mở một ticket có nhiều tin nhắn và ảnh đính kèm, kiểm tra thanh `Mô tả ban đầu` thu gọn/mở rộng được, tin nhắn nhóm theo ngày `DD/MM/YYYY`, gửi tin mới bằng `Enter` / xuống dòng bằng `Shift + Enter`, gửi ảnh và đóng ticket.

**Acceptance Scenarios**:

1. **Given** ticket có `detail.content`, **When** mở hội thoại, **Then** dải `Mô tả ban đầu` mặc định thu gọn 1 dòng và bấm vào sẽ mở rộng đầy đủ nội dung (kèm ảnh đính kèm nếu có).
2. **Given** thread có tin nhắn từ nhiều ngày, **When** render danh sách tin nhắn, **Then** có mốc phân cách ngày (`DD/MM/YYYY`), avatar Velaro Support bên trái cho tin nhân viên, bong bóng `rounded-2xl` gọn và giờ `HH:mm` đặt bên ngoài dưới bong bóng.
3. **Given** ticket chưa đóng, **When** xem composer, **Then** thấy 1 khung bo góc hợp nhất gồm nút đính kèm ảnh, ô nhập tin nhắn, nút `Gửi` có icon, dòng gợi ý phím tắt và nút `Kết thúc & đóng yêu cầu`.

---

### User Story 3 - Mobile UX, Empty State & đồng bộ Modal tạo yêu cầu (Priority: P2)

Là khách hàng, tôi muốn trải nghiệm gọn trên mobile (có nút quay lại danh sách), Empty State rõ ràng có nút tạo yêu cầu nhanh và modal tạo ticket đồng bộ tiếng Việt.

**Why this priority**: Hoàn thiện tính nhất quán trên mọi kích thước màn hình và xóa chuỗi tiếng Anh sót lại.

**Independent Test**: Chưa chọn ticket nào → thấy Empty State với nút tạo yêu cầu; mở modal tạo ticket → thấy nút `Gửi yêu cầu` (không còn `"Create ticket"`); thu nhỏ xuống mobile → thấy nút `← Danh sách` quay lại sidebar khi đang xem chat.

---

### Edge Cases

- Ticket chưa có tin nhắn nào hoặc chỉ có `detail.content`: thread vẫn hiển thị gọn không lỗi, mô tả ban đầu mở rộng được.
- Lọc/tìm kiếm không ra kết quả: hiển thị thông báo thân thiện trong sidebar kèm nút xóa bộ lọc (hoặc text gợi ý).
- Tin nhắn đang gửi hoặc đang tải ảnh: giữ nguyên disable state & label trạng thái trên nút `Gửi`.
- Điều hướng từ thông báo qua `?ticketId=` hoặc `?ticketTitle=`: vẫn tự mở đúng đoạn chat như cũ.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hợp nhất Sidebar và Chat Window trong khung inbox 2 cột cao bằng nhau (`md:h-[76vh] min-h-[560px]`), hỗ trợ cả Light Mode & Dark Mode qua CSS tokens của Velaro.
- **FR-002**: Sidebar bổ sung tìm kiếm theo tiêu đề / preview / mã đơn và lọc trạng thái (`ALL`, `OPEN`, `IN_PROGRESS`, `CLOSED`) hoàn toàn client-side, không đổi API.
- **FR-003**: Nâng cấp màu badge trạng thái đạt chuẩn tương phản trên cả nền sáng & tối (`OPEN`: rose-600/400, `IN_PROGRESS`: amber-700/300, `CLOSED`: textSecondary) kèm chấm tròn nhỏ.
- **FR-004**: Khung `Mô tả ban đầu` thu gọn mặc định 1 dòng có thể bấm mở rộng để xem full nội dung và ảnh đính kèm của ticket.
- **FR-005**: Tin nhắn nhóm tự động theo ngày (`DD/MM/YYYY`), hiển thị avatar Velaro Support bên trái, bong bóng bo `rounded-2xl` tinh gọn, hiển thị giờ `HH:mm` bên dưới bong bóng, giữ nguyên `useChatWindow` pagination (`Xem tin nhắn cũ hơn`), polling 5s, gửi ảnh và auto-scroll.
- **FR-006**: Thanh composer hợp nhất 1 khung `rounded-2xl` gồm nút đính kèm ảnh (`ImagePlus`), textarea hỗ trợ `Enter` gửi / `Shift+Enter` xuống dòng, preview ảnh đính kèm, nút `Gửi` (`Send`), và hàng tiện ích bên dưới (`Enter để gửi · Shift + Enter xuống dòng` + `Kết thúc & đóng yêu cầu`). Chỉ hiển thị nút đính kèm ảnh (khớp khả năng Backend).
- **FR-007**: Đồng bộ modal tạo ticket mới (sửa `"Create ticket"` → `"Gửi yêu cầu"`), thêm điều hướng quay lại danh sách trên mobile (`ArrowLeft`), và tuân thủ Typography tiếng Việt (`text-balance`, `text-pretty`, `whitespace-nowrap`, `\u00A0`).

### Key Files

- `velaro-frontend/src/pages/customer/MySupportTickets.jsx`: Toàn bộ UI & logic trang Yêu cầu hỗ trợ khách hàng.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sidebar và Chat Window khớp thiết kế demo đã duyệt, tương phản rõ ràng trên cả Light & Dark Mode.
- **SC-002**: Toàn bộ luồng nghiệp vụ hiện có (tải danh sách, mở từ `?ticketId=`, polling 5s, `useChatWindow` xem tin cũ, gửi tin nhắn/ảnh, đóng ticket, xóa 1 ticket / xóa tất cả đã đóng, tạo ticket mới) hoạt động không lỗi hồi quy.
- **SC-003**: Không còn chuỗi tiếng Anh `"Create ticket"` và không rớt chữ lẻ tiếng Việt.
- **SC-004**: `npm run build` trong `velaro-frontend` PASS không lỗi.
