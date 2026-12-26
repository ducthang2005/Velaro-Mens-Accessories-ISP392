# Feature Specification: Hoàn Thiện Bảo Mật & Giám Sát Hệ Thống (Monitoring & Security Hardening)

**Feature Branch**: `051-monitoring-security-hardening`  
**Created**: 2026-12-26  
**Status**: Implemented  
**Scope**: Full-stack (`velaro-backend/` + `velaro-frontend/` + `docker/` + `.github/workflows/`) — Tuân thủ `.specify/memory/constitution.md` và kỷ luật tối giản Ponytail (`full`, không thêm dependency Maven/npm mới).

---

## 1. Tổng Quan & Chuẩn Hóa Yêu Cầu (Auto-Paraphrase)

### Mục tiêu nghiệp vụ
Khắc phục toàn bộ lỗ hổng bảo mật thực tế khi deploy trực tiếp (Render + Vercel, không chỉ phụ thuộc vào Nginx Docker) và hoàn thiện năng lực giám sát, cảnh báo tự động, kiểm toán thao tác nghiệp vụ và kiểm tra bảo mật CI/CD cho **Velaro Men's Accessories**:
1. **Bảo vệ tầng xác thực (Backend Anti-Brute-Force)**: Khóa tạm khi đăng nhập sai nhiều lần theo email và IP ngay tại Backend, ghi log cả khi sai email hoặc bị chặn, đồng thời dọn tham chiếu MoMo cũ.
2. **Siết chặt cấu hình bảo mật (SecurityConfig, CORS, Headers & Endpoint Exposure)**: Gỡ `addAllowedOriginPattern("*")` khi bật credentials, bảo vệ `/actuator/prometheus` và kiểm soát `/swagger-ui/**`, đồng bộ HTTP Security Headers ở Backend + Nginx + Vercel, phát hiện khi dùng JWT secret mặc định.
3. **Giám sát thực tế, Probe kết nối thật & Cảnh báo tự động**: Ghi log SLF4J có `traceId` + đếm lỗi 5xx 24h, bổ sung trạng thái Redis và kiểm tra kết nối thật (`?probe=true`, cache 30s, timeout 3s) cho dịch vụ tích hợp, tự động tổng hợp cảnh báo trên `AdminDashboard` và gửi email cảnh báo có cooldown 30 phút.
4. **Mở rộng Audit Trail cho Manager/Staff**: Ghi vết thao tác nhạy cảm (cập nhật/hủy đơn hàng, sửa giá/xóa sản phẩm, tạo/sửa/xóa voucher) bằng bảng `SecurityLog` hiện có.
5. **Security CI & Prometheus Alert Rules**: Bổ sung quét lỗ hổng dependency (`npm audit` + Trivy) trong GitHub Actions và bộ quy tắc cảnh báo Prometheus trong Docker Compose.

### Người dùng đích
- **System Admin**: Giám sát tình trạng hạ tầng thực tế, nhận/xem cảnh báo bảo mật & vận hành, tra cứu/xuất nhật ký bảo mật và thao tác nhạy cảm.
- **Manager / Staff**: Vận hành đơn hàng, sản phẩm, voucher như cũ nhưng mọi thao tác nhạy cảm được tự động ghi vết kiểm toán.
- **Customer / Public**: Được bảo vệ trước tấn công brute-force, cấu hình CORS/HTTP headers an toàn, và lỗi hệ thống được truy vết nhanh qua `traceId`.

### Nguyên tắc tối giản (Ponytail)
- **Không thêm dependency Maven hoặc npm mới**.
- Tái sử dụng `StringRedisTemplate` + fallback `ConcurrentHashMap` (theo đúng pattern `OtpService` / `SessionActivityService`), `SecurityLogService`, `EmailService` (Brevo), `Micrometer`, và `AdminSystemOverviewResponse`.
- Không tạo bảng database mới (không cần migration Flyway mới).

---

## 2. User Stories & Acceptance Criteria

### US1 — Chống Brute-Force Đăng Nhập & Rate Limit Tầng Backend (Priority: P1)
Là **System Admin / Người dùng**, tôi muốn Backend tự động chặn các lượt dò mật khẩu liên tiếp theo email hoặc địa chỉ IP kể cả khi không đi qua Nginx Docker.

