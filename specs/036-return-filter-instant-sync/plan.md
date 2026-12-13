# Implementation Plan: Instant Return Status Filtering & Eliminate Return N+1 Queries

**Branch**: `036-return-filter-instant-sync` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

## Technical Context
- **Backend**: `ReturnItemRepository.java`, `ReturnService.java`.
- **Frontend**: `velaro-frontend/src/pages/manager/ReturnManagement.jsx`.

## Architecture & Changes

1. **Backend — `ReturnItemRepository.java` & `ReturnService.java`**:
   - Trong `ReturnItemRepository`: thêm `List<ReturnItem> findByReturnRequest_ReturnIdIn(Collection<Integer> returnIds);`.
   - Trong `ReturnService`: thêm helper `toResponses(List<ReturnRequest> requests)`:
     - Nếu `requests.isEmpty()` trả `List.of()`.
     - Gom `returnIds`, gọi `returnItemRepository.findByReturnRequest_ReturnIdIn(returnIds)` 1 lần duy nhất và `Collectors.groupingBy(item -> item.getReturnRequest().getReturnId())`.
     - Map từng `ReturnRequest` sang `toResponse(r, itemsMap.getOrDefault(r.getReturnId(), List.of()))`.
   - Áp dụng `toResponses(...)` cho cả `getMyReturns(...)` và `getAllReturns(...)` (giữ nguyên `@RequestParam(required = false) String status` để tương thích ngược API).
2. **Frontend — `ReturnManagement.jsx`**:
   - Bỏ `loadPendingCount()` và `status` query param khi polling; giữ 1 hàm `loadReturns({ initial = false, signal } = {})` dùng `useCallback` gọi `GET /api/staff/returns` với `AbortController`.
   - Khi đổi `statusFilter`: chỉ `setStatusFilter(s)` và `setCurrentPage(1)` (không kích hoạt lại fetch thừa).
   - Tính `pendingCount` dẫn xuất trực tiếp từ `returns` (`returns.filter((r) => r.returnStatus === "pending").length`).
   - Lọc `filteredReturns` theo **cả `statusFilter` (`statusFilter === "all" || r.returnStatus === statusFilter`) lẫn `searchTerm`**.
   - Khi duyệt / từ chối / chuyển trạng thái / hoàn tiền thành công, cập nhật ngay item tương ứng trong `returns` (kèm `returnDetail`) và gọi `loadReturns()` để đồng bộ chắc chắn với server.
   - Sửa disable nút `Trang sau`: `disabled={currentPage >= totalPages || totalPages === 0}`.

## Verification Plan
- `.\velaro-backend\velaro-backend\mvnw.cmd -f velaro-backend/velaro-backend/pom.xml test-compile`
- `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`
- Khởi động lại Backend daemon trên cổng `8080`.
