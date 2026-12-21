# Feature Specification: Hạ tầng Docker Compose Full-Stack, Nginx Edge Proxy, Actuator Healthcheck & GitHub Actions CI/CD Pipeline

**Feature Branch**: `010-docker-compose-ci-pipeline`
**Created**: 2026-12-01
**Status**: Draft (Review Gate)
**Target Scope**: Root (`docker-compose.yml`, `docker/`, `.env.docker.example`), `.github/workflows/`, `velaro-backend/velaro-backend/`, `velaro-frontend/`

---

## Bối cảnh & Hiện trạng dự án

Dự án **Velaro Men's Accessories** hiện đang vận hành theo kiến trúc Monolith (Spring Boot 3.3.5 / Java 17 + React 19 / Vite 8 / Tailwind CSS v4) với các khoảng trống hạ tầng và kiểm thử sau:

1. **Docker & Containerization chưa đồng bộ**:
   - Đã có 2 Dockerfile riêng lẻ tại `velaro-backend/velaro-backend/Dockerfile` (đang build `-DskipTests`, thiếu công cụ healthcheck) và `velaro-frontend/Dockerfile` (chạy `nginx:alpine` nhưng chưa có `nginx.conf` cho React Router SPA fallback nên reload route con dễ bị 404).
   - Chưa có `docker-compose.yml` ở thư mục gốc để dựng đồng bộ toàn bộ stack; file `velaro-backend/velaro-backend/docker-compose.yml` hiện đang trống (0 bytes).
   - Chưa có container **Redis 7** (để chuẩn bị hạ tầng cho Phase 3) và **PostgreSQL 16** local-profile để dev/test độc lập khi không muốn nối trực tiếp DB Supabase.
   - Chưa có **Nginx Reverse Proxy (Edge)** làm entrypoint duy nhất (`:80`) xử lý routing `/api/*` → Backend, `/` → Frontend SPA, Gzip, `X-Request-Id`, và Rate Limit IP.
2. **Backend chưa có Healthcheck chuẩn & Test Harness**:
   - Chưa tích hợp `spring-boot-starter-actuator` (`/actuator/health`) cho Docker/Render healthcheck.
   - `application.properties` còn fallback secret mặc định cho `jwt.secret` và `vnpay.hashSecret`.
   - Mới có 2 file test (`VelaroBackendApplicationTests`, `AddressVerificationServiceImplTest`) và chưa có profile `test` chạy H2 độc lập.
3. **Frontend chưa có Lint & Unit Test**:
   - `velaro-frontend/package.json` chưa có ESLint và Vitest (`"test"` đang báo lỗi mặc định).
4. **GitHub Actions CI/CD còn thiếu cổng kiểm soát chất lượng**:
   - `.github/workflows/backend-ci.yml` chỉ trigger `push` vào `main/master`, không chạy trên `pull_request` và không chạy `mvn test`.
   - `.github/workflows/frontend-ci.yml` chỉ chạy `npm run build`, chưa chạy `lint` và `test`.
   - Chưa có workflow quét lộ secret (Gitleaks) và validate cấu hình Docker Compose / Nginx.

---

## User Stories

### US-01: Docker Compose Full-Stack & Nginx Edge Reverse Proxy
Là Developer/Reviewer, tôi muốn khởi động toàn bộ stack Velaro (Nginx Edge + Frontend SPA + Spring Boot Backend + Redis 7 + tùy chọn PostgreSQL 16 qua profile `local-db`) chỉ bằng một lệnh `docker compose up -d --build`, truy cập thống nhất qua cổng `:80`, reload bất kỳ route React nào không bị 404, và kiểm tra tình trạng sống/chết qua `/actuator/health`.

**Acceptance Scenarios**:
1. **Given** root repo chưa có `docker-compose.yml` và `docker/nginx/default.conf`, **When** chạy `docker compose --env-file .env.docker.example config --quiet`, **Then** cấu hình Compose hợp lệ (exit code `0`), định nghĩa rõ network `velaro-net`, volume `redis_data`, `postgres_data`, và `depends_on` điều kiện `service_healthy`.
2. **Given** hệ thống đang chạy qua Nginx Edge (`:80`), **When** người dùng truy cập `/products/123` rồi tải lại trang (F5), **Then** `velaro-frontend/nginx.conf` fallback về `/index.html` không trả 404; các request `/api/**` được proxy sang `backend:8080` kèm header `X-Request-Id` và rate limit per IP; các request `/actuator/**` từ bên ngoài bị Nginx chặn (`403`).
3. **Given** developer muốn chạy database hoàn toàn offline, **When** chạy `docker compose --profile local-db up -d`, **Then** container `postgres:16-alpine` khởi chạy healthy trên mạng nội bộ để backend kết nối.

