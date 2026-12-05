# Implementation Plan: Tích hợp Redis 7 & Hệ thống Observability (`011-redis-observability`)

**Feature Branch**: `011-redis-observability`
**Spec**: [spec.md](./spec.md)
**Scope**: `velaro-backend/velaro-backend/`, `docker-compose.yml`, `docker/prometheus/`, `docker/grafana/`, `.env.docker.example`, `.github/workflows/security-ci.yml`

---

## 1. Tổng quan Kiến trúc (Redis + Observability trong Monolith)

```text
  Client (:80)
      │
      ▼
  Nginx Edge (:80)  ── Gắn X-Request-Id; chặn /actuator/* (403)
      │
      ▼
  Spring Boot Monolith (:8080)
      ├── TraceIdFilter (MDC traceId + response header X-Trace-Id)
      ├── JwtFilter (check JWT signature + Redis Blacklist + Redis Session sliding TTL)
      ├── AuthController (/api/auth/logout -> blacklist token + invalidate session)
      ├── OtpService (Redis TTL / fallback ConcurrentHashMap)
      └── Catalog Services (@Cacheable/@CacheEvict -> RedisCacheManager / ConcurrentMapCacheManager)
            │                                         ▲
            ▼                                         │ scrape /actuator/prometheus (15s)
      Redis 7 (:6379)                         Prometheus (:9090) ──► Grafana (:3001)
      - velaro:otp:*                          (--profile monitoring)
      - velaro:session:*
      - velaro:jwt:blacklist:*
      - velaro:cache::*
```

---

## 2. Chi tiết Thiết kế Phase 3 (Redis 7 Integration)

### 2.1 Maven Dependencies & Configuration
1. **`velaro-backend/velaro-backend/pom.xml`**:
   - `org.springframework.boot:spring-boot-starter-data-redis`
   - `org.springframework.boot:spring-boot-starter-cache`
   - `io.micrometer:micrometer-registry-prometheus`
2. **`velaro-backend/velaro-backend/src/main/resources/application.properties`**:
   ```properties
   # Redis & Caching
   app.redis.enabled=${REDIS_ENABLED:false}
   spring.data.redis.host=${REDIS_HOST:localhost}
   spring.data.redis.port=${REDIS_PORT:6379}
   spring.data.redis.password=${REDIS_PASSWORD:}
   management.health.redis.enabled=${REDIS_ENABLED:false}
   ```
   - Trong `src/test/resources/application-test.properties`: đặt `app.redis.enabled=false` và `management.health.redis.enabled=false` để unit/context test chạy độc lập bằng H2 không phụ thuộc Redis daemon.

### 2.2 `CacheConfig.java` (`com.velaro.velaro_backend.config`)
- Đánh dấu `@Configuration` và `@EnableCaching`.
- **Bean 1 (`@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "true")`)**:
  - Tạo `ObjectMapper` riêng cho Redis serializer (không thay đổi global Jackson bean của Spring MVC): đăng ký `JavaTimeModule`, tắt `SerializationFeature.WRITE_DATES_AS_TIMESTAMPS`, bật `activateDefaultTyping(LaissezFaireSubTypeValidator.instance, ObjectMapper.DefaultTyping.NON_FINAL, JsonTypeInfo.As.PROPERTY)`.
  - Dùng `GenericJackson2JsonRedisSerializer(redisObjectMapper)` và `StringRedisSerializer` cho key, prefix `velaro:cache::`, `disableCachingNullValues()`.
  - Thiết lập TTL riêng từng cache name:
    - `categories`: 30 phút
    - `categoryDetail`: 30 phút
    - `brands`: 30 phút
    - `products`: 5 phút
    - `productDetail`: 5 phút
    - Default fallback: 10 phút
- **Bean 2 (`@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "false", matchIfMissing = true)`)**:
  - Trả về `new ConcurrentMapCacheManager("categories", "categoryDetail", "brands", "products", "productDetail")`.

