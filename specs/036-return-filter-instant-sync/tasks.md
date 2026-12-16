# Tasks: Instant Return Status Filtering & Eliminate Return N+1 Queries

- [x] [T001] [US2] Thêm bulk query `findByReturnRequest_ReturnIdIn` vào `ReturnItemRepository.java` và loại bỏ N+1 query trong `ReturnService.java` (`getAllReturns`, `getMyReturns`)
- [x] [T002] [US1] Sửa `velaro-frontend/src/pages/manager/ReturnManagement.jsx`: lọc ngay `statusFilter` + `searchTerm` ở client, dẫn xuất `pendingCount` từ `returns`, dùng 1 API `/api/staff/returns` có `AbortController`, và sửa nút phân trang khi trống
- [x] [T003] [VERIFY] Chạy `mvnw test-compile`, `npm --prefix velaro-frontend run lint`, `vitest`, `vite build`, khởi động lại Backend daemon trên port 8080 và đánh dấu `[x]`