### US-02: Backend Automated Testing & CI Gate
Là Developer, tôi muốn mọi `push` và `pull_request` tác động tới `velaro-backend/**` tự động chạy JUnit 5 + Mockito trên GitHub Actions (độc lập với DB Supabase thật thông qua profile `test` dùng H2 chế độ PostgreSQL) và verify build Docker image trước khi cho phép deploy lên Docker Hub & Render.

**Acceptance Scenarios**:
1. **Given** `src/test/resources/application-test.properties` cấu hình H2 (`MODE=PostgreSQL`) và các biến môi trường giả lập cho test, **When** chạy `mvn -f "velaro-backend/velaro-backend/pom.xml" test`, **Then** toàn bộ test suite (`VelaroBackendApplicationTests`, `AddressVerificationServiceImplTest`, `OtpServiceTest`, `SessionActivityServiceTest`, `JwtUtilTest`) pass 100% không cần Internet hay kết nối Supabase.
2. **Given** một PR hoặc commit đẩy lên nhánh bất kỳ/nhánh `main`, **When** workflow `backend-ci.yml` kích hoạt, **Then** job `test` chạy trước; nếu `test` fail thì job build/push Docker image và trigger Render webhook bị chặn hoàn toàn.

### US-03: Frontend ESLint, Vitest & CI Gate
Là Developer, tôi muốn mọi `push` và `pull_request` tác động tới `velaro-frontend/**` tự động chạy ESLint, Vitest unit tests, Vite production build và kiểm tra build Docker image trước khi deploy lên Cloudflare Workers/Pages.

**Acceptance Scenarios**:
1. **Given** `velaro-frontend/` đã cấu hình `eslint.config.js` và `vitest.config.js` (tách riêng khỏi `vite.config.js` để không xung đột `@cloudflare/vite-plugin`), **When** chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build`, **Then** cả 3 lệnh đều kết thúc với exit code `0`.
2. **Given** workflow `frontend-ci.yml` kích hoạt trên `pull_request` hoặc `push`, **When** bất kỳ bước `lint`, `test`, `build` nào lỗi, **Then** workflow fail và job `deploy` lên Cloudflare không được phép chạy.

### US-04: Security Secret Detection & Infra Validation CI
Là Team Lead/Developer, tôi muốn mọi `push` và `pull_request` tự động quét lộ secret bằng Gitleaks CLI open-source và kiểm tra cú pháp `docker compose config` + `nginx -t`, đồng thời loại bỏ các giá trị secret fallback hardcode trong `application.properties` để tuân thủ Hiến pháp mục III.

**Acceptance Scenarios**:
1. **Given** `application.properties` trước đây có fallback mặc định cho `jwt.secret` và `vnpay.hashSecret`, **When** dọn bỏ các fallback nhạy cảm này (chỉ đọc từ biến môi trường / `.env` / `application-test.properties`), **Then** mã nguồn không còn chứa chuỗi secret nhạy cảm hardcode.
2. **Given** workflow `.github/workflows/security-ci.yml`, **When** chạy trên `push` hoặc `pull_request`, **Then** job `secret-detection` quét toàn bộ repo bằng Gitleaks CLI (không cần license key thương mại) và job `infra-validate` kiểm tra hợp lệ `docker-compose.yml` cùng cấu hình Nginx.

---

## Functional Requirements

- **FR-01**: Tạo `docker-compose.yml` ở root repository gồm 4 service mặc định (`nginx`, `frontend`, `backend`, `redis`) và 1 service tùy chọn (`postgres` gắn `profiles: ["local-db"]`), dùng bridge network `velaro-net`, named volumes `redis_data` và `postgres_data`, cấu hình `healthcheck` cho từng service và `depends_on` với `condition: service_healthy`.
- **FR-02**: Tạo `docker/nginx/default.conf` cho container Edge Nginx (`:80`):
  - Proxy `/` → `http://frontend:80`
  - Proxy `/api/`, `/swagger-ui/`, `/v3/api-docs/` → `http://backend:8080`
  - Chặn `/actuator/` từ truy cập ngoài (`return 403;`)
  - Bật Gzip compression, `client_max_body_size 15m`, forward `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`, và gắn `X-Request-Id` (`$request_id`)
  - Cấu hình `limit_req_zone` rate limit per IP cho `/api/auth/` và `/api/`.
