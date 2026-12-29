# Implementation Plan: Thiết kế lại UI Khung chat & Sidebar Yêu cầu hỗ trợ

**Branch**: `054-support-chat-ui-redesign` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Thiết kế lại toàn diện giao diện trang **Yêu cầu hỗ trợ của tôi** (`/customer/support`) thành một khung Inbox 2 cột đồng nhất hiện đại theo đúng ngôn ngữ thiết kế luxury gold/ivory & dark mode của Velaro. Áp dụng kỷ luật **Ponytail**: chỉ chỉnh sửa **1 file duy nhất** (`MySupportTickets.jsx`), tái sử dụng toàn bộ `lucide-react`, `ConfirmModal`, `supportService`, `useChatWindow`, `VelaroLoader` — **0** dependency mới, **0** thay đổi Backend/API.

## Technical Context

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, `lucide-react` (`velaro-frontend`)
- **Theme Tokens**: `bg-primary`, `bg-secondary`, `bg-tertiary`, `text-textPrimary`, `text-textSecondary`, `text-textMuted`, `border-borderColor`, `accentGold`, `accentHover`
- **Existing Logic Preserved**: API `/api/support/tickets/*`, `?ticketId=` / `?ticketTitle=` auto-open, `location.state.openCreate`, polling 5s, `useChatWindow` (pagination tin cũ + scroll), `supportService.uploadImage` / `deleteMyTicket` / `deleteClosedTickets`, `ConfirmModal`.

## Design Changes (1 File: `velaro-frontend/src/pages/customer/MySupportTickets.jsx`)

1. **Helper thuần trong file**:
   - `statusInfo(status)`: badge tương phản cao cho cả Light Mode & Dark Mode kèm màu chấm tròn (`dot`) và tông icon (`iconBg`):
     - `OPEN`: rose (`bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25`, dot `bg-rose-500`)
     - `IN_PROGRESS`: amber (`bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30`, dot `bg-amber-500`)
     - `CLOSED`: neutral (`bg-tertiary text-textSecondary border-borderColor`, dot `bg-textMuted`)
   - `formatShortDateTime(dt)` → `HH:mm · DD/MM` (gọn trên thẻ sidebar)
   - `formatTimeOnly(dt)` → `HH:mm` (dưới bong bóng chat)
   - `formatDayLabel(dt)` → `DD/MM/YYYY` (mốc phân cách ngày trong thread)
   - Client-side filter state: `searchQuery`, `statusFilter` (`"ALL" | "OPEN" | "IN_PROGRESS" | "CLOSED"`), `expandedContext` (thu gọn/mở rộng mô tả ban đầu).

2. **Page Header (`max-w-6xl mx-auto`)**:
   - Eyebrow `TRUNG TÂM HỖ TRỢ`, heading `font-luxury` *"Yêu cầu hỗ trợ của tôi"* (`text-balance`), subtitle (`text-pretty`).
   - Nút `+ Yêu cầu mới` dùng icon `Plus` (`bg-accentGold text-black hover:bg-accentHover hover:text-white`, `whitespace-nowrap`).

3. **Unified Inbox Shell (`rounded-2xl border border-borderColor bg-primary shadow-sm overflow-hidden flex flex-col md:flex-row md:h-[76vh] md:min-h-[560px]`)**:
   - **Sidebar (`w-full md:w-80 lg:w-[340px] border-b md:border-b-0 md:border-r border-borderColor flex flex-col`)**:
     - Header *"Hội thoại"* + count pill, ô tìm kiếm (`Search` icon) và filter pills (`Tất cả`, `Đang mở`, `Đang xử lý`, `Đã đóng`).
     - Danh sách cuộn `flex-1 overflow-y-auto custom-scrollbar`: thẻ hội thoại có viền trái `border-l-[3px] border-l-accentGold` + nền champagne tint khi active, icon `Headset` nền tint theo trạng thái, badge chấm tròn + `HH:mm · DD/MM`, title, 1-line preview, tag `#orderCode`, nút xóa gọn khi hover.
     - Footer (khi có ticket đã đóng): *"Xóa các cuộc trò chuyện đã đóng (N)"* với icon `Trash2`.
   - **Chat Window (`flex-1 flex flex-col min-w-0 bg-primary`)**:
     - Mobile back button (`ArrowLeft`) để quay lại sidebar khi đang mở chat trên màn hình nhỏ (`< md`).
     - Chat Header: avatar tròn Velaro Support (`V` / `Headset`), tiêu đề + metadata `#orderCode · Velaro Support`, status pill + nút icon xóa (`Trash2`) gọn gàng.
     - Collapsible Context Strip (`expandedContext`): mặc định 1 dòng gọn *"Mô tả ban đầu: ..."* kèm `ChevronDown`/`ChevronUp`, bấm để mở xem đầy đủ nội dung & ảnh đính kèm.
     - Message Thread (`flex-1 min-h-0 overflow-y-auto`): giữ `chatContainerRef` / `handleChatScroll` / `loadMoreMessages` từ `useChatWindow`; mốc ngày `DD/MM/YYYY`; tin STAFF có avatar tròn vàng đồng bên trái + bubble trắng/secondary `rounded-2xl rounded-bl-sm` + tag tên vàng; tin CUSTOMER bên phải `rounded-2xl rounded-br-sm` nền `bg-accentGold text-white`; giờ `HH:mm` đặt bên ngoài ngay dưới bong bóng.
     - Unified Composer Dock: 1 khung `rounded-2xl` có preview ảnh đính kèm phía trên (nếu có), nút đính kèm ảnh (`ImagePlus` — **không** thêm nút đính kèm file phi-ảnh vì Backend chỉ nhận upload ảnh), `textarea`, nút `Gửi` (`Send`), và micro-row bên dưới (`Enter để gửi · Shift + Enter xuống dòng` + `Kết thúc & đóng yêu cầu`).
     - Empty State hiện đại khi chưa chọn ticket (icon `MessageSquareText`, hướng dẫn ngắn + nút tạo yêu cầu nhanh).

4. **Create Ticket Modal**:
   - Đồng bộ style `rounded-2xl`, input bo góc focus ring `accentGold`, sửa `"Create ticket"` → `"Gửi yêu cầu"`.

## Non-Goals (Ponytail Discipline)

- Không thay đổi API, polling 5s, hay Backend.
- Không sửa `StaffSupportView.jsx` hay `AiChatBox.jsx`.
- Không thêm nút đính kèm file tài liệu khác ngoài ảnh (tránh tạo UI giả không được Backend hỗ trợ).
