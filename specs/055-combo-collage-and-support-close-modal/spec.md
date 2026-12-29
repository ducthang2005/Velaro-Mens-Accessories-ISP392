# Feature Specification: Ảnh ghép Bento Collage cho Combo & Modal đóng yêu cầu hỗ trợ

**Feature Branch**: `055-combo-collage-and-support-close-modal`  
**Created**: 2026-12-28  
**Status**: Draft (Awaiting Review Gate)  
**Input**: User request kèm 2 ảnh màn hình:
1. Ảnh 1 (Combo): *"ảnh cover primary đại diện cho các combo đang đều giống nhau nên tui muốn bạn lấy ảnh các product trong combo đó ghép lại vs nhau theo 1 ảnh hiện đại đẹp mắt chúng với nhau thành ảnh primary cho combo đó"*
2. Ảnh 2 (Support Chat): *"nút kết thúc và đóng yêu cầu thì hiện thị nút cho dễ thấy 1 chút và khi hỏi confirm thì hỏi thông báo ra giữa màn hình chứ đừng để hiển thị thông báo theo kiểu classic như vậy"*

## Root Causes Identified

1. **Combo dùng chung 1 ảnh cover**: Cả 3 combo hiện có trong DB đều đang dùng chung 1 `imageUrl` (ảnh vest Unsplash giống hệt nhau), trong khi toàn bộ 9 sản phẩm bên trong (Combo 1: 2 sản phẩm; Combo 2: 3 sản phẩm; Combo 3: 4 sản phẩm) đều đã có ảnh riêng trong bảng `ProductImage`. API `/api/combos` hiện chưa trả kèm danh sách ảnh sản phẩm (`itemImages`), và `ComboDetail.jsx` đang đọc `thumb?.imageUrl` dù `/api/products/{id}/images` trả về mảng chuỗi URL (`List<String>`).
2. **Nút đóng yêu cầu mờ nhạt & popup trình duyệt classic**: Trong `MySupportTickets.jsx`, nút `Kết thúc & đóng yêu cầu` chỉ là text link nhỏ thiếu nổi bật, và hàm `closeTicket()` đang gọi `window.confirm(...)` (hiển thị popup gốc `localhost:3000 cho biết`) cùng vài chỗ `alert(...)` classic thay vì modal căn giữa hiện đại (`ConfirmModal`) và `toast`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ảnh primary ghép Bento Collage cho từng Combo (Priority: P1)

Là khách hàng xem Trang chủ (`ComboSection`), trang `/combos` (`ComboPage`) và chi tiết combo (`ComboDetail`), tôi muốn ảnh bìa chính của mỗi combo là ảnh ghép hiện đại từ chính các sản phẩm bên trong combo đó để nhận diện ngay các món trong set mà không bị trùng lặp.

**Why this priority**: Sửa trực tiếp lỗi thẩm mỹ/nhận diện ở ảnh 1.

**Independent Test**: Mở Trang chủ (mục Combo), `/combos`, và vào từng `/combos/:slug`. Xác nhận 3 combo hiển thị 3 bố cục ảnh ghép riêng biệt đúng với sản phẩm trong từng combo (2 món: chia đôi đối xứng; 3 món: Bento 1 lớn + 2 nhỏ; 4+ món: lưới 2×2 kèm `+N` nếu nhiều hơn 4).

**Acceptance Scenarios**:

1. **Given** combo có 2 sản phẩm (VD: Combo Cổ điển - Lịch lãm), **When** hiển thị, **Then** ảnh primary chia đôi 50/50 theo 2 sản phẩm.
2. **Given** combo có 3 sản phẩm (VD: Combo Công sở - Văn phòng), **When** hiển thị, **Then** ảnh primary dạng Bento (1 lớn bên trái + 2 nhỏ chồng bên phải).
3. **Given** combo có 4+ sản phẩm (VD: Combo Năng động - Trẻ trung), **When** hiển thị, **Then** ảnh primary dạng lưới 2×2 (và hiện overlay `+N` ở ô thứ 4 nếu có nhiều hơn 4 món).
4. **Given** combo chưa có ảnh sản phẩm nào, **When** hiển thị, **Then** fallback về `combo.imageUrl` / ảnh mặc định mà không vỡ bố cục.

---

### User Story 2 - Nút "Kết thúc & đóng yêu cầu" nổi bật & Modal xác nhận giữa màn hình (Priority: P1)

Là khách hàng trong khung chat hỗ trợ (`/customer/support`), tôi muốn nút `Kết thúc & đóng yêu cầu` hiển thị rõ ràng dạng nút bấm dễ thấy, và khi bấm sẽ mở modal xác nhận hiện đại căn giữa màn hình (không còn popup `localhost:3000 cho biết` hay `alert()` classic).

**Why this priority**: Sửa trực tiếp vấn đề UX ở ảnh 2.

