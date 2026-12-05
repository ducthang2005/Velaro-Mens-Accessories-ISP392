# Feature Specification: Tích hợp Redis 7 (OTP, Session, JWT Blacklist, Catalog Caching) & Hệ thống Observability (Prometheus, Grafana, TraceIdFilter)

**Feature Branch**: `011-redis-observability`
**Created**: 2026-12-02
**Status**: Draft (Review Gate)
**Target Scope**: `velaro-backend/velaro-backend/`, `docker-compose.yml`, `docker/prometheus/`, `docker/grafana/`, `.env.docker.example`, `.github/workflows/security-ci.yml`

---

## Bối cảnh & Hiện trạng

Sau khi hoàn tất `010-docker-compose-ci-pipeline` (Phase 1–2), hạ tầng đã có sẵn container `velaro-redis` (`redis:7-alpine`) và Edge Nginx reverse proxy (`:80`), nhưng ứng dụng Spring Boot Backend vẫn còn các hạn chế sau:

1. **Chưa kết nối Redis 7 trong Backend**:
   - `OtpService` đang lưu mã OTP (30 phút), reset token (10 phút), cooldown (5 phút) và bộ đếm 5 lần/ngày trong `ConcurrentHashMap`. Toàn bộ dữ liệu này bị mất khi restart backend và không tự giải phóng bộ nhớ nếu người dùng không quay lại verify.
   - `SessionActivityService` lưu thời gian hoạt động cuối của người dùng trong `ConcurrentHashMap` (30 phút timeout), chưa có cơ chế thu hồi JWT token (blacklist) khi người dùng đăng xuất chủ động (`logout`).
   - Các API catalog đọc nhiều ít thay đổi (`Category`, `Brand`, `Product`) đang truy vấn trực tiếp cơ sở dữ liệu Supabase ở mỗi request.
2. **Chưa có Observability & Distributed Request Tracing**:
   - Chưa tích hợp `micrometer-registry-prometheus` nên chưa xuất metrics (`/actuator/prometheus`) về JVM, HTTP throughput, latency, HikariCP pool cho Prometheus & Grafana.
   - Nginx Edge đã gắn header `X-Request-Id`, nhưng Backend chưa có `TraceIdFilter` để đồng bộ `X-Trace-Id` vào SLF4J `MDC` và response header phục vụ truy vết log.
3. **Ghi chú phạm vi**:
   - Nâng cấp **Flyway Database Migration** được tách sang spec riêng (`012`) để thực hiện sau khi dump baseline schema Supabase an toàn, tránh rủi ro đụng chạm bảng đang chạy.

---

## User Stories

### US-01: Lưu trữ OTP, Cooldown & Reset Token trên Redis với TTL tự động
Là người dùng đăng ký tài khoản hoặc đặt lại mật khẩu, tôi muốn mã OTP, reset token, thời gian chờ gửi lại (cooldown 5 phút) và giới hạn 5 lần/ngày được lưu trữ trên Redis với TTL tự động để không bị mất trạng thái khi backend khởi động lại và tự động dọn dẹp khi hết hạn.

**Acceptance Scenarios**:
1. **Given** `REDIS_ENABLED=true` và `velaro-redis` đang hoạt động, **When** `OtpService.generateOtp(email, type)` được gọi, **Then** hệ thống lưu key `velaro:otp:{email}:{type}` (TTL 30 phút), `velaro:otp:cooldown:{email}:{type}` (TTL 5 phút), và tăng bộ đếm `velaro:otp:daily:{email}:{yyyyMMdd}` (TTL tới hết ngày).
2. **Given** người dùng nhập đúng OTP, **When** `verifyOtp` thành công, **Then** key OTP và cooldown tương ứng bị xóa khỏi Redis (one-time use) và không thể dùng lại mã cũ.
3. **Given** hệ thống chạy ở môi trường test/CI hoặc chưa bật Redis (`REDIS_ENABLED=false`), **When** gọi `OtpService`, **Then** hệ thống fallback mượt sang `ConcurrentHashMap` in-memory mà không gây lỗi kết nối.

