# Feature Specification: Support Chat Window Bounded Height & Windowed Message List

**Feature Branch**: `022-support-chat-window-scroll`
**Created**: 2026-12-09
**Status**: Pending Review Gate

## Overview
Hiện tại khung chat ticket hỗ trợ (Customer: `MySupportTickets.jsx`, Staff: `staff/Dashboard.jsx`) giãn chiều cao theo toàn bộ tin nhắn nên trang bị kéo rất dài, khó theo dõi hội thoại. Cần cố định chiều cao khung chat, chỉ hiển thị vừa đủ các tin nhắn mới nhất, tin cũ xem bằng cách lướt lên.

## User Stories

### US1 — Fixed-height chat window with internal scroll
- **Là** Customer hoặc Staff, **tôi muốn** khung chat có chiều cao cố định và cuộn bên trong, **để** không phải cuộn cả trang mới thấy ô nhập tin nhắn.
- **Acceptance Criteria**:
  1. Khung chi tiết ticket có chiều cao cố định theo viewport (`h-[75vh]`), phần thread cuộn nội bộ (`overflow-y-auto`, `min-h-0`); header ticket và ô nhập luôn hiển thị.
  2. Khi mở ticket hoặc có tin mới, thread tự cuộn xuống tin nhắn cuối.

### US2 — Show only the latest messages, load older on scroll up
- **Là** Customer hoặc Staff, **tôi muốn** chỉ thấy khoảng 30 tin nhắn gần nhất và lướt lên để xem tin cũ hơn, **để** không phải render toàn bộ lịch sử.
- **Acceptance Criteria**:
  1. Mặc định render 30 tin nhắn cuối; khi cuộn chạm đầu thread (hoặc bấm nút "Xem tin nhắn cũ hơn") nạp thêm 30 tin, giữ nguyên vị trí cuộn (không nhảy).
  2. Tin nhắn mới (polling 5s) không làm mất cửa sổ đang xem và chỉ tự cuộn xuống khi người dùng đang ở gần cuối.
  3. Đổi sang ticket khác sẽ reset về 30 tin cuối.

## Functional Requirements
- **FR-01**: Chỉ sửa Frontend (`MySupportTickets.jsx`, `staff/Dashboard.jsx`); không đổi API/backend (windowing phía client).
- **FR-02**: Giữ nguyên Enter-to-send, ảnh đính kèm, deep-link `?ticketId=`.

## Success Criteria
- **SC-01**: `npm --prefix velaro-frontend test` và `npm --prefix velaro-frontend run build` pass (exit 0).