### 2.3 `OtpService.java` (Dual-mode Redis / In-Memory)
- Giữ nguyên `@Service` với `@Autowired` constructor / field qua `ObjectProvider<StringRedisTemplate>` + `@Value("${app.redis.enabled:false}")` (để `new OtpService()` trong unit test không bị vỡ constructor cũ, đồng thời có constructor/setter hỗ trợ inject mock `StringRedisTemplate` trong test).
- Quy ước key trên Redis:
  - `velaro:otp:{email}:{type}` → giá trị OTP 6 số, TTL `30` phút.
  - `velaro:otp:cooldown:{email}:{type}` → `"1"`, TTL `5` phút (kiểm tra `getExpire` trả về số giây còn lại chính xác cho thông báo lỗi).
  - `velaro:otp:daily:{email}:{yyyyMMdd}` → dùng `opsForValue().increment(dailyKey)`, nếu `count == 1` thì set `expire` đến cuối ngày; nếu `count > 5` thì `decrement` (hoặc giữ 5) và ném `IllegalStateException`.
  - `velaro:otp:reset:{token}` → `email`, TTL `10` phút; khi `validateAndConsumeResetToken` gọi `getAndDelete` (Redis 6.2+/7 hỗ trợ nguyên tử).

### 2.4 `SessionActivityService.java`, `JwtUtil.java`, `JwtFilter.java`, `AuthController.java`
1. **`SessionActivityService.java`**:
   - Dùng `ObjectProvider<StringRedisTemplate>` + `@Value("${app.redis.enabled:false}")`.
   - `isSessionValid(email)`:
     - Redis mode: kiểm tra key `velaro:session:{email}`. Nếu chưa tồn tại lần đầu (hoặc mới login) thì set giá trị epoch millis với TTL `30` phút và trả `true`; nếu key đã hết hạn trên Redis hoặc quá 30 phút → xử lý chặt theo logic hiện tại (`if (lastActivity == null)` coi là mới và khởi tạo để tương thích restart server, nhưng nếu chủ động logout thì key bị xóa hoặc token bị blacklist nên vẫn bị chặn bởi `isTokenBlacklisted`).
     - Bổ sung `blacklistToken(String token, long ttlMillis)` & `isTokenBlacklisted(String token)`:
       - Tính SHA-256 hex digest của `token` làm suffix key `velaro:jwt:blacklist:{sha256}` (ngắn gọn, tránh lưu raw JWT dài làm key).
       - Khi `ttlMillis > 0`, lưu `"1"` với TTL `Duration.ofMillis(ttlMillis)` trên Redis (hoặc `ConcurrentHashMap<String, Long>` chứa expiry timestamp ở fallback mode).
2. **`JwtUtil.java`**:
   - Thêm `public long getRemainingExpirationMs(String token)`: trả `Math.max(0L, getClaims(token).getExpiration().getTime() - System.currentTimeMillis())`, bắt `JwtException | IllegalArgumentException` trả `0L`.
3. **`JwtFilter.java`**:
   - Ngay sau `if (jwtUtil.isTokenValid(token))`, kiểm tra `if (sessionActivityService.isTokenBlacklisted(token))`: nếu bị blacklist và không phải `PUBLIC_PATHS`, trả `response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token đã đăng xuất")` và `return;` (nếu là `PUBLIC_PATHS` thì cho đi tiếp như khách chưa đăng nhập).
4. **`AuthController.java`**:
   - Inject `JwtUtil` và `SessionActivityService`.
   - Thêm `@PostMapping("/logout")`: đọc `Authorization` header (`Bearer ...`), nếu token hợp lệ thì lấy `email = jwtUtil.extractEmail(token)`, `remainingMs = jwtUtil.getRemainingExpirationMs(token)`, gọi `sessionActivityService.invalidateSession(email)` và `sessionActivityService.blacklistToken(token, remainingMs)`, trả `200 OK` (`{"message": "Đăng xuất thành công"}`). Lưu ý: vì `JwtFilter` bỏ qua check `/api/auth/`, endpoint này tự xử lý header trực tiếp nên chạy chuẩn cả khi chưa/đã hết hạn.

