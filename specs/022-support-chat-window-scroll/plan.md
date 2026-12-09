# Implementation Plan: Support Chat Window Bounded Height & Windowed Message List

**Feature**: `022-support-chat-window-scroll`
**Spec**: [spec.md](./spec.md)

## Approach (Frontend-only)
1. **Hook dùng chung** `velaro-frontend/src/hooks/useChatWindow.js`:
   - Nhận `messages` và `resetKey` (ticketId).
   - State `visibleCount` (mặc định 30); `visibleMessages = messages.slice(-visibleCount)`; `hasMore = messages.length > visibleCount`.
   - `containerRef`; `loadMore()` tăng `visibleCount += 30` và bảo toàn vị trí cuộn bằng cách lưu `scrollHeight` trước, đặt lại `scrollTop += newScrollHeight - prevScrollHeight` trong `useLayoutEffect`.
   - `onScroll`: khi `scrollTop <= 40 && hasMore` gọi `loadMore()`.
   - Auto-scroll xuống cuối khi `resetKey` đổi hoặc có tin mới và người dùng đang gần đáy (`scrollHeight - scrollTop - clientHeight < 120`).
2. **`MySupportTickets.jsx`**:
   - Khung chi tiết: `min-h-[70vh]` → `h-[75vh]`; header/mô tả `shrink-0`; thread `flex-1 min-h-0 overflow-y-auto`.
   - Dùng hook, render `visibleMessages`, thêm nút "Xem tin nhắn cũ hơn" đầu thread khi `hasMore`; thay effect auto-scroll cũ bằng hook.
3. **`staff/Dashboard.jsx`**: áp dụng tương tự (`min-h-[75vh]` → `h-[75vh]`, thread dùng hook).

## Verification
- `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`.