**Independent Test**: Mở một ticket chưa đóng tại `/customer/support`, bấm nút `Kết thúc & đóng yêu cầu`, xác nhận `ConfirmModal` hiện căn giữa màn hình với nền mờ backdrop, bấm `Hủy` đóng modal không đổi trạng thái, bấm xác nhận đóng ticket thành công và hiện toast thông báo.

**Acceptance Scenarios**:

1. **Given** ticket đang ở trạng thái `OPEN` hoặc `IN_PROGRESS`, **When** xem thanh composer, **Then** nút `Kết thúc & đóng yêu cầu` hiển thị rõ dạng button có icon, viền và nền mềm nổi bật (cả Light & Dark Mode).
2. **Given** người dùng bấm `Kết thúc & đóng yêu cầu`, **When** xác nhận, **Then** hiển thị `ConfirmModal` căn giữa màn hình thay cho `window.confirm(...)`; đóng được bằng nút `Hủy` hoặc click backdrop.
3. **Given** xảy ra lỗi/thành công khi đóng hoặc gửi tin nhắn, **When** phản hồi, **Then** hiển thị `toast` thay cho `window.alert(...)`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (Backend batch `itemImages`)**: Bổ sung `@Transient private List<String> itemImages` vào `Combo.java`, thêm `findByCombo_ComboIdIn(List<Integer> comboIds)` vào `ComboItemRepository.java`, và nạp `itemImages` theo **batch (tối đa 2 query, không N+1)** từ `ProductImage` (ưu tiên `isThumbnail = true`, fallback ảnh đầu tiên hoặc `product.imageUrl`) trong `ComboServiceImpl` (`getActiveCombos`, `getAllCombos`, `getComboById`). Không đổi DB schema.
- **FR-002 (Frontend `ComboCollageImage.jsx`)**: Tạo component tái sử dụng `velaro-frontend/src/components/common/ComboCollageImage.jsx` nhận `images`, `fallbackImage`, `alt`, `className` ghép ảnh theo bố cục Bento: 1 ảnh (full), 2 ảnh (50/50), 3 ảnh (Bento 7/5), 4+ ảnh (lưới 2×2 kèm `+N` nếu > 4), có rãnh tách mảnh sắc nét, hiệu ứng zoom mượt từng ô khi hover và lớp phủ gradient nhẹ phía trên để badge luôn rõ chữ.
- **FR-003 (Tích hợp Combo UI)**: Áp dụng `ComboCollageImage` làm ảnh primary tại `ComboSection.jsx`, `ComboPage.jsx` và `ComboDetail.jsx` (slot đầu tiên trong gallery là ảnh ghép tổng thể, các thumbnail sau là ảnh từng sản phẩm; đồng thời sửa lỗi đọc URL chuỗi từ `/api/products/{id}/images`).
- **FR-004 (Nút Đóng yêu cầu rõ nét)**: Trong `MySupportTickets.jsx`, nâng cấp `Kết thúc & đóng yêu cầu` thành nút rõ ràng có icon, nền mềm + viền rose tương phản tốt cả Light & Dark Mode.
- **FR-005 (ConfirmModal giữa màn hình & bỏ popup classic)**: Thay `window.confirm(...)` trong `closeTicket()` bằng `ConfirmModal` căn giữa màn hình; thay các `alert(...)` còn sót trong `MySupportTickets.jsx` bằng `toast.error(...)` / `toast.success(...)`; tinh chỉnh `ConfirmModal.jsx` (bo góc `rounded-2xl`, `bg-primary`, hỗ trợ đóng khi click backdrop, `confirmVariant`, `disabled`/`loading`).
- **FR-006**: Tuân thủ quy tắc Typography tiếng Việt (`text-balance`, `text-pretty`, `whitespace-nowrap`, `\u00A0`).

### Key Files

- **Backend**: `Combo.java`, `ComboItemRepository.java`, `ComboServiceImpl.java`
- **Frontend**: `ComboCollageImage.jsx` *(mới)*, `ComboSection.jsx`, `ComboPage.jsx`, `ComboDetail.jsx`, `ConfirmModal.jsx`, `MySupportTickets.jsx`

## Success Criteria *(mandatory)*

- **SC-001**: Tất cả các combo trên Trang chủ, `/combos` và `/combos/:slug` đều hiển thị ảnh ghép riêng biệt từ chính sản phẩm trong combo (2/3/4 món đúng bố cục Bento tương ứng), không còn trùng 1 ảnh vest.
- **SC-002**: API `/api/combos` trả về `itemImages` bằng truy vấn batch (không phát sinh N+1 query).
- **SC-003**: Nút `Kết thúc & đóng yêu cầu` nổi bật dễ thấy; bấm vào hiện `ConfirmModal` căn giữa màn hình, không còn `window.confirm` hay `window.alert` trong `MySupportTickets.jsx`.
- **SC-004**: `mvnw.cmd test-compile` (Backend) và `npm run build` (Frontend) đều PASS.