### 2.5 Catalog Caching (`@Cacheable` / `@CacheEvict`)
1. **`CategoryServiceImpl.java`**:
   - `getAllCategories()`: `@Cacheable(value = "categories")`
   - `getCategoryById(id)`: `@Cacheable(value = "categoryDetail", key = "#id")`
   - `createCategory`, `updateCategory`, `deleteCategory`: `@CacheEvict(value = {"categories", "categoryDetail"}, allEntries = true)`
2. **`BrandServiceImpl.java`**:
   - `getAllBrands()`: `@Cacheable(value = "brands")`
   - `createBrand`, `updateBrand`, `deleteBrand`: `@CacheEvict(value = "brands", allEntries = true)`
3. **`ProductServiceImpl.java` & `ProductImageServiceImpl.java`**:
   - `getAllProducts()`: `@Cacheable(value = "products", unless = "#result == null || #result.isEmpty()")` (và đảm bảo return `new ArrayList<>()` chứ không dùng `List.of()`).
   - `getProductById(id)`: `@Cacheable(value = "productDetail", key = "#id")`
   - `createProduct`, `updateProduct`, `deleteProduct`, và các method tạo/sửa/xóa variant trong `ProductServiceImpl` + thêm/xóa ảnh trong `ProductImageServiceImpl`: `@CacheEvict(value = {"products", "productDetail"}, allEntries = true)` (hoặc kết hợp evict `productDetail` theo `id` nếu biết, dùng `allEntries = true` để đảm bảo danh sách lẫn chi tiết luôn đồng bộ khi thay đổi ảnh/giá variant).

---

## 3. Chi tiết Thiết kế Phase 4 (Observability)

### 3.1 `TraceIdFilter.java` (`com.velaro.velaro_backend.security.filter`)
- Kế thừa `OncePerRequestFilter`, gắn `@Component` và `@Order(Ordered.HIGHEST_PRECEDENCE)`.
- Đọc header `X-Trace-Id`; nếu trống thì đọc `X-Request-Id` (do Nginx Edge gắn sẵn `$request_id`); nếu vẫn trống thì sinh UUID ngắn 16 ký tự.
- `MDC.put("traceId", traceId);`
- `response.setHeader("X-Trace-Id", traceId);`
- Trong `finally`: `MDC.remove("traceId");`.

### 3.2 Actuator Metrics & Logging Pattern
- **`application.properties`**:
  ```properties
  management.endpoints.web.exposure.include=health,info,prometheus
  management.endpoint.health.show-details=when_authorized
  management.metrics.tags.application=velaro-backend
  logging.pattern.console=%d{yyyy-MM-dd HH:mm:ss.SSS} %-5level [%thread] [%X{traceId:-no-trace}] %logger{36} - %msg%n
  ```
- **`SecurityConfig.java`**:
  - Thêm `"/actuator/prometheus"` cạnh `"/actuator/health"` trong `.permitAll()` để container `prometheus` trong mạng nội bộ `velaro-net` scrape tự do, trong khi `docker/nginx/default.conf` đã có `location ^~ /actuator { return 403; }` bảo vệ từ ngoài.

### 3.3 Prometheus & Grafana trong Docker Compose (`--profile monitoring`)
1. **`docker/prometheus/prometheus.yml`**:
   - `scrape_interval: 15s`
   - Job `velaro-backend`: `metrics_path: '/actuator/prometheus'`, `targets: ['backend:8080']`.
2. **`docker/grafana/provisioning/datasources/prometheus.yml`**:
   - Khai báo datasource `Prometheus` (`uid: prometheus`, `url: http://prometheus:9090`, `isDefault: true`).
