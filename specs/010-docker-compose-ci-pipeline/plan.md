# Implementation Plan: Hạ tầng Docker Compose Full-Stack, Nginx Edge Proxy, Actuator Healthcheck & GitHub Actions CI/CD Pipeline

**Feature Branch**: `010-docker-compose-ci-pipeline`
**Spec**: [spec.md](./spec.md)
**Scope**: Root (`docker-compose.yml`, `docker/`, `.env.docker.example`), `.github/workflows/`, `velaro-backend/velaro-backend/`, `velaro-frontend/`

---

## 1. Tổng quan Kiến trúc (Monolith Containerized & CI/CD Pipeline)

### 1.1 Kiến trúc Runtime Docker Compose (Phase 1)

```text
                    ┌──────────────────────────────────────┐
   Client (:80) ──► │  nginx (Edge Reverse Proxy :80)      │
                    │  - Gzip, Rate Limit IP, X-Request-Id │
                    │  - Block /actuator/* (403)           │
                    └──────────┬──────────────────┬────────┘
                               │ /                │ /api/*, /swagger-ui/*
                               ▼                  ▼
                    ┌──────────────────┐  ┌──────────────────────────┐
                    │ frontend         │  │ backend (Spring Boot 3)  │
                    │ nginx:alpine :80 │  │ Java 17 (:8080)          │
                    │ SPA fallback     │  │ /actuator/health         │
                    └──────────────────┘  └───────┬──────────┬───────┘
                                                  │          │
                                                  ▼          ▼
                                      ┌───────────────┐  ┌────────────────────────┐
                                      │ redis:7-alpine│  │ Supabase Postgres      │
                                      │ (:6379)       │  │ OR postgres:16-alpine  │
                                      └───────────────┘  │ (--profile local-db)   │
                                                         └────────────────────────┘
```

### 1.2 Kiến trúc GitHub Actions CI/CD (Phase 2)

```text
  [Push / Pull Request]
          │
          ├──► backend-ci.yml
          │      └── Job 1: test (JDK 17, mvn test -B với H2 profile test)
          │      └── Job 2: docker-build-check (PR: push=false | main: push Docker Hub + Render hook)
          │
          ├──► frontend-ci.yml
          │      └── Job 1: quality-and-build (Node 22, npm ci -> lint -> test -> build)
          │      └── Job 2: docker-build-check (PR/push: build kiểm tra Dockerfile)
          │      └── Job 3: deploy (chỉ push main & đủ Cloudflare secrets)
          │
          └──► security-ci.yml
                 ├── Job 1: secret-detection (Gitleaks CLI open-source)
                 └── Job 2: infra-validate (docker compose config + nginx -t)
```

---

## 2. Chi tiết Thiết kế Phase 1: Docker Compose + Nginx Edge + Actuator

### 2.1 Backend Healthcheck & Secret Hygiene (`velaro-backend/velaro-backend/`)
1. **`pom.xml`**:
   - Thêm `org.springframework.boot:spring-boot-starter-actuator`.
   - Thêm `com.h2database:h2` với `<scope>test</scope>` (dùng cho Phase 2 test isolation).
2. **`src/main/resources/application.properties`**:
   - Bật Actuator:
     ```properties
     management.endpoints.web.exposure.include=health,info
     management.endpoint.health.show-details=when_authorized
     ```
   - Loại bỏ fallback secret hardcode ở `jwt.secret=${JWT_SECRET:}` và `vnpay.hashSecret=${VNPAY_HASH_SECRET:}` (giá trị thực lấy từ `.env` / biến môi trường runtime, và giá trị giả lập dùng trong `application-test.properties`).
3. **`src/main/java/com/velaro/velaro_backend/config/SecurityConfig.java`**:
   - Thêm `"/actuator/health"` vào `.requestMatchers(...).permitAll()` để Docker healthcheck và Render kiểm tra liveness/readiness. Các endpoint actuator khác (nếu bật sau này) vẫn bị chặn bởi `.anyRequest().authenticated()` và Edge Nginx (`403`).
4. **`velaro-backend/velaro-backend/Dockerfile`**:
   - Tối ưu cache Maven: copy `pom.xml` trước, chạy `mvn dependency:go-offline -B`, sau đó mới copy `src` và build `mvn clean package -DskipTests` (việc chạy unit test đã do CI test job đảm nhiệm trước khi build image).
   - Runtime stage (`eclipse-temurin:17-jre`): cài `curl` (qua `apt-get` dọn cache sạch) và thêm `HEALTHCHECK` gọi `http://localhost:8080/actuator/health`.
5. Xóa file trống `velaro-backend/velaro-backend/docker-compose.yml` (0 bytes) để tránh nhầm lẫn với `docker-compose.yml` ở root.

### 2.2 Frontend SPA Nginx & Dockerfile (`velaro-frontend/`)
1. **`velaro-frontend/nginx.conf`**:
   - Serve `/usr/share/nginx/html`.
   - SPA fallback: `location / { try_files $uri $uri/ /index.html; }`.
   - Cache dài hạn (`expires 1y; add_header Cache-Control "public, immutable";`) cho `/assets/` và static files.