- **FR-03**: Tạo `velaro-frontend/nginx.conf` cấu hình SPA fallback (`try_files $uri $uri/ /index.html;`) và cache control cho static assets; cập nhật `velaro-frontend/Dockerfile` hỗ trợ `ARG VITE_API_BASE_URL=/api`, copy `nginx.conf`, và cấu hình healthcheck.
- **FR-04**: Cập nhật `velaro-backend/velaro-backend/Dockerfile` tối ưu layer cache Maven (`pom.xml` + `mvn dependency:go-offline`), cài `curl` ở runtime stage để phục vụ healthcheck, và xóa file rỗng `velaro-backend/velaro-backend/docker-compose.yml`.
- **FR-05**: Thêm `spring-boot-starter-actuator` vào `velaro-backend/velaro-backend/pom.xml`; cấu hình `management.endpoints.web.exposure.include=health,info` và `management.endpoint.health.show-details=when_authorized` trong `application.properties`; mở `permitAll()` duy nhất cho `/actuator/health` trong `SecurityConfig.java`.
- **FR-06**: Tạo `.env.docker.example` ở root mô tả đầy đủ biến môi trường (DB, Redis, JWT, R2, Brevo, Gemini, VNPay, GHN, Frontend/Backend URL) với giá trị placeholder an toàn; gỡ fallback secret mặc định của `jwt.secret` và `vnpay.hashSecret` trong `application.properties`.
- **FR-07**: Thiết lập Backend Test Harness:
  - Thêm `com.h2database:h2` (`scope: test`) vào `pom.xml`.
  - Tạo `velaro-backend/velaro-backend/src/test/resources/application-test.properties` chạy H2 ở chế độ PostgreSQL (`ddl-auto=create-drop`) và cung cấp cấu hình giả lập cho các biến môi trường.
  - Cập nhật `VelaroBackendApplicationTests.java` sử dụng `@ActiveProfiles("test")`.
  - Bổ sung 3 bộ unit test JUnit 5 + Mockito: `OtpServiceTest`, `SessionActivityServiceTest`, `JwtUtilTest`.
- **FR-08**: Thiết lập Frontend Lint & Test Harness trong `velaro-frontend/`:
  - Cài devDependencies: `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`.
  - Tạo `velaro-frontend/eslint.config.js`, `velaro-frontend/vitest.config.js`, `velaro-frontend/src/test/setup.js`.
  - Cập nhật `package.json` thêm scripts `lint`, `test`, `test:watch`.
  - Viết 3 file unit test: `src/utils/slugify.test.js`, `src/utils/redirectByRole.test.js`, `src/guards/ProtectedRoute.test.jsx`.
- **FR-09**: Nâng cấp `.github/workflows/backend-ci.yml` và `.github/workflows/frontend-ci.yml`:
  - Trigger trên cả `push` (mọi nhánh hoặc các nhánh chính + feature) và `pull_request` vào `main`/`master`.
  - Tách rõ **CI Gate** (`test`, `lint`, `build`, `docker-build-check` với `push: false` trên PR) và **CD Deploy** (`needs` các CI job, chỉ chạy khi `push` lên `main`/`master` và có đủ secrets).
- **FR-10**: Tạo `.github/workflows/security-ci.yml` chạy trên `push` & `pull_request`:
  - Job `secret-detection`: chạy Gitleaks CLI open-source (kèm `.gitleaksignore` nếu có false-positive trong test fixtures).
  - Job `infra-validate`: chạy `docker compose --env-file .env.docker.example config --quiet` và kiểm tra cú pháp Nginx config bằng `nginx -t`.

---

## Success Criteria

- **SC-01**: `docker compose --env-file .env.docker.example config --quiet` trả về exit code `0`; khi khởi chạy stack với file `.env` hợp lệ, các container `nginx`, `frontend`, `backend`, `redis` đều đạt trạng thái `healthy` và `/actuator/health` nội bộ trả `UP`.
- **SC-02**: `mvn -f "velaro-backend/velaro-backend/pom.xml" test` đạt `BUILD SUCCESS` với 100% test pass (0 errors, 0 failures) mà không cần kết nối mạng tới Supabase.
- **SC-03**: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` đều đạt exit code `0`.
- **SC-04**: Tất cả workflow trong `.github/workflows/` (`backend-ci.yml`, `frontend-ci.yml`, `security-ci.yml`) hợp lệ cú pháp YAML, chạy được CI trên commit/PR và chặn CD nếu CI thất bại.
- **SC-05**: Không có secret thật hardcode trong `application.properties`, `.env.docker.example`, test files hay workflows.
- **SC-06**: Toàn bộ luồng nghiệp vụ hiện tại của Velaro (Auth, Products, Cart, Orders, VNPay, SePay, GHN, AI Chat) được giữ nguyên vẹn không bị phá vỡ.