### US-02: Quản lý Phiên hoạt động trượt (Sliding TTL) & JWT Logout Blacklist trên Redis
Là người dùng đã đăng nhập, tôi muốn thời hạn phiên không hoạt động (30 phút) được cập nhật tự động trên Redis và khi tôi gọi `POST /api/auth/logout`, JWT token hiện tại lập tức bị vô hiệu hóa cho tới khi hết hạn tự nhiên để ngăn tái sử dụng token bị đánh cắp.

**Acceptance Scenarios**:
1. **Given** người dùng gửi request hợp lệ với JWT Bearer token, **When** đi qua `JwtFilter`, **Then** filter kiểm tra token không nằm trong blacklist (`velaro:jwt:blacklist:{sha256}`) và gia hạn TTL 30 phút cho `velaro:session:{email}`.
2. **Given** người dùng gọi `POST /api/auth/logout` kèm `Authorization: Bearer <token>`, **When** token hợp lệ, **Then** backend xóa phiên `velaro:session:{email}`, đưa SHA-256 hash của token vào Redis blacklist với TTL bằng thời gian sống còn lại của token, và trả về HTTP `200`.
3. **Given** token đã bị logout (đang nằm trong blacklist), **When** dùng lại token đó gọi API bảo mật (ví dụ `/api/accounts/**` hoặc `/api/orders/**`), **Then** `JwtFilter` từ chối xác thực và trả HTTP `401 Unauthorized`.

### US-03: Redis Cache cho Danh mục, Thương hiệu & Sản phẩm (Cache-Aside + Eviction)
Là khách hàng truy cập cửa hàng Velaro, tôi muốn dữ liệu danh mục, thương hiệu và danh sách/chi tiết sản phẩm được cache trên Redis với TTL phù hợp và tự động làm mới (`@CacheEvict`) khi Manager/Admin cập nhật để tăng tốc tải trang và giảm tải query lên Supabase.

**Acceptance Scenarios**:
1. **Given** `REDIS_ENABLED=true`, **When** gọi `GET /api/categories`, `GET /api/brands`, `GET /api/products`, hoặc `GET /api/products/{id}` lần thứ 2 trong thời gian TTL, **Then** kết quả được phục vụ từ Redis (`velaro:cache::*`) với hỗ trợ đầy đủ `LocalDateTime` mà không cần truy vấn lại PostgreSQL.
2. **Given** dữ liệu đã được cache trên Redis, **When** Admin/Manager thực hiện tạo/cập nhật/xóa Category, Brand, Product, ProductVariant hoặc ProductImage, **Then** `@CacheEvict` tự động xóa cache vùng liên quan để người dùng luôn thấy dữ liệu mới nhất.
3. **Given** `REDIS_ENABLED=false`, **When** chạy unit/context test hoặc môi trường không có Redis, **Then** Spring Cache sử dụng `ConcurrentMapCacheManager` fallback an toàn.

### US-04: Observability (Prometheus, Grafana Dashboard & TraceIdFilter)
Là Developer/Vận hành hệ thống, tôi muốn backend ghi nhận metrics chuẩn Prometheus, gắn `X-Trace-Id` đồng bộ từ Nginx vào log MDC và response header, và cho phép khởi động Prometheus + Grafana (kèm dashboard dựng sẵn) bằng Docker Compose profile `monitoring`.