2. **`velaro-frontend/Dockerfile`**:
   - Nhận `ARG VITE_API_BASE_URL=/api` và gán `ENV VITE_API_BASE_URL=$VITE_API_BASE_URL` trước khi `RUN npm run build` để SPA gọi qua Nginx Edge `/api` khi chạy Docker Compose.
   - Copy `nginx.conf` vào `/etc/nginx/conf.d/default.conf`.

### 2.3 Nginx Edge & Docker Compose ở Root
1. **`docker/nginx/default.conf`**:
   - Định nghĩa `limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;` và `zone=auth_limit:10m rate=5r/s;`.
   - Bật `gzip on;` cho text/css/js/json/svg.
   - `client_max_body_size 15m;` (khớp limit upload 10MB của Spring + multipart overhead).
   - `location /actuator/` → `return 403;`.
   - `location /api/auth/` → `limit_req zone=auth_limit burst=10 nodelay;` + proxy `http://backend:8080`.
   - `location /api/` → `limit_req zone=api_limit burst=30 nodelay;` + proxy `http://backend:8080` kèm headers `Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Request-Id $request_id`.
   - `location /swagger-ui/` & `/v3/api-docs/` → proxy `http://backend:8080`.
   - `location /` → proxy `http://frontend:80`.
2. **`docker-compose.yml`**:
   - Services:
     - `redis` (`redis:7-alpine`, appendonly yes, volume `redis_data`, healthcheck `redis-cli ping`).
     - `postgres` (`postgres:16-alpine`, `profiles: ["local-db"]`, volume `postgres_data`, healthcheck `pg_isready`).
     - `backend` (build `./velaro-backend/velaro-backend`, env từ `.env` hoặc biến môi trường, `depends_on: redis: service_healthy`, healthcheck `/actuator/health`).
     - `frontend` (build `./velaro-frontend` với `VITE_API_BASE_URL=/api`, healthcheck `wget -qO- http://127.0.0.1/ >/dev/null`).
     - `nginx` (`nginx:1.27-alpine`, port `${NGINX_PORT:-80}:80`, mount `./docker/nginx/default.conf`, `depends_on` `frontend` & `backend` `service_healthy`).
3. **`.env.docker.example`**:
   - File mẫu không chứa secret thật, hướng dẫn đầy đủ biến cho PostgreSQL (Supabase hoặc `local-db`), Redis, JWT, R2, Brevo, Gemini, VNPay, GHN, URLs.

---

## 3. Chi tiết Thiết kế Phase 2: Test Harness & GitHub Actions CI/CD

### 3.1 Backend Test Harness (`velaro-backend/velaro-backend/src/test/`)
1. **`src/test/resources/application-test.properties`**:
   - Datasource H2 in-memory chế độ PostgreSQL: `jdbc:h2:mem:velaro_test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH`.
   - `spring.jpa.hibernate.ddl-auto=create-drop`, `spring.jpa.show-sql=false`.
   - Cung cấp các giá trị test-only cho `jwt.secret`, `vnpay.*`, `cloudflare.r2.*`, `brevo.*`, `gemini.*`, `ghn.*`.
2. **Cập nhật & Bổ sung Test Suite**:
   - `VelaroBackendApplicationTests.java`: thêm `@ActiveProfiles("test")`.
   - `OtpServiceTest.java` (JUnit 5): kiểm tra `generateOtp` sinh 6 chữ số, `verifyOtp` đúng/sai, cooldown spam check, giới hạn 5 lần/ngày, reset token flow.
   - `SessionActivityServiceTest.java` (JUnit 5): kiểm tra `isSessionValid` lần đầu, `updateActivity`, và `invalidateSession`.
   - `JwtUtilTest.java` (JUnit 5): kiểm tra sinh JWT token, trích xuất email/role, kiểm tra token hợp lệ & token sai chữ ký.
   - Giữ nguyên `AddressVerificationServiceImplTest.java` đang có.