3. **`docker/grafana/provisioning/dashboards/dashboards.yml`** + **`docker/grafana/dashboards/velaro-overview.json`**:
   - Auto-load thư mục `/var/lib/grafana/dashboards` khi Grafana khởi động.
   - Dashboard `Velaro Backend Overview` gồm 6 panels trực quan dùng Micrometer metrics chuẩn Spring Boot 3:
     1. HTTP Requests / sec (`rate(http_server_requests_seconds_count{application="velaro-backend"}[1m])`)
     2. HTTP 5xx Error Rate (`rate(http_server_requests_seconds_count{status=~"5.."}[1m])`)
     3. HTTP P95 Latency (`histogram_quantile(0.95, sum(rate(http_server_requests_seconds_bucket[1m])) by (le))`)
     4. JVM Heap Used vs Max (`jvm_memory_used_bytes{area="heap"}` / `jvm_memory_max_bytes{area="heap"}`)
     5. HikariCP Connections (`hikaricp_connections_active`, `hikaricp_connections_idle`, `hikaricp_connections_max`)
     6. Process CPU Usage (`process_cpu_usage`)
4. **`docker-compose.yml` & `.env.docker.example`**:
   - Service `backend`: bổ sung `REDIS_ENABLED: ${REDIS_ENABLED:-true}` và `REDIS_PASSWORD: ${REDIS_PASSWORD:-}`.
   - Thêm service `prometheus` (`prom/prometheus:v2.55.1`, `profiles: ["monitoring"]`, port `${PROMETHEUS_PORT:-9090}:9090`).
   - Thêm service `grafana` (`grafana/grafana:11.3.1`, `profiles: ["monitoring"]`, port `${GRAFANA_PORT:-3001}:3000`, env `GF_SECURITY_ADMIN_USER`, `GF_SECURITY_ADMIN_PASSWORD`, volume `grafana_data`).
   - Thêm `grafana_data:` vào `volumes:`.
5. **`.github/workflows/security-ci.yml`**:
   - Trong `infra-validate`, kiểm tra cả `docker compose --env-file .env.docker.example --profile monitoring config --quiet`.

---

## 4. Rủi ro & Biện pháp kiểm soát (Pitfalls)

1. **`GenericJackson2JsonRedisSerializer` với `List.of()` và `LocalDateTime`**: `ProductResponse` có `LocalDateTime createdAt/updatedAt` và `ProductServiceImpl.getAllProducts()` từng dùng `List.of()`. Giải pháp: cấu hình `ObjectMapper` có `JavaTimeModule` + `DefaultTyping.NON_FINAL`, và đổi `List.of()` sang `new ArrayList<>()` hoặc dùng `unless = "#result == null || #result.isEmpty()"`.
2. **Healthcheck `/actuator/health` khi Redis tắt**: Nếu không tắt `management.health.redis.enabled`, Spring Boot sẽ đánh dấu `DOWN` khi chạy trên Render/Koyeb không có Redis. Đặt `management.health.redis.enabled=${REDIS_ENABLED:false}` để khớp với `app.redis.enabled`.
3. **Secret Scan (Gitleaks)**: Không dùng chuỗi secret giống credential thật trong `.env.docker.example` (Grafana dùng `admin` hoặc biến env) và test files.
4. **Cập nhật `.env` local nếu chạy Docker ngay sau implement**: Nhớ nhắc hoặc đồng bộ `REDIS_ENABLED=true` vào `.env` (hoặc dựa vào default `${REDIS_ENABLED:-true}` trong `docker-compose.yml` nên chạy ngay không cần sửa `.env`).

---

## 5. Constitution Compliance Check

- Tuân thủ kiến trúc Spring Boot 3.3.5 / Java 17 và mô hình `Controller → Service → Repository → DTO` (không expose Entity, không sửa Frontend contract).
- Bảo mật: không hardcode secret, `/actuator/*` bị Edge Nginx chặn `403` từ bên ngoài, JWT logout blacklist hoạt động ngay lập tức.