**Acceptance Criteria**:
- Theo dõi số lần đăng nhập sai theo `email` (ngưỡng mặc định **5 lần / 15 phút**) và theo `clientIp` (ngưỡng mặc định **15 lần / 15 phút**) qua Redis (khi `app.redis.enabled=true`) hoặc fallback `ConcurrentHashMap` in-memory.
- Khi vượt ngưỡng: khóa tạm **15 phút**, trả HTTP **`429 Too Many Requests`** kèm thông báo tiếng Việt có số giây/phút chờ còn lại.
- Đăng nhập thành công reset bộ đếm lỗi của `email` đó (không reset bộ đếm lỗi toàn cục của IP nếu IP đang tấn công tài khoản khác).
- Ghi `LOGIN_FAILED` (kèm IP thực) **kể cả khi email không tồn tại** (không lộ phân biệt rõ email tồn tại hay không qua log/hành vi chặn) và ghi `LOGIN_BLOCKED` khi request bị từ chối do khóa tạm.
- Cập nhật nhãn/bộ lọc `LOGIN_BLOCKED` trên `AdminDashboard.jsx` và `SecurityLogs.jsx`.
- Xóa bỏ dead reference `"/api/payments/momo/ipn"` khỏi `JwtFilter.PUBLIC_PATHS` (tuân thủ Hiến pháp mục II).

---

### US2 — Siết Chặt SecurityConfig, CORS, HTTP Security Headers & Endpoint Exposure (Priority: P1)
Là **System Admin**, tôi muốn cấu hình bảo mật ở cả Backend và tầng phục vụ Frontend tuân thủ tiêu chuẩn production, không mở CORS quá rộng hoặc lộ metrics nội bộ ra Internet.

**Acceptance Criteria**:
- Loại bỏ `addAllowedOriginPattern("*")` khỏi `SecurityConfig.corsConfigurationSource()`. Chỉ cho phép danh sách origin tường minh từ `app.cors.allowed-origins` (`CORS_ALLOWED_ORIGINS`), `FRONTEND_URL`, `https://velaro-mens-accessories.vercel.app`, `http://localhost:3000`, `http://localhost:5173`.
- Giữ `GET /actuator/health` là `permitAll()` phục vụ Render & Docker healthcheck.
- Bảo vệ `/actuator/prometheus` theo cờ `app.monitoring.prometheus-public` (mặc định `false`): chỉ cho phép khi request có `ROLE_ADMIN` **hoặc** header `X-Metrics-Token` khớp với biến môi trường `PROMETHEUS_SCRAPE_TOKEN` (cập nhật `docker-compose.yml` và `prometheus.yml` để Prometheus nội bộ scrape bình thường).
- Kiểm soát `/swagger-ui/**` và `/v3/api-docs/**` qua cờ `app.security.swagger-public` (mặc định `true` ở dev để tiện kiểm thử; trên production có thể đặt `false` để yêu cầu `ROLE_ADMIN`).
- Bật HTTP Security Headers chuẩn:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  đồng bộ tại `SecurityConfig.java`, `docker/nginx/default.conf`, `velaro-frontend/nginx.conf`, và `velaro-frontend/vercel.json`.
- `JwtUtil`: ghi log mức `WARN` rõ ràng khi khởi động bằng secret placeholder mặc định và cung cấp phương thức `isUsingDefaultSecret()` để cảnh báo trên `AdminDashboard`.

---

### US3 — Giám Sát Thực Tế: Structured 5xx Logging, Live Health Probe & Alerting (Priority: P1)
Là **System Admin**, tôi muốn biết chính xác lỗi 5xx phát sinh ở đâu (kèm `traceId`), kiểm tra kết nối thật tới từng dịch vụ ngoài chỉ với 1 nút bấm và nhận cảnh báo sớm khi có sự cố nghiêm trọng.

**Acceptance Criteria**:
- `GlobalExceptionHandler.handleGeneralException()`:
  - Ghi SLF4J `log.error(...)` đầy đủ HTTP method, URI, exception message và stack trace (tự động kèm `traceId` từ MDC của `TraceIdFilter`).
  - Tăng Micrometer counter `velaro.http.unhandled_errors` và ghi nhận timestamp vào cửa sổ trượt 24h (`SystemErrorMetricsService`).