### 3.2 Frontend Lint & Test Harness (`velaro-frontend/`)
1. **Dependencies (`devDependencies` trong `package.json`)**:
   - ESLint 9: `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`.
   - Testing: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`.
2. **Configs**:
   - `velaro-frontend/eslint.config.js`: Flat config cho `src/**/*.{js,jsx}` (React 19, ES2022+, `eslint-plugin-react-hooks`). Đặt `no-unused-vars` ở mức `warn` (hoặc bỏ qua biến viết hoa/React) nếu codebase cũ có nhiều biến chưa dọn để CI kiểm soát được lỗi nghiêm trọng (`no-undef`, syntax, rules of hooks) mà không vỡ build ngay từ ngày đầu.
   - `velaro-frontend/vitest.config.js`: Cấu hình độc lập dùng `@vitejs/plugin-react` + `environment: 'jsdom'` + `setupFiles: './src/test/setup.js'` (tránh nạp `@cloudflare/vite-plugin` từ `vite.config.js` khi chạy test).
   - `velaro-frontend/src/test/setup.js`: `import '@testing-library/jest-dom/vitest';`.
3. **Scripts trong `velaro-frontend/package.json`**:
   - `"lint": "eslint ."`
   - `"test": "vitest run"`
   - `"test:watch": "vitest"`
4. **Unit Tests (`velaro-frontend/src/`)**:
   - `src/utils/slugify.test.js`: test chuẩn hóa tiếng Việt có dấu, ký tự đặc biệt, khoảng trắng.
   - `src/utils/redirectByRole.test.js`: test điều hướng theo các role `ADMIN`, `MANAGER`, `STAFF`, `CUSTOMER`, và fallback mặc định.
   - `src/guards/ProtectedRoute.test.jsx`: test chặn người dùng chưa đăng nhập, sai role, và cho phép render children khi hợp lệ.

### 3.3 GitHub Actions Workflows (`.github/workflows/`)
1. **`.github/workflows/backend-ci.yml`**:
   - `on`: `push` (mọi nhánh với paths `velaro-backend/**`, `.github/workflows/backend-ci.yml`) & `pull_request` (`branches: [main, master]`).
   - Job `test`: JDK 17 (`temurin` + cache `maven`), chạy `mvn -B test` tại `velaro-backend/velaro-backend`.
   - Job `docker-build-and-deploy` (`needs: test`):
     - Build Docker image (luôn chạy trên cả PR lẫn push để verify Dockerfile, chỉ `push: true` khi `github.event_name == 'push'` và nhánh `main`/`master` và có `DOCKERHUB_USERNAME`/`DOCKERHUB_TOKEN`).
     - Trigger Render webhook chỉ khi `push` lên `production` và có `RENDER_DEPLOY_HOOK`.
2. **`.github/workflows/frontend-ci.yml`**:
   - `on`: `push` & `pull_request` (`branches: [main, master]`, paths `velaro-frontend/**`, `.github/workflows/frontend-ci.yml`).
   - Job `quality-and-build`: Node 22 + cache npm → `npm ci` → `npm run lint` → `npm test` → `npm run build`.
   - Job `docker-build-check` (`needs: quality-and-build`): build thử `velaro-frontend/Dockerfile` (`push: false`).
   - Job `deploy` (`needs: [quality-and-build, docker-build-check]`): chỉ chạy khi `github.event_name == 'push'` trên `main` và có `CLOUDFLARE_API_TOKEN`.
3. **`.github/workflows/security-ci.yml`**:
   - `on`: `push` & `pull_request` (`branches: [main, master]`).
   - Job `secret-detection`: tải & chạy binary `gitleaks` CLI (open-source, không cần license key) quét commit/history (`gitleaks detect --source . --verbose --redact`). Thêm `.gitleaksignore` nếu cần whitelist chuỗi giả lập trong file test.
   - Job `infra-validate`: chạy `docker compose --env-file .env.docker.example config --quiet` và kiểm tra cú pháp `velaro-frontend/nginx.conf` / `docker/nginx/default.conf` bằng container `nginx:1.27-alpine`.

---

## 4. Rủi ro & Biện pháp kiểm soát (Technical Pitfalls)

1. **H2 Compatibility với Hibernate Config cũ**: `application.properties` đang bật `PhysicalNamingStrategyStandardImpl` và `globally_quoted_identifiers=true`. Khi chạy `@SpringBootTest` trên H2 trong `application-test.properties`, cần dùng `jdbc:h2:mem:velaro_test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;NON_KEYWORDS=USER,ORDER` để tránh lỗi reserved keyword / quoted identifier của H2.
2. **Xung đột `@cloudflare/vite-plugin` với Vitest**: Không dùng chung `vite.config.js` cho Vitest; tạo riêng `vitest.config.js` chỉ nạp `@vitejs/plugin-react`.
3. **Gỡ fallback `jwt.secret` & `vnpay.hashSecret` trong `application.properties`**: Đảm bảo các file test dùng `application-test.properties`, còn file `.env` local (đã gitignore) và biến môi trường Render vẫn giữ nguyên cơ chế inject.
4. **Gitleaks quét lịch sử Git cũ**: Nếu lịch sử commit cũ từng lỡ chứa chuỗi giống key, cấu hình `.gitleaksignore` theo fingerprint cụ thể (hoặc `--log-opts`) sau khi xác nhận, tuyệt đối không bỏ qua kiểm tra code mới.

---

## 5. Constitution Compliance Check

- **Mục I (Architecture & Tech Stack)**: Giữ nguyên Spring Boot 3.3.5 / Java 17 và React 19 / Vite 8 / Tailwind CSS v4 / Axios (`VITE_API_BASE_URL`). Không thay đổi kiến trúc 3 lớp hay expose JPA entity.
- **Mục II (Payments & Logistics)**: Không chạm vào logic VNPay, SePay, GHN; chỉ chuẩn hóa việc đọc secret qua env var.
- **Mục III (Security & RBAC)**: Chỉ mở `/actuator/health` để Docker/Render kiểm tra sức khỏe; chặn `/actuator/*` từ Edge Nginx; loại bỏ fallback secret hardcode khỏi `application.properties`.
- **Mục IV (Quality Gates)**: Sau implement sẽ verify `mvn test`, `npm run lint`, `npm test`, `npm run build`, và `docker compose config`.