**Acceptance Scenarios**:
1. **Given** bất kỳ HTTP request nào đi qua Nginx Edge hoặc gọi trực tiếp vào backend, **When** xử lý qua `TraceIdFilter`, **Then** log backend hiển thị `[<traceId>]` và HTTP response trả về có header `X-Trace-Id` khớp với `X-Request-Id` của Nginx (hoặc UUID tự sinh nếu gọi trực tiếp).
2. **Given** hệ thống chạy bằng `docker compose --profile monitoring up -d`, **When** truy cập Prometheus (`:9090`) và Grafana (`:3001`), **Then** Prometheus scrape thành công `backend:8080/actuator/prometheus` (target `UP`) và Grafana tự động nạp datasource Prometheus cùng dashboard `Velaro Backend Overview`.
3. **Given** người dùng ngoài Internet gọi `http://localhost/actuator/prometheus` hoặc `/actuator/health` qua Edge Nginx (`:80`), **When** Nginx nhận request, **Then** vẫn chặn trả HTTP `403 Forbidden` để không lộ metrics ra công cộng.

---

## Functional Requirements

- **FR-01**: Thêm dependencies `spring-boot-starter-data-redis`, `spring-boot-starter-cache`, và `io.micrometer:micrometer-registry-prometheus` vào `velaro-backend/velaro-backend/pom.xml`.
- **FR-02**: Cấu hình trong `application.properties` và `application-test.properties`:
  - `app.redis.enabled=${REDIS_ENABLED:false}`
  - `management.health.redis.enabled=${REDIS_ENABLED:false}`
  - `spring.data.redis.host=${REDIS_HOST:localhost}`, `spring.data.redis.port=${REDIS_PORT:6379}`, `spring.data.redis.password=${REDIS_PASSWORD:}`
  - Trong `application-test.properties`: giữ `app.redis.enabled=false` và `management.health.redis.enabled=false`.
- **FR-03**: Tạo `CacheConfig.java` (`@EnableCaching`):
  - Khi `app.redis.enabled=true`: khởi tạo `RedisCacheManager` với JSON serializer hỗ trợ `JavaTimeModule` (không fail với `LocalDateTime`), prefix `velaro:cache::`, TTL theo region (`categories` 30p, `categoryDetail` 30p, `brands` 30p, `products` 5p, `productDetail` 5p, mặc định 10p).
  - Khi `app.redis.enabled=false`: cung cấp `ConcurrentMapCacheManager` fallback.
- **FR-04**: Nâng cấp `OtpService.java` sử dụng `ObjectProvider<StringRedisTemplate>` kết hợp `@Value("${app.redis.enabled:false}")`:
  - Lưu `velaro:otp:{email}:{type}` (TTL 30 phút), `velaro:otp:cooldown:{email}:{type}` (TTL 5 phút), `velaro:otp:daily:{email}:{yyyyMMdd}` (atomic `increment` + expire tới cuối ngày), `velaro:otp:reset:{token}` (TTL 10 phút).
  - Giữ fallback `ConcurrentHashMap` khi `redisEnabled == false`.
- **FR-05**: Nâng cấp `SessionActivityService.java`, `JwtUtil.java`, `JwtFilter.java`, `AuthController.java`:
  - `SessionActivityService`: lưu `velaro:session:{email}` (sliding TTL 30 phút); bổ sung `blacklistToken(String token, long ttlMillis)` và `isTokenBlacklisted(String token)` lưu key `velaro:jwt:blacklist:{sha256}` với TTL còn lại của token (kèm fallback `ConcurrentHashMap` khi tắt Redis).
  - `JwtUtil`: bổ sung `getRemainingExpirationMs(String token)`.
  - `JwtFilter`: từ chối token nếu `sessionActivityService.isTokenBlacklisted(token)` trả `true` (trả `401` cho route bảo mật).
  - `AuthController`: bổ sung `POST /api/auth/logout` đọc `Authorization: Bearer <token>`, gọi `invalidateSession(email)` và `blacklistToken(token, remainingMs)`.
