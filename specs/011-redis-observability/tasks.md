# Tasks: Tích hợp Redis 7 & Hệ thống Observability (`011`)

**Input**: `spec.md`, `plan.md` | **Scope**: `velaro-backend/velaro-backend/`, `docker-compose.yml`, `docker/prometheus/`, `docker/grafana/`, `.env.docker.example`, `.github/workflows/security-ci.yml`

---

## Phase 1: Dependencies, Redis & Actuator Configuration (`US-01`–`US-04`)

- [x] [T001] [US1] [US3] [US4] Cập nhật `velaro-backend/velaro-backend/pom.xml` thêm `spring-boot-starter-data-redis`, `spring-boot-starter-cache`, và `io.micrometer:micrometer-registry-prometheus`.
- [x] [T002] [US1] [US3] [US4] Cập nhật `velaro-backend/velaro-backend/src/main/resources/application.properties` thêm cấu hình `app.redis.enabled=${REDIS_ENABLED:false}`, `spring.data.redis.*`, `management.health.redis.enabled=${REDIS_ENABLED:false}`, `management.endpoints.web.exposure.include=health,info,prometheus`, `management.metrics.tags.application=velaro-backend`, và `logging.pattern.console` hiển thị `%X{traceId:-no-trace}`.
- [x] [T003] [US1] [US3] Cập nhật `velaro-backend/velaro-backend/src/test/resources/application-test.properties` cấu hình `app.redis.enabled=false` và `management.health.redis.enabled=false` để test suite chạy độc lập không cần Redis daemon.
- [x] [T004] [US3] Tạo `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/config/CacheConfig.java` (`@EnableCaching`) định nghĩa `RedisCacheManager` (JSON serializer hỗ trợ `JavaTimeModule`, prefix `velaro:cache::`, TTL riêng từng cache region) khi `app.redis.enabled=true` và `ConcurrentMapCacheManager` fallback khi `app.redis.enabled=false`.

---

## Phase 2: Redis OTP, Session Sliding TTL & JWT Logout Blacklist (`US-01`, `US-02`)

- [x] [T005] [US1] Nâng cấp `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/OtpService.java` sử dụng `StringRedisTemplate` khi `app.redis.enabled=true` cho OTP (`velaro:otp:*`, TTL 30p), cooldown (`velaro:otp:cooldown:*`, TTL 5p), daily limit (`velaro:otp:daily:*`, atomic `INCR` + TTL hết ngày), và reset token (`velaro:otp:reset:*`, TTL 10p), đồng thời giữ fallback in-memory.
- [x] [T006] [US2] Nâng cấp `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/SessionActivityService.java` lưu phiên trượt 30 phút (`velaro:session:*`) và bổ sung `blacklistToken(String token, long ttlMillis)` / `isTokenBlacklisted(String token)` với key `velaro:jwt:blacklist:{sha256}` (kèm fallback in-memory).
- [x] [T007] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/util/JwtUtil.java` thêm `getRemainingExpirationMs(String token)` và cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/security/filter/JwtFilter.java` kiểm tra `sessionActivityService.isTokenBlacklisted(token)`.
- [x] [T008] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/AuthController.java` bổ sung endpoint `POST /api/auth/logout` thu hồi session và đưa JWT Bearer token hiện tại vào Redis blacklist.

---

## Phase 3: Redis Catalog Caching (`US-03`)

- [x] [T009] [US3] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/CategoryServiceImpl.java` thêm `@Cacheable` (`categories`, `categoryDetail`) và `@CacheEvict` cho các thao tác tạo/cập nhật/xóa.
- [x] [T010] [US3] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/BrandServiceImpl.java` thêm `@Cacheable` (`brands`) và `@CacheEvict` cho các thao tác tạo/cập nhật/xóa.
- [x] [T011] [US3] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/ProductServiceImpl.java` và `ProductImageServiceImpl.java` thêm `@Cacheable` (`products` với `unless = "#result == null || #result.isEmpty()"` + `ArrayList`, `productDetail`) và `@CacheEvict` khi thay đổi sản phẩm, biến thể, hoặc ảnh sản phẩm.

---

## Phase 4: Observability — TraceIdFilter, Prometheus & Grafana (`US-04`)

- [x] [T012] [US4] Tạo `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/security/filter/TraceIdFilter.java` đồng bộ header `X-Trace-Id` / `X-Request-Id` vào SLF4J `MDC` (`traceId`) và response header `X-Trace-Id`.
- [x] [T013] [US4] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/config/SecurityConfig.java` cho phép `"/actuator/prometheus"` nội bộ trong `permitAll()` (vẫn bị Edge Nginx chặn `403` từ bên ngoài).
- [x] [T014] [US4] Tạo `docker/prometheus/prometheus.yml` cấu hình scrape `backend:8080/actuator/prometheus` mỗi 15 giây.
- [x] [T015] [US4] Tạo `docker/grafana/provisioning/datasources/prometheus.yml`, `docker/grafana/provisioning/dashboards/dashboards.yml`, và `docker/grafana/dashboards/velaro-overview.json` (dashboard sẵn có cho HTTP throughput, errors, P95 latency, JVM heap, HikariCP, CPU).
- [x] [T016] [US4] Cập nhật `docker-compose.yml` (thêm `REDIS_ENABLED` & `REDIS_PASSWORD` cho `backend`; thêm `prometheus` & `grafana` dưới `profiles: ["monitoring"]` và volume `grafana_data`), `.env.docker.example`, và `.github/workflows/security-ci.yml` (validate cả `--profile monitoring`).

---

## Phase 5: Automated Tests & Verification (`US-01`–`US-04`)

- [x] [T017] [US1] [US2] Mở rộng `OtpServiceTest.java`, `SessionActivityServiceTest.java` (bao gồm kiểm thử luồng Redis qua Mockito `StringRedisTemplate` và luồng JWT blacklist), và `JwtUtilTest.java` (`getRemainingExpirationMs`).
- [x] [T018] [US4] Tạo `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/security/filter/TraceIdFilterTest.java` kiểm thử đọc `X-Request-Id` / tự sinh `X-Trace-Id` và dọn sạch `MDC` sau request.
- [x] [T019] [US1]–[US4] Chạy `.\mvnw.cmd -B test` trong `velaro-backend/velaro-backend` xác nhận 100% test pass (`BUILD SUCCESS`) và chạy `npm --prefix velaro-frontend run lint`, `test`, `build` xác nhận không ảnh hưởng frontend.
- [x] [T020] [US4] Chạy `docker compose --env-file .env.docker.example --profile monitoring config --quiet` và `docker compose --profile monitoring up -d --build` kiểm chứng Redis keys (`velaro:*`), `/api/auth/logout`, header `X-Trace-Id`, `/actuator/prometheus`, Prometheus (`:9090`), và Grafana (`:3001`).
- [x] [T021] [US1]–[US4] Đánh dấu `[x]` toàn bộ `specs/011-redis-observability/tasks.md` và báo cáo kết quả kèm hướng dẫn kiểm thử.
