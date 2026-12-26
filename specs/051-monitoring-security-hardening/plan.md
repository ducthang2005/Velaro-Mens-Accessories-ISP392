# Implementation Plan: Hoàn Thiện Bảo Mật & Giám Sát Hệ Thống (Monitoring & Security Hardening)

**Branch**: `051-monitoring-security-hardening` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)  
**Scope**: Full-stack (`velaro-backend/` + `velaro-frontend/` + `docker/` + `.github/workflows/`)

---

## 1. Technical Context & Constitution Compliance

- **Backend**: Java 17, Spring Boot 3.3.5, Spring Data JPA, Spring Security (JWT), Micrometer Prometheus, SLF4J MDC (`TraceIdFilter`).
  - Tuân thủ kiến trúc 3 lớp (`Controller` → `Service` → `Repository`) và chỉ trả DTO ra API response.
  - Không thêm dependency mới vào `pom.xml` hay `package.json` (Ponytail `full`).
  - Không cần Flyway migration mới (tái sử dụng bảng `"SecurityLog"` hiện có).
  - Loại bỏ tham chiếu MoMo cũ trong `JwtFilter.java`.
- **Frontend**: React 19, Vite 8, Tailwind CSS v4, Axios (`src/services/api.js`), Lucide React, React Toastify, Vitest.
  - Tuân thủ `apiEndpoints.js` / `routes.js` / `adminService.js`.
  - Áp dụng quy tắc Typography tiếng Việt (`text-balance`, `text-pretty`, `whitespace-nowrap`, `\u00A0` cho từ ghép cuối dòng).

---

## 2. Architecture & Design Decisions

### 2.1. `LoginAttemptService` (Backend Anti-Brute-Force)
- Tái sử dụng pattern `StringRedisTemplate` (optional via `ObjectProvider<StringRedisTemplate>`) + fallback `ConcurrentHashMap` như `OtpService` và `SessionActivityService`.
- **Cấu hình mặc định** (`application.properties`):
  - `app.security.login.max-email-attempts=5`
  - `app.security.login.max-ip-attempts=15`
  - `app.security.login.window-minutes=15`
  - `app.security.login.lock-minutes=15`
- **Redis Key Schema**:
  - `velaro:login:fail:email:<normalizedEmail>` (TTL = `window-minutes`)
  - `velaro:login:fail:ip:<ip>` (TTL = `window-minutes`)
  - `velaro:login:lock:email:<normalizedEmail>` (TTL = `lock-minutes`)
  - `velaro:login:lock:ip:<ip>` (TTL = `lock-minutes`)
- **In-memory fallback**: `ConcurrentHashMap<String, AttemptEntry>` với cơ chế tự dọn entry hết hạn khi kiểm tra/cập nhật.
- **API nội bộ**:
  - `long getRemainingLockSeconds(String email, String ip)` (trả `0` nếu không bị khóa).
  - `boolean recordFailure(String email, String ip)` (trả `true` nếu vừa kích hoạt khóa mới).
  - `void recordSuccess(String email)` (xóa fail/lock counter của `email`).
- `AuthService.login(LoginRequest request)` trả lỗi HTTP `429` thông qua `ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, ...)` (đã được `GlobalExceptionHandler` xử lý chuẩn sang `ErrorResponse`).
- Khi email không tồn tại: vẫn gọi `recordFailure(...)` và `securityLogService.logAction(..., "LOGIN_FAILED", "Email không tồn tại")` để không bỏ sót dò quét tài khoản.

### 2.2. Bảo Vệ `/actuator/prometheus`, Swagger & CORS / Security Headers
- **`PrometheusTokenFilter`** (`OncePerRequestFilter`, đăng ký trước `UsernamePasswordAuthenticationFilter` hoặc kiểm tra trong `SecurityConfig`):
  - Chỉ áp dụng cho URI `/actuator/prometheus`.
  - Nếu `app.monitoring.prometheus-public=true` → cho qua.
  - Nếu `false`: cho qua khi header `X-Metrics-Token` khớp (bằng `MessageDigest.isEqual` chống timing attack) với `app.monitoring.prometheus-scrape-token` (khi token không rỗng), **hoặc** khi user hiện tại đã xác thực có `ROLE_ADMIN`. Ngược lại để Spring Security chặn `401`/`403`.