- **FR-06**: Áp dụng `@Cacheable` và `@CacheEvict` cho:
  - `CategoryServiceImpl`: `categories` (`getAllCategories`), `categoryDetail` (`getCategoryById`), evict khi `createCategory`/`updateCategory`/`deleteCategory`.
  - `BrandServiceImpl`: `brands` (`getAllBrands`), evict khi `createBrand`/`updateBrand`/`deleteBrand`.
  - `ProductServiceImpl` & `ProductImageServiceImpl`: `products` (`getAllProducts`, `unless = "#result == null || #result.isEmpty()"`), `productDetail` (`getProductById`), evict `products` & `productDetail` khi thêm/sửa/xóa sản phẩm, biến thể sản phẩm, hoặc ảnh sản phẩm.
- **FR-07**: Tạo `TraceIdFilter.java` (`OncePerRequestFilter`, `@Order(Ordered.HIGHEST_PRECEDENCE)`) đọc `X-Trace-Id` hoặc `X-Request-Id`, fallback UUID ngắn 16 ký tự, lưu `MDC.put("traceId", traceId)`, ghi header response `X-Trace-Id`, dọn `MDC` trong `finally`; cập nhật `logging.pattern.console` trong `application.properties`.
- **FR-08**: Cập nhật `management.endpoints.web.exposure.include=health,info,prometheus` và `management.metrics.tags.application=velaro-backend` trong `application.properties`; mở `"/actuator/prometheus"` `permitAll()` trong `SecurityConfig.java` để Prometheus nội bộ scrape (vẫn bị Edge Nginx chặn `403` từ bên ngoài).
- **FR-09**: Tạo cấu hình Monitoring stack:
  - `docker/prometheus/prometheus.yml`: scrape `backend:8080/actuator/prometheus`.
  - `docker/grafana/provisioning/datasources/prometheus.yml`: tự nạp datasource Prometheus (`http://prometheus:9090`).
  - `docker/grafana/provisioning/dashboards/dashboards.yml` & `docker/grafana/dashboards/velaro-overview.json`: dashboard dựng sẵn (HTTP req/s, 5xx/4xx, P95 latency, JVM Heap, HikariCP connections, CPU usage).
  - Cập nhật `docker-compose.yml` (thêm `REDIS_ENABLED: ${REDIS_ENABLED:-true}` và `REDIS_PASSWORD: ${REDIS_PASSWORD:-}` cho `backend`; thêm `prometheus` & `grafana` dưới `profiles: ["monitoring"]`; thêm volume `grafana_data`) và `.env.docker.example`.
- **FR-10**: Bổ sung & mở rộng Unit Tests (JUnit 5 + Mockito) cho `OtpServiceTest`, `SessionActivityServiceTest`, `JwtUtilTest`, và tạo mới `TraceIdFilterTest`; cập nhật `.github/workflows/security-ci.yml` validate compose cả `--profile monitoring`.

---

## Success Criteria

- **SC-01**: `mvn -f "velaro-backend/velaro-backend/pom.xml" test` đạt `BUILD SUCCESS` với 100% test pass (bao gồm test giả lập Redis bằng Mockito và `TraceIdFilterTest`).
- **SC-02**: `npm --prefix velaro-frontend run lint`, `test`, `build` giữ nguyên trạng thái PASS không bị ảnh hưởng.
- **SC-03**: `docker compose --env-file .env.docker.example config --quiet` và `docker compose --env-file .env.docker.example --profile monitoring config --quiet` đạt exit code `0`.
- **SC-04**: Khi khởi chạy Docker stack (`REDIS_ENABLED=true`), `/actuator/health` nội bộ trả `UP` (có trạng thái Redis), API `/api/products` cache được vào Redis, `POST /api/auth/logout` vô hiệu hóa token cũ (`401`), response trả header `X-Trace-Id`, và Prometheus (`:9090`) + Grafana (`:3001`) hoạt động bình thường với dashboard dựng sẵn.
- **SC-05**: Edge Nginx vẫn chặn `/actuator/prometheus` và `/actuator/health` từ ngoài với HTTP `403`.
