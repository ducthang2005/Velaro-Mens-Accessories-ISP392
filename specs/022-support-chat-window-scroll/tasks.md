# Tasks: Support Chat Window Bounded Height & Windowed Message List

- [x] [T001] [US2] Tạo hook `velaro-frontend/src/hooks/useChatWindow.js` (cửa sổ 30 tin cuối, load thêm khi cuộn lên, bảo toàn vị trí cuộn, auto-scroll thông minh)
- [x] [T002] [US1/US2] Cập nhật `MySupportTickets.jsx` (khung cao cố định `h-[75vh]`, thread cuộn nội bộ, dùng hook, nút "Xem tin nhắn cũ hơn")
- [x] [T003] [US1/US2] Cập nhật `staff/Dashboard.jsx` tương tự
- [x] [T004] [VERIFY] Chạy `npm --prefix velaro-frontend test` và `npm --prefix velaro-frontend run build`, đánh dấu `[x]`