- **Swagger**: dùng `app.security.swagger-public` (mặc định `true` để tương thích dev/ISP392; khi `false` yêu cầu `hasRole("ADMIN")`).
- **CORS**: đọc danh sách origin cách nhau bằng dấu phẩy từ `app.cors.allowed-origins` (`CORS_ALLOWED_ORIGINS`), cộng thêm `FRONTEND_URL` nếu có; **xóa bỏ `addAllowedOriginPattern("*")`**.
- **HTTP Security Headers** (chế độ stateless API + static SPA):
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  (Không bật `CSP` quá cứng ở Backend/Vercel nếu có thể chặn Google OAuth/Gemini/R2 ảnh; giữ trong phạm vi 4 header an toàn ở spec.)
- **`JwtUtil`**: thêm `private final boolean usingDefaultSecret;` và `public boolean isUsingDefaultSecret()`, log `WARN` khi `jwt.secret` trống.

### 2.3. `SystemErrorMetricsService` & Structured 5xx Logging
- Bean `@Service` giữ:
  - Micrometer `Counter` tên `velaro.http.unhandled_errors` (tạo từ `ObjectProvider<MeterRegistry>` để unit test không cần registry).
  - `ConcurrentLinkedDeque<Long> errorTimestamps` chứa epoch millis của lỗi 5xx, tự cắt các phần tử cũ hơn 24h khi `recordError()` hoặc `getErrorCountLast24h()`.
- `GlobalExceptionHandler.handleGeneralException(...)`:
  - Giữ nguyên logic bỏ qua SSE stream (`/api/notifications/stream`).
  - Gọi `log.error("Unhandled exception on {} {}: {}", method, uri, ex.getMessage(), ex)` (SLF4J tự gắn `[traceId]` từ `TraceIdFilter`).
  - Gọi `systemErrorMetricsService.recordError()`.

### 2.4. Live Health Probe (`?probe=true`) & `SystemAlertService`
- **`AdminSystemService.getSystemOverview(boolean liveProbe)`**:
  - Giữ overload không tham số `getSystemOverview()` gọi `getSystemOverview(false)` để tương thích ngược.
  - Bổ sung dịch vụ `redis`:
    - Nếu `app.redis.enabled=false` → `DISABLED` (`"Đang chạy fallback in-memory"`).
    - Nếu `true` → thực hiện `PING` qua `StringRedisTemplate` (khi `probe=true` hoặc mặc định nhanh) đo `latencyMs`.
  - Khi `liveProbe=true`: kiểm tra cache `AtomicReference<CachedProbeResult>` TTL **30 giây**. Nếu hết hạn, ping thật với timeout **3 giây**:
    - PostgreSQL: `SELECT 1`
    - Redis: `PING` (nếu bật)
    - Cloudflare R2: `S3Client.headBucket` (nếu có key, đóng gói try/catch)
    - Brevo: `GET {brevoBaseUrl}/account` với header `api-key`
    - GHN: `GET {ghnBaseUrl}/shiip/public-api/master-data/province` với header `Token`
    - (VNPAY, SePay, Gemini: tiếp tục kiểm tra cấu hình để tránh gọi tốn quota/nhiễu giao dịch, ghi rõ chi tiết trong `detail`.)
  - Tổng hợp `alerts` (`List<AdminSystemOverviewResponse.SystemAlertItem>`) dựa trên:
    - `jwtUtil.isUsingDefaultSecret()` → `CRITICAL` (`JWT_DEFAULT_SECRET`)
    - `blockedLoginsLast24h > 0` → `WARNING` (`LOGIN_BLOCKED_DETECTED`)
    - `failedLoginsLast24h >= 20` → `WARNING` (`HIGH_FAILED_LOGINS`)
    - `emailQueue.dead > 0` → `WARNING` (`EMAIL_DEAD_DETECTED`)
    - `runtimeErrors24h > 0` → `CRITICAL` (`RUNTIME_ERRORS_5XX`)
- **`SystemAlertService`**:
  - Cooldown **30 phút/alertKey** qua Redis (`velaro:alert:cooldown:<key>`) hoặc `ConcurrentHashMap<String, Long>`.
  - Người nhận: `app.monitoring.alert-email` (nếu có cấu hình); nếu trống thì truy vấn `accountRepository.findByRoleIgnoreCaseOrderByCreatedAtDesc("admin")` lọc `active`.
  - Gửi qua `EmailService` (bắt `Exception` và chỉ `log.warn(...)`, fail-safe hoàn toàn).
  - Tích hợp tại 2 điểm nóng:
    1. `AuthService`: khi `recordFailure(...)` vừa kích hoạt khóa mới (`LOGIN_BLOCKED`).
    2. `EmailDeliveryWorker`: khi bản ghi email chuyển sang trạng thái `DEAD`.

