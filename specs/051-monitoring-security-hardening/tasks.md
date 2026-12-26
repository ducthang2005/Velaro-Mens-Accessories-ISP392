# Tasks: Hoàn Thiện Bảo Mật & Giám Sát Hệ Thống (Monitoring & Security Hardening)

**Input**: Design documents from `specs/051-monitoring-security-hardening/`  
**Prerequisites**: `spec.md`, `plan.md`  
**Scope**: Full-stack (`velaro-backend/` + `velaro-frontend/` + `docker/` + `.github/workflows/`)

---

## Phase 1: Backend Security Hardening (US1 & US2)

- [x] [T001] [P] [US1] Tạo `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/LoginAttemptService.java` theo dõi đăng nhập sai theo `email` (5 lần/15p) và `ip` (15 lần/15p) dùng `StringRedisTemplate` (fallback `ConcurrentHashMap`), tự dọn entry hết hạn và cung cấp `getRemainingLockSeconds`, `recordFailure`, `recordSuccess`.
- [x] [T002] [US1] Cập nhật `AuthService.java` (chặn brute-force trả HTTP `429` qua `ResponseStatusException`, reset counter khi login thành công, ghi `LOGIN_FAILED` kể cả khi email không tồn tại, ghi `LOGIN_BLOCKED` khi bị khóa tạm) và xóa dead path `"/api/payments/momo/ipn"` khỏi `JwtFilter.java`.
- [x] [T003] [P] [US2] Cập nhật `JwtUtil.java` (log `WARN` khi dùng secret mặc định và bổ sung `isUsingDefaultSecret()`), tạo `PrometheusTokenFilter.java` bảo vệ `/actuator/prometheus` theo `app.monitoring.prometheus-public` & header `X-Metrics-Token` (so sánh constant-time với `MessageDigest.isEqual`).
- [x] [T004] [US2] Cập nhật `SecurityConfig.java` (bỏ `addAllowedOriginPattern("*")`, đọc `app.cors.allowed-origins` + `FRONTEND_URL`, kiểm soát `/actuator/prometheus` & Swagger, bật HTTP Security Headers `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), đồng thời thêm các key cấu hình mặc định vào `application.properties` và `application-test.properties`.

---

## Phase 2: Backend Observability, Live Probes & Alerting (US3)

- [x] [T005] [P] [US3] Tạo `SystemErrorMetricsService.java` (Micrometer counter `velaro.http.unhandled_errors` + cửa sổ trượt 24h) và cập nhật `GlobalExceptionHandler.java` ghi SLF4J `log.error` đầy đủ method, URI, exception/stack trace kèm `traceId` và gọi `recordError()`.
- [x] [T006] [P] [US3] Tạo `SystemAlertService.java` gửi email cảnh báo fail-safe qua `EmailService` (cooldown 30 phút/alertKey bằng Redis hoặc in-memory, lấy người nhận từ `app.monitoring.alert-email` hoặc danh sách Admin active).
- [x] [T007] [US3] Tích hợp `SystemAlertService` vào `AuthService.java` (khi vừa kích hoạt khóa `LOGIN_BLOCKED`) và `EmailDeliveryWorker.java` (khi email chuyển sang trạng thái `DEAD`), đảm bảo fail-safe không làm gián đoạn luồng gửi mail hoặc đăng nhập.
- [x] [T008] [US3] Mở rộng `AdminSystemOverviewResponse.java` (thêm `runtimeErrors24h`, `alerts` gồm `SystemAlertItem`), nâng cấp `AdminSystemService.java` (bổ sung trạng thái Redis, hỗ trợ `?probe=true` cache 30s & timeout 3s ping DB/Redis/R2/Brevo/GHN, tổng hợp cảnh báo JWT mặc định / `LOGIN_BLOCKED` / `failedLoginsLast24h >= 20` / email `DEAD` / 5xx) và thêm `@RequestParam(defaultValue = "false") boolean probe` ở `AdminSystemController.java`.

---

## Phase 3: Extended Manager/Staff Audit Trail (US4)

- [x] [T009] [US4] Tích hợp `SecurityLogService.logCurrentActorAction(...)` vào `OrderServiceImpl.java` (`ORDER_STATUS_UPDATE`, `ORDER_CANCEL`), `ProductServiceImpl.java` (`PRODUCT_UPDATE_PRICE`, `PRODUCT_DELETE`), và `VoucherServiceImpl.java` (`VOUCHER_CREATE`, `VOUCHER_UPDATE`, `VOUCHER_DELETE`) mà không ghi lộ dữ liệu nhạy cảm.

---

## Phase 4: Frontend Admin Monitoring UI & Security Headers (US2, US3, US4)

- [x] [T010] [P] [US3/US4] Cập nhật `velaro-frontend/src/services/adminService.js` (truyền param `{ probe }` cho `getSystemOverview`) và `velaro-frontend/src/utils/adminDashboardHelpers.js` (bổ sung action meta, bộ lọc `LOGIN_BLOCKED` và nhóm `OPERATIONS` cho `ORDER_*`, `PRODUCT_*`, `VOUCHER_*`).
- [x] [T011] [US3/US4] Nâng cấp `velaro-frontend/src/pages/admin/AdminDashboard.jsx` (nút **"Kiểm tra kết nối thực"**, panel/banner **Cảnh báo An ninh & Vận hành**, thẻ lỗi máy chủ 5xx 24h, chuẩn Typography tiếng Việt `text-balance`/`text-pretty`/`whitespace-nowrap`/`\u00A0`) và kiểm tra hiển thị nhóm lọc mới trên `SecurityLogs.jsx`.
- [x] [T012] [P] [US2] Bổ sung HTTP Security Headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) vào `velaro-frontend/nginx.conf` và `velaro-frontend/vercel.json`.

---

## Phase 5: Infra, Prometheus Alert Rules & Security CI (US2, US5)

- [x] [T013] [P] [US2/US5] Bổ sung HTTP Security Headers vào `docker/nginx/default.conf`; tạo `docker/prometheus/alert-rules.yml` (`VelaroBackendDown`, `VelaroHighHttp5xxRate`, `VelaroHighJvmHeapUsage`, `VelaroHikariPoolExhausted`), nạp vào `docker/prometheus/prometheus.yml` và cấu hình mount/scrape token trong `docker-compose.yml`.
- [x] [T014] [P] [US5] Cập nhật `.github/workflows/security-ci.yml` thêm bước `npm --prefix velaro-frontend audit --omit=dev --audit-level=high` và Trivy filesystem scan cho `pom.xml` & `package-lock.json` mức `HIGH,CRITICAL`.

---

## Phase 6: Unit Tests & Full-Stack Verification

- [x] [T015] [P] [VERIFY] Viết unit test mới `LoginAttemptServiceTest.java` (ngưỡng email/IP, khóa 15p, reset khi thành công, tự hết hạn) và `SystemErrorMetricsServiceTest.java` (đếm 5xx trong 24h, bỏ qua lỗi cũ), cập nhật `JwtUtilTest.java` và các test Mockito cũ nếu thay đổi constructor (`EmailDeliveryWorkerTest`, `VoucherServiceExtendTest`, `ProductServiceSearchRecommendationTest`).
- [x] [T016] [P] [VERIFY] Mở rộng `velaro-frontend/src/utils/__tests__/adminDashboardHelpers.test.js` kiểm thử action meta/filter `LOGIN_BLOCKED` và nhóm `OPERATIONS`.
- [x] [T017] [VERIFY] Chạy kiểm chứng toàn bộ: `mvn -f "velaro-backend/velaro-backend/pom.xml" -B test`, `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`, validate `docker-compose.yml` (nếu có Docker), xác nhận không còn `addAllowedOriginPattern("*")` hay `momo` trong `JwtFilter`, và đánh dấu `[x]` toàn bộ task.
