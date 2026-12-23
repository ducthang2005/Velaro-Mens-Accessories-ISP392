# Tasks: Tối ưu Cold-Start Backend Render & Chống Gọi Trùng `/api/public/settings` (`049`)

**Input**: `spec.md`, `plan.md` | **Scope**: Backend (`AddressVerificationServiceImpl`), Frontend (`SystemSettingsContext`), Keep-Alive Runbook

---

## Phase 1: Backend Cold-Start Lazy-Load (`US-01`)

- [x] [T001] [US1] Chuyển `loadAdminDataset()` sang lazy-load thread-safe (bỏ `@PostConstruct init()`, dùng double-checked locking + `volatile datasetLoaded` + collection cục bộ trước khi gán, thêm `isDatasetLoaded()`, và gọi trong các hàm lookup hành chính) tại `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImpl.java`
- [x] [T002] [US1] Bổ sung unit test kiểm tra lazy-load và gọi đồng thời đa luồng trong `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImplTest.java`

---

## Phase 2: Frontend Settings Request Deduplication (`US-02`)

- [x] [T003] [US2] Bổ sung `inFlightPromiseRef` chặn gọi trùng `GET /api/public/settings` khi request trước đang `(pending)` và cập nhật `lastFetchedAtRef` trong `finally` tại `velaro-frontend/src/context/SystemSettingsContext.jsx`
- [x] [T004] [US2] Tạo unit test Vitest kiểm tra chống spam `focus`/`visibilitychange`, cập nhật state khi resolve và fail-open retry khi reject tại `velaro-frontend/src/context/SystemSettingsContext.test.jsx`

---

## Phase 3: Verification (`US-01`, `US-02`)

- [x] [T005] [US1] [US2] Chạy `.\mvnw.cmd -B test` (Backend) và `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build` (Frontend), xác nhận toàn bộ pass và cập nhật `[x]` vào `tasks.md`