### 2.5. Mở Rộng Audit Trail (Manager/Staff)
- Tái sử dụng `SecurityLogService.logCurrentActorAction(action, details, null)` (tự đọc `SecurityContextHolder` + `RequestContextHolder` nên **không cần đổi chữ ký method của Service/Controller**):
  - `OrderServiceImpl`: `ORDER_STATUS_UPDATE`, `ORDER_CANCEL`.
  - `ProductServiceImpl`: `PRODUCT_UPDATE_PRICE` (chỉ khi `price` thực sự thay đổi ở product/variant), `PRODUCT_DELETE`.
  - `VoucherServiceImpl`: `VOUCHER_CREATE`, `VOUCHER_UPDATE`, `VOUCHER_DELETE`.
- **Tương thích unit test**: Kiểm tra constructor các class có test Mockito (`EmailDeliveryWorkerTest`, `VoucherServiceExtendTest`, `ProductServiceSearchRecommendationTest`, `JwtUtilTest`) — inject `ObjectProvider` hoặc dùng `@Autowired(required = false)` / cập nhật constructor test đồng bộ để toàn bộ test cũ PASS.

---

## 3. Exact File Change Plan

### Backend — New Files
1. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/LoginAttemptService.java`
2. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/SystemErrorMetricsService.java`
3. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/SystemAlertService.java`
4. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/security/filter/PrometheusTokenFilter.java`

### Backend — Modified Files
5. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/config/SecurityConfig.java`
6. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/security/filter/JwtFilter.java`
7. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/util/JwtUtil.java`
8. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/AuthService.java`
9. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/exception/GlobalExceptionHandler.java`
10. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/dto/response/AdminSystemOverviewResponse.java`
11. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/AdminSystemService.java`
12. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/AdminSystemController.java`
13. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/notification/worker/EmailDeliveryWorker.java`
14. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/OrderServiceImpl.java`
15. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/ProductServiceImpl.java`
16. `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/VoucherServiceImpl.java`
17. `velaro-backend/velaro-backend/src/main/resources/application.properties`
18. `velaro-backend/velaro-backend/src/test/resources/application-test.properties`

### Frontend — Modified Files
19. `velaro-frontend/src/services/adminService.js`
20. `velaro-frontend/src/utils/adminDashboardHelpers.js`
21. `velaro-frontend/src/pages/admin/AdminDashboard.jsx`
22. `velaro-frontend/src/pages/admin/SecurityLogs.jsx`
23. `velaro-frontend/nginx.conf`
24. `velaro-frontend/vercel.json`

### Infra & CI Files
25. `docker/nginx/default.conf`
26. `docker/prometheus/alert-rules.yml` *(new)*
27. `docker/prometheus/prometheus.yml`
28. `docker-compose.yml`
29. `.github/workflows/security-ci.yml`

### Tests — New & Modified
30. `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/LoginAttemptServiceTest.java` *(new)*
31. `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/SystemErrorMetricsServiceTest.java` *(new)*
32. Cập nhật các test bị ảnh hưởng constructor (nếu có): `EmailDeliveryWorkerTest.java`, `VoucherServiceExtendTest.java`, `ProductServiceSearchRecommendationTest.java`, `JwtUtilTest.java`.
33. `velaro-frontend/src/utils/__tests__/adminDashboardHelpers.test.js`

---

## 4. Verification Plan

1. **Backend**: `mvn -f "velaro-backend/velaro-backend/pom.xml" -B test` — toàn bộ unit tests & Flyway/H2 validation PASS.
2. **Frontend**:
   - `npm --prefix velaro-frontend run lint`
   - `npm --prefix velaro-frontend test`
   - `npm --prefix velaro-frontend run build`
3. **Infra & Hygiene**:
   - `docker compose --env-file .env.docker.example --profile monitoring config --quiet` (nếu máy có Docker CLI).
   - Xác nhận không còn `addAllowedOriginPattern("*")` trong `SecurityConfig.java` và không còn tham chiếu `momo` trong `JwtFilter.java`.
   - Rà soát Typography tiếng Việt (`text-balance`, `text-pretty`, `whitespace-nowrap`, `\u00A0`) trên `AdminDashboard.jsx` và `SecurityLogs.jsx`.
