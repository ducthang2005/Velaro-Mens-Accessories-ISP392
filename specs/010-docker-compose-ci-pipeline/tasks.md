# Tasks: Hạ tầng Docker Compose Full-Stack, Nginx Edge Proxy, Actuator Healthcheck & GitHub Actions CI/CD Pipeline (`010`)

**Input**: `spec.md`, `plan.md` | **Scope**: Root, `.github/workflows/`, `velaro-backend/velaro-backend/`, `velaro-frontend/`

---

## Phase 1: Backend Actuator, Security & Docker Packaging (`US-01`, `US-04`)

- [x] [T001] [US1] [US4] Cập nhật `velaro-backend/velaro-backend/pom.xml` thêm dependency `spring-boot-starter-actuator` và `com.h2database:h2` (`scope: test`).
- [x] [T002] [US1] [US4] Cập nhật `velaro-backend/velaro-backend/src/main/resources/application.properties`: cấu hình `management.endpoints.web.exposure.include=health,info`, `management.endpoint.health.show-details=when_authorized`, và gỡ các fallback secret mặc định hardcode của `jwt.secret` và `vnpay.hashSecret` (chỉ đọc từ biến môi trường).
- [x] [T003] [US1] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/config/SecurityConfig.java` bổ sung `"/actuator/health"` vào danh sách `permitAll()` để phục vụ Docker/Render healthcheck.
- [x] [T004] [US1] Cập nhật `velaro-backend/velaro-backend/Dockerfile` tối ưu layer cache Maven (`pom.xml` + `mvn dependency:go-offline -B`), cài `curl` ở runtime stage kèm `HEALTHCHECK` tới `/actuator/health`, và xóa file trống `velaro-backend/velaro-backend/docker-compose.yml`.

---

## Phase 2: Frontend SPA Nginx & Full-Stack Docker Compose (`US-01`)

- [x] [T005] [US1] Tạo `velaro-frontend/nginx.conf` cấu hình SPA fallback (`try_files $uri $uri/ /index.html;`) và cache control cho `/assets/`, đồng thời cập nhật `velaro-frontend/Dockerfile` truyền `ARG VITE_API_BASE_URL=/api` và copy `nginx.conf` vào `/etc/nginx/conf.d/default.conf`.
- [x] [T006] [US1] Tạo `docker/nginx/default.conf` làm Edge Reverse Proxy (`:80`): định tuyến `/` → `frontend:80`, `/api/`, `/swagger-ui/`, `/v3/api-docs/` → `backend:8080`, chặn `/actuator/` từ ngoài (`403`), bật Gzip, `client_max_body_size 15m`, gắn header `X-Request-Id` và rate limit per IP (`api_limit`, `auth_limit`).
- [x] [T007] [US1] Tạo `docker-compose.yml` ở thư mục gốc repository với các service `nginx`, `frontend`, `backend`, `redis` (`redis:7-alpine`), và `postgres` (`postgres:16-alpine`, `profiles: ["local-db"]`), kèm network `velaro-net`, volumes `redis_data`, `postgres_data`, và `healthcheck` + `depends_on` điều kiện `service_healthy`.
- [x] [T008] [US1] [US4] Tạo `.env.docker.example` ở thư mục gốc repository liệt kê đầy đủ biến môi trường cần thiết cho Docker Compose (không chứa secret thật).

---

## Phase 3: Backend Test Harness & Unit Tests (`US-02`)

- [x] [T009] [US2] Tạo `velaro-backend/velaro-backend/src/test/resources/application-test.properties` cấu hình H2 in-memory ở chế độ PostgreSQL (`ddl-auto=create-drop`) và toàn bộ biến môi trường giả lập cho test độc lập.
- [x] [T010] [US2] Cập nhật `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/VelaroBackendApplicationTests.java` gắn `@ActiveProfiles("test")` để verify Spring Boot context khởi chạy sạch trên profile `test`.
- [x] [T011] [US2] Tạo `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/OtpServiceTest.java` (JUnit 5) kiểm thử `generateOtp`, `verifyOtp`, cooldown chống spam, giới hạn 5 lần/ngày và flow reset token.
- [x] [T012] [US2] Tạo `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/SessionActivityServiceTest.java` và `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/util/JwtUtilTest.java` (JUnit 5) kiểm thử quản lý phiên hoạt động và sinh/xác thực JWT token.

---

## Phase 4: Frontend ESLint, Vitest & Unit Tests (`US-03`)

- [x] [T013] [US3] Cài đặt devDependencies (`eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`) và bổ sung scripts `"lint"`, `"test"`, `"test:watch"` trong `velaro-frontend/package.json`.
- [x] [T014] [US3] Tạo `velaro-frontend/eslint.config.js` (ESLint 9 flat config cho React 19 + JSX + hooks) và `velaro-frontend/vitest.config.js` + `velaro-frontend/src/test/setup.js` (tách riêng khỏi `vite.config.js` để tránh xung đột `@cloudflare/vite-plugin`).
- [x] [T015] [US3] Tạo `velaro-frontend/src/utils/slugify.test.js` và `velaro-frontend/src/utils/redirectByRole.test.js` kiểm thử chuẩn hóa slug tiếng Việt và điều hướng phân quyền theo role.
- [x] [T016] [US3] Tạo `velaro-frontend/src/guards/ProtectedRoute.test.jsx` kiểm thử bảo vệ route cho trường hợp chưa đăng nhập, sai vai trò, và vai trò hợp lệ.

---

## Phase 5: GitHub Actions CI/CD & Security Workflows (`US-02`, `US-03`, `US-04`)

- [x] [T017] [US2] Nâng cấp `.github/workflows/backend-ci.yml`: trigger cả `push` và `pull_request` (`main`/`master`), chạy job `test` (`mvn -B test`) làm cổng chặn trước job `docker-build-and-deploy` (PR chỉ build check `push: false`, `push` vào `main`/`master` mới push Docker Hub và gọi Render webhook).
- [x] [T018] [US3] Nâng cấp `.github/workflows/frontend-ci.yml`: chạy tuần tự `npm ci` → `npm run lint` → `npm test` → `npm run build`, thêm job `docker-build-check` (`push: false`), và chỉ chạy `deploy` Cloudflare khi `push` lên `main` và các job CI pass.
- [x] [T019] [US4] Tạo `.github/workflows/security-ci.yml` chạy trên `push` và `pull_request`: job `secret-detection` sử dụng Gitleaks CLI open-source (kèm `.gitleaksignore` nếu có false-positive đã xác minh) và job `infra-validate` kiểm tra `docker compose --env-file .env.docker.example config --quiet` + `nginx -t`.

---

## Phase 6: Local Build, Test & Config Verification (`US-01`..`US-04`)

- [x] [T020] [US2] Chạy `mvn -f "velaro-backend/velaro-backend/pom.xml" test` xác nhận toàn bộ Backend test suite pass (`BUILD SUCCESS`, 0 failures/errors).
- [x] [T021] [US3] Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` xác nhận cả 3 bước đạt exit code `0`.
- [x] [T022] [US1] [US4] Kiểm tra cú pháp Docker Compose (`docker compose --env-file .env.docker.example config --quiet` nếu Docker CLI khả dụng), kiểm tra không còn secret hardcode, đánh dấu `[x]` trong `specs/010-docker-compose-ci-pipeline/tasks.md` và báo cáo kết quả.