- `AdminSystemService.getSystemOverview(boolean liveProbe)`:
  - Bổ sung dịch vụ **Redis** (`UP` / `DEGRADED` / `DISABLED` — ghi chú chế độ in-memory fallback) vào danh sách `services`.
  - Hỗ trợ query param `?probe=true` (có cache `AtomicReference` TTL **30 giây** và timeout **3 giây/dịch vụ**) để kiểm tra kết nối thực:
    - PostgreSQL (`SELECT 1`)
    - Redis (`PING`)
    - Cloudflare R2 (`headBucket`)
    - Brevo (`GET /account`)
    - GHN (`GET /master-data/province`)
    kèm độ trễ `latencyMs`.
  - Mở rộng `AdminSystemOverviewResponse` thêm:
    - `runtimeErrors24h`: tổng số lỗi 5xx chưa xử lý trong 24 giờ qua.
    - `alerts`: danh sách `SystemAlertItem` (`level`: `CRITICAL` | `WARNING`, `code`, `title`, `message`) tự động tổng hợp khi:
      1. Backend đang dùng JWT secret mặc định (`CRITICAL`).
      2. Có lượt `LOGIN_BLOCKED` trong 24h (`WARNING` / `CRITICAL`).
      3. `failedLoginsLast24h >= 20` (`WARNING`).
      4. Có email ở trạng thái `DEAD > 0` (`WARNING`).
      5. `runtimeErrors24h > 0` (`CRITICAL`).
- `SystemAlertService`:
  - Gửi email cảnh báo tự động qua `EmailService` (Brevo) với **cooldown 30 phút/alertKey** (Redis hoặc in-memory), fail-safe (chỉ log `WARN` nếu gửi lỗi, tuyệt đối không làm sập luồng nghiệp vụ).
  - Người nhận lấy từ `app.monitoring.alert-email` (nếu trống thì lấy email các tài khoản `ADMIN` đang `active`).
  - Kích hoạt khi: (a) IP/email bị khóa `LOGIN_BLOCKED` trong `AuthService`, (b) email chuyển sang trạng thái `DEAD` trong `EmailDeliveryWorker`.
- `AdminDashboard.jsx`:
  - Bổ sung nút **"Kiểm tra kết nối thực"** gọi `GET /api/admin/system/overview?probe=true`.
  - Hiển thị khu vực/banner **Cảnh báo An ninh & Vận hành** khi `alerts.length > 0`.
  - Hiển thị chỉ số **Lỗi máy chủ 5xx (24h)**.
  - Tuân thủ Typography tiếng Việt chống rớt 1 chữ/từ (`text-balance`, `text-pretty`, `whitespace-nowrap`, `\u00A0` cho từ ghép cuối dòng).

---

### US4 — Mở Rộng Audit Trail Cho Thao Tác Nhạy Cảm Của Manager/Staff (Priority: P2)
Là **System Admin**, tôi muốn truy vết được ai đã sửa giá sản phẩm, xóa sản phẩm, cập nhật/hủy đơn hàng hoặc tạo/sửa/xóa voucher mà không phải thêm bảng cơ sở dữ liệu mới.

**Acceptance Criteria**:
- Tái sử dụng `SecurityLogService.logCurrentActorAction(...)` tại:
  - `OrderServiceImpl`: ghi `ORDER_STATUS_UPDATE` (khi đổi trạng thái đơn), `ORDER_CANCEL` (khi hủy đơn).
  - `ProductServiceImpl`: ghi `PRODUCT_UPDATE_PRICE` (khi giá sản phẩm/biến thể thay đổi), `PRODUCT_DELETE` (khi xóa sản phẩm/biến thể).
  - `VoucherServiceImpl`: ghi `VOUCHER_CREATE`, `VOUCHER_UPDATE`, `VOUCHER_DELETE`.
- Cập nhật `velaro-frontend/src/utils/adminDashboardHelpers.js`:
  - Thêm nhãn & badge cho `LOGIN_BLOCKED`, `ORDER_STATUS_UPDATE`, `ORDER_CANCEL`, `PRODUCT_UPDATE_PRICE`, `PRODUCT_DELETE`, `VOUCHER_CREATE`, `VOUCHER_UPDATE`, `VOUCHER_DELETE`.
  - Bổ sung tùy chọn lọc nhóm `OPERATIONS` (**Thao tác vận hành**) trong `SECURITY_LOG_ACTION_OPTIONS` và cập nhật `filterSecurityLogs`.
- Không ghi dữ liệu nhạy cảm (mật khẩu, JWT token, API key) vào cột `details`.

---

### US5 — Nâng Cấp Security CI & Prometheus Alert Rules (Priority: P2)
Là **DevOps / Nhóm phát triển**, tôi muốn pipeline CI tự động phát hiện lỗ hổng thư viện và Prometheus có sẵn bộ rule cảnh báo hạ tầng để giám sát chủ động khi chạy Docker.

**Acceptance Criteria**:
- Cập nhật `.github/workflows/security-ci.yml`:
  - Thêm bước kiểm tra lỗ hổng dependency Frontend: `npm --prefix velaro-frontend audit --omit=dev --audit-level=high`.
  - Thêm job/bước **Trivy** filesystem scan cho `pom.xml` và `package-lock.json` ở mức `HIGH,CRITICAL` (cấu hình rõ ràng, không làm hỏng các job `secret-detection` và `infra-validate` hiện có).
