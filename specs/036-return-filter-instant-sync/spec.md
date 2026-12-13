# Feature Specification: Instant Return Status Filtering & Eliminate Return N+1 Queries

**Feature Branch**: `036-return-filter-instant-sync`  
**Created**: 2026-12-12  
**Status**: Draft  
**Scope**: Frontend (`ReturnManagement.jsx`) & Backend (`ReturnItemRepository.java`, `ReturnService.java`)

## Problem Statement

Trên trang **Quản lý Trả hàng / Hoàn tiền** (`ReturnManagement.jsx`), khi Manager bấm chuyển bộ lọc trạng thái (ví dụ từ *"Tất cả"* sang *"Chờ duyệt"*, *"Đã duyệt"*, v.v.), bảng vẫn giữ nguyên danh sách cũ của trạng thái trước đó trong vài giây rồi mới nhảy sang danh sách mới. Nguyên nhân gốc rễ gồm 3 điểm:
1. **Frontend không lọc theo `statusFilter` tại client (`ReturnManagement.jsx`)**: State `returns` chỉ giữ kết quả của tab cũ, trong khi `filteredReturns` chỉ lọc `searchTerm` mà bỏ qua `statusFilter`. Khi Manager bấm đổi tab, nút lọc đổi trạng thái ngay nhưng bảng vẫn hiển thị dữ liệu của tab cũ cho tới khi gọi lại API xong.
2. **Gọi API dư thừa & thiếu hủy request cũ (Race Condition)**: Mỗi lần đổi tab và mỗi 5 giây, Frontend gọi trùng 2 API (`/api/staff/returns?status=...` và `/api/staff/returns?status=pending`) không có `AbortController`, dễ xảy ra hiện tượng response chậm ghi đè nhầm khi bấm nhanh.
3. **Backend N+1 Query `ReturnItem` (`ReturnService.java`)**: Cả `getAllReturns()` và `getMyReturns()` đều lặp qua từng `ReturnRequest` để gọi lẻ `returnItemRepository.findByReturnRequest_ReturnId(r.getReturnId())` tới Supabase, làm API trả về chậm.

## User Stories

### US1 — Lọc trạng thái & tìm kiếm tức thì không bị trễ (Priority: P1)
Là Manager/Staff, khi bấm chọn bất kỳ tab trạng thái nào (*Tất cả*, *Chờ duyệt*, *Đã duyệt*, *Đã từ chối*, *Đang hoàn trả*, *Đã nhận hàng*, *Hoàn trả thành công*), bảng dữ liệu và số lượng tổng phải lọc và cập nhật **tức thì (0ms)** từ dữ liệu đã tải, không hiển thị nhầm dữ liệu cũ trong lúc đồng bộ.

### US2 — Tối ưu Backend Bulk Fetch & Đồng bộ nền an toàn (Priority: P1)
Là Manager/Staff, API `/api/staff/returns` và `/api/returns/my` phải truy vấn `ReturnItem` theo lô trong 1 câu SQL thay vì N+1 query, đồng thời Frontend chỉ giữ 1 vòng polling 5 giây gọn nhẹ có `AbortController` và tự tính `pendingCount` từ danh sách đầy đủ.

## Functional Requirements

- **FR-001**: Thêm `findByReturnRequest_ReturnIdIn(Collection<Integer> returnIds)` vào `ReturnItemRepository.java` và dùng bulk map trong `ReturnService.getAllReturns(...)` & `getMyReturns(...)`.
- **FR-002**: Trong `ReturnManagement.jsx`, tải đầy đủ danh sách từ `GET /api/staff/returns` (1 API duy nhất thay vì gọi kép cả `/staff/returns?status=pending`), sử dụng `AbortController` để tránh race condition khi unmount/refresh.
- **FR-003**: Cập nhật `filteredReturns` lọc theo **cả `statusFilter` và `searchTerm`**, đồng thời tính `pendingCount` trực tiếp từ danh sách `returns` (`returns.filter(r => r.returnStatus === "pending").length`), giúp chuyển tab phản hồi ngay 0ms.
- **FR-004**: Cập nhật ngay state `returns` cục bộ + gọi `loadReturns()` sau mỗi thao tác duyệt/từ chối/cập nhật trạng thái/hoàn tiền, đồng thời sửa nút phân trang `disabled={currentPage >= totalPages || totalPages === 0}` khi danh sách trống.

## Success Criteria

- **SC-001**: Chuyển bất kỳ bộ lọc trạng thái nào trên trang **Quản lý Trả hàng / Hoàn tiền** hiển thị đúng danh sách tương ứng ngay lập tức (0ms delay), không còn hiện danh sách cũ của *"Tất cả"* rồi mới giật đổi.
- **SC-002**: Số request mỗi chu kỳ polling 5s giảm từ 2 request xuống 1 request; Backend `getAllReturns` và `getMyReturns` chỉ thực hiện 1 query lấy `ReturnItem` thay vì $N$ query.
- **SC-003**: `mvnw test-compile`, `npm --prefix velaro-frontend run lint`, `vitest`, và `vite build` pass 100%.