- Tạo `docker/prometheus/alert-rules.yml` gồm 4 alert rules chuẩn:
  - `VelaroBackendDown`: `up{job="velaro-backend"} == 0` trong `1m`.
  - `VelaroHighHttp5xxRate`: tỷ lệ lỗi 5xx > 5% trong `5m`.
  - `VelaroHighJvmHeapUsage`: Heap JVM > 85% trong `5m`.
  - `VelaroHikariPoolExhausted`: `hikaricp_connections_pending > 0` trong `2m`.
- Nạp `rule_files` trong `docker/prometheus/prometheus.yml` và mount file vào container Prometheus trong `docker-compose.yml`.

---

## 3. Functional Requirements

| ID | Yêu cầu | Liên kết |
| :--- | :--- | :--- |
| FR-01 | Chặn brute-force theo `email` (5 lần/15p) và `ip` (15 lần/15p), trả HTTP `429`, reset email counter khi login thành công. | US1 |
| FR-02 | Ghi `LOGIN_FAILED` cả khi email không tồn tại và `LOGIN_BLOCKED` khi bị khóa tạm; xóa tham chiếu MoMo khỏi `JwtFilter`. | US1 |
| FR-03 | Loại bỏ `addAllowedOriginPattern("*")`, đọc CORS origins tường minh từ cấu hình. | US2 |
| FR-04 | Giữ `/actuator/health` public; bảo vệ `/actuator/prometheus` bằng `ROLE_ADMIN` hoặc `X-Metrics-Token`; kiểm soát Swagger qua cấu hình. | US2 |
| FR-05 | Bật đồng bộ `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` trên Backend, Edge Nginx, Frontend Nginx, Vercel. | US2 |
| FR-06 | `JwtUtil` cảnh báo `WARN` và expose `isUsingDefaultSecret()` khi dùng secret placeholder. | US2 |
| FR-07 | `GlobalExceptionHandler` ghi SLF4J `log.error` có `traceId`, tăng Micrometer counter `velaro.http.unhandled_errors` và đếm 5xx trong 24h. | US3 |
| FR-08 | `AdminSystemService` bổ sung trạng thái Redis và hỗ trợ `?probe=true` (cache 30s, timeout 3s) cho DB, Redis, R2, Brevo, GHN. | US3 |
| FR-09 | `AdminSystemOverviewResponse` bổ sung `runtimeErrors24h` và `alerts`; `SystemAlertService` gửi email cảnh báo có cooldown 30 phút cho `LOGIN_BLOCKED` và email `DEAD`. | US3 |
| FR-10 | `AdminDashboard.jsx` hiển thị cảnh báo, lỗi 5xx 24h và nút **"Kiểm tra kết nối thực"**, tuân thủ Typography tiếng Việt. | US3 |
| FR-11 | Ghi Audit Log thao tác nhạy cảm của Manager/Staff ở `OrderServiceImpl`, `ProductServiceImpl`, `VoucherServiceImpl` và cập nhật bộ lọc `SecurityLogs`. | US4 |
| FR-12 | Cập nhật `security-ci.yml` (`npm audit` + Trivy) và cấu hình `docker/prometheus/alert-rules.yml` trong `prometheus.yml` & `docker-compose.yml`. | US5 |

---

## 4. Success Criteria

1. Gửi sai mật khẩu hoặc email không tồn tại quá 5 lần liên tiếp trả về HTTP `429` và ghi nhận đầy đủ `LOGIN_FAILED` / `LOGIN_BLOCKED` trong `SecurityLog`.
2. Response từ Backend, Nginx và Vercel đều chứa đủ 4 HTTP Security Headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`); không còn `addAllowedOriginPattern("*")` hay chuỗi `momo` trong `JwtFilter`.
3. Gọi `/actuator/prometheus` không kèm quyền `ADMIN` hoặc `X-Metrics-Token` hợp lệ bị từ chối (`401`/`403`) khi `app.monitoring.prometheus-public=false`.
4. `GET /api/admin/system/overview?probe=true` trả về độ trễ thực và trạng thái Redis/DB/R2/Brevo/GHN mà không vượt quá timeout 3s mỗi dịch vụ, kèm danh sách `alerts` và `runtimeErrors24h`.
5. `mvn -f "velaro-backend/velaro-backend/pom.xml" -B test`, `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` đều PASS (exit code 0).
