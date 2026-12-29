# Velaro — Men's Accessories E-Commerce Platform

[![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)](https://adoptium.net/)
[![Spring Boot 3.3.5](https://img.shields.io/badge/Spring%20Boot-3.3.5-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16%20%2F%20Supabase-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis 7](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io/)
[![Flyway](https://img.shields.io/badge/Flyway-Migrations-CC0200?logo=flyway&logoColor=white)](https://flywaydb.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

**Velaro** là nền tảng thương mại điện tử phụ kiện thời trang nam (đồng hồ, ví da, thắt lưng, cà vạt, kính mát và bộ sản phẩm combo) theo kiến trúc **Modular Monolith** chuẩn production, tích hợp **AI Stylist (`gemini-2.5-flash`)**, **thông báo thời gian thực** (**SSE** + **Transactional Outbox** + **Campaign Fanout Worker**), thanh toán đa kênh (**VNPAY Sandbox**, **SePay VietQR** webhook + pull sync, **COD**), vận chuyển & bản đồ (**GHN Sandbox**, **Goong Maps REST API v2** kèm fallback ArcGIS/Nominatim/Photon), **Redis 7**, **Flyway Migrations (`V1 → V9`)**, **Cloudflare R2**, **Brevo Email API**, **Nginx Edge Proxy**, **Prometheus + Grafana + Alert Rules** và **GitHub Actions CI/CD** (kèm branch promotion guard).

- **Live Demo (Frontend)**: [https://velaro-mens-accessories.vercel.app](https://velaro-mens-accessories.vercel.app)
- **Môn học**: ISP392 — Information System Programming Project (Đại học FPT)

---

## Mục Lục

1. [Kiến Trúc Hệ Thống](#1-kiến-trúc-hệ-thống)
2. [Công Nghệ Sử Dụng](#2-công-nghệ-sử-dụng)
3. [Tính Năng Theo Phân Quyền (RBAC)](#3-tính-năng-theo-phân-quyền-rbac)
4. [Cấu Trúc Thư Mục](#4-cấu-trúc-thư-mục)
5. [Hướng Dẫn Cài Đặt & Chạy Dự Án](#5-hướng-dẫn-cài-đặt--chạy-dự-án)
6. [Kiểm Thử, Luồng Nhánh & CI/CD Pipeline](#6-kiểm-thử-luồng-nhánh--cicd-pipeline)
7. [API Docs & Observability](#7-api-docs--observability)

---

## 1. Kiến Trúc Hệ Thống

```mermaid
flowchart LR
    Client["Client Browser<br/>(Public / Customer / Staff / Manager / Admin)"]
    Nginx["Nginx Edge Proxy (:80)<br/>Gzip · Rate Limit · SSE Stream<br/>Security Headers · Block /actuator/* (403)"]
    Frontend["Frontend Container (:80)<br/>React 19 · Vite 8 · Tailwind v4<br/>SPA Fallback"]
    Backend["Backend Monolith (:8080)<br/>Spring Boot 3.3.5 · Java 17<br/>TraceIdFilter · JWT · SSE/Outbox · Flyway"]
    Redis["Redis 7 (:6379)<br/>OTP · Session TTL · JWT Blacklist<br/>SSE Pub/Sub · Catalog Cache"]
    DB["PostgreSQL 16 / Supabase<br/>31 Tables · Flyway V1→V9<br/>ddl-auto=validate"]
    Prom["Prometheus (:9090)<br/>Alert Rules (--profile monitoring)"]
    Graf["Grafana (:3001)<br/>Velaro Overview Dashboard"]
    Ext["External Services<br/>VNPAY · SePay · GHN · Goong Maps<br/>Cloudflare R2 · Brevo · Gemini AI"]

    Client --> Nginx
    Nginx -->|"/"| Frontend
    Nginx -->|"/api/*, /api/notifications/stream, /swagger-ui/*"| Backend
    Backend --> Redis
    Backend --> DB
    Backend --> Ext
    Prom -->|"/actuator/prometheus"| Backend
    Graf --> Prom
```

---

## 2. Công Nghệ Sử Dụng

| Tầng | Công nghệ | Vai trò chính |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide Icons, `@react-oauth/google`, `@cloudflare/vite-plugin` | SPA tối ưu hiệu năng (route code-splitting, lazy Google OAuth, hero image preload), giao diện responsive phân quyền RBAC |
| **Backend** | Java 17, Spring Boot 3.3.5, Spring Data JPA, Spring Security (JWT), ModelMapper, Springdoc OpenAPI 2.6 | Kiến trúc 3 lớp (`Controller → Service → Repository`), DTO tách biệt hoàn toàn khỏi JPA Entity, chống brute-force đăng nhập (`LoginAttemptService`) |
| **Database & Migration** | PostgreSQL 16 (Supabase / Local Docker), Flyway (`flyway-core` + `flyway-database-postgresql`) | **31 bảng**, Flyway **`V1` → `V9`** (`V1` baseline, `V2`–`V9` incremental migrations), `ddl-auto=validate`, `baseline-on-migrate=true` |
| **Cache, Realtime & Async** | Redis 7 (`spring-boot-starter-data-redis`, `spring-boot-starter-cache`), SSE (`SseEmitterRegistry`), Transactional Outbox (`EmailDeliveryWorker`, `CampaignFanoutWorker`) | OTP/cooldown/giới hạn ngày có TTL, sliding session, JWT logout blacklist (`POST /api/auth/logout`), catalog cache, SSE stream tickets & Redis Pub/Sub (tự động fallback in-memory khi `REDIS_ENABLED=false`) |
| **Edge, Container & Deploy** | Docker, Docker Compose, Nginx 1.27 Alpine, Vercel / Cloudflare Workers (`wrangler.jsonc`), Render | Edge reverse proxy `:80`, security headers, rate limit `/api` & `/api/auth`, SSE unbuffered tại `/api/notifications/stream`, chặn `/actuator/*`; deploy Frontend trên **Vercel / Cloudflare Workers** & Backend trên **Render** |
| **Observability** | Spring Boot Actuator, Micrometer Prometheus + Alert Rules (`docker/prometheus/alert-rules.yml`), Grafana 11.3, `TraceIdFilter` (SLF4J MDC) | Metrics HTTP/JVM/HikariCP/CPU, đồng bộ `X-Trace-Id` xuyên suốt Nginx → Backend log, dashboard dựng sẵn, bảo vệ scrape `/actuator/prometheus` bằng `PROMETHEUS_SCRAPE_TOKEN` |
| **Testing & CI/CD** | JUnit 5, Mockito, H2 (PostgreSQL mode — 20 test classes), **ESLint 10**, **Vitest 5**, Testing Library (13 test suites), **k6** (`tests/load-test.js`), Gitleaks, Trivy, `npm audit`, GitHub Actions (4 workflows) | Tự động test, lint, build, quét secret/lỗ hổng, kiểm tra Docker/Nginx config và bảo vệ luồng PR trước khi deploy |
| **Tích hợp đối tác** | **VNPAY Sandbox**, **SePay VietQR** (webhook + Pull Sync), **GHN Sandbox**, **Goong Maps REST API v2** (fallback ArcGIS/Nominatim/Photon), **Cloudflare R2**, **Brevo Email API**, **Google Gemini (`gemini-2.5-flash`)** | Thanh toán online/chuyển khoản/COD, tính phí & tạo vận đơn, gợi ý & xác thực địa chỉ, lưu trữ ảnh (avatars, brands, products, backups), gửi email OTP/thông báo, AI tư vấn phối đồ |

---

## 3. Tính Năng Theo Phân Quyền (RBAC)

- **Public (Khách vãng lai)**
  - Duyệt danh mục, thương hiệu, sản phẩm, bộ sưu tập combo (ảnh collage, hiển thị tồn kho theo biến thể, **Mua ngay** cho sản phẩm lẻ và combo).
  - Tìm kiếm thông minh không phân biệt dấu tiếng Việt kèm gợi ý autocomplete, xem đánh giá sản phẩm.
  - Xem trang chính sách (*Hướng dẫn mua hàng*, *Chính sách đổi trả*, *Điều khoản dịch vụ*), gửi form liên hệ tạo phiếu hỗ trợ.
  - Trò chuyện với **AI Stylist** (Google Gemini) để nhận gợi ý phối phụ kiện theo trang phục và dịp sử dụng.
- **Customer (Khách hàng)**
  - Đăng ký / đăng nhập qua Email OTP (Brevo) hoặc Google OAuth2, quên mật khẩu, đăng xuất an toàn với JWT blacklist (`POST /api/auth/logout`).
  - Quản lý hồ sơ cá nhân & sổ địa chỉ có gợi ý, xác thực địa giới bằng **Goong Maps** (tự động fallback ArcGIS/Nominatim/Photon).
  - Giỏ hàng (sản phẩm lẻ & combo), ví mã giảm giá (`MyVouchersPage`).
  - Thanh toán qua **VNPAY Sandbox**, **SePay VietQR** (webhook + pull sync tự động) hoặc **COD**; tính phí vận chuyển **GHN** tự động.
  - Theo dõi đơn hàng kèm bộ lọc trạng thái & lịch sử timeline (`OrderStatusHistory`), đánh giá sản phẩm, gửi yêu cầu đổi trả (Returns) và chat hỗ trợ trực tuyến (Support Tickets — hỗ trợ đóng/xóa phiếu).
  - Nhận **thông báo thời gian thực (SSE)** và tùy chỉnh sở thích nhận thông báo (`NotificationPreference`).
- **Staff (Nhân viên)**
  - Staff Dashboard riêng biệt, xử lý đơn hàng và cập nhật trạng thái giao vận.
  - Xử lý yêu cầu đổi trả (Returns) và trò chuyện phản hồi Support Tickets trực tiếp với khách hàng.
- **Manager (Quản lý)**
  - Manager Dashboard responsive kèm biểu đồ doanh thu & phân tích bán hàng bằng Recharts.
  - Quản lý Sản phẩm, Biến thể (SKU/Size/Màu), Ảnh sản phẩm (Cloudflare R2), Danh mục, Thương hiệu, Combo, Voucher (kèm gia hạn hạn sử dụng), Tồn kho (Inventory), Khách hàng, Đơn hàng, Vận chuyển (Shipments) và Đổi trả (Returns).
  - Tạo và quản lý **Chiến dịch thông báo** (`NotificationCampaignPage`).
- **Admin (Quản trị viên)**
  - Admin Dashboard tổng quan sức khỏe hệ thống (`AdminSystemController`).
  - Quản lý tài khoản nội bộ & phân quyền hệ thống (`CUSTOMER`, `STAFF`, `MANAGER`, `ADMIN`).
  - Giám sát nhật ký bảo mật (`SecurityLogs`), **Cấu hình hệ thống** (`SystemSettings`) và **Giám sát hàng đợi Email Outbox** (`EmailQueueMonitor` — kiểm tra & gửi lại email lỗi).

---

## 4. Cấu Trúc Thư Mục

```text
Velaro-Mens-Accessories-ISP392/
├── .github/workflows/
│   ├── backend-ci.yml                  # JUnit 5 + Flyway/H2 -> Docker build -> Push & Deploy Render (production)
│   ├── frontend-ci.yml                 # ESLint -> Vitest -> Vite build -> Docker check -> Deploy Cloudflare (production)
│   ├── security-ci.yml                 # Gitleaks, Docker Compose/Nginx validation, npm audit & Trivy scan
│   └── pr-branch-guard.yml             # Enforce luồng PR: dev / hotfix/* -> main -> production
├── docker/
│   ├── nginx/default.conf              # Edge Reverse Proxy (rate limit, gzip, SSE stream, security headers, block /actuator)
│   ├── prometheus/
│   │   ├── prometheus.yml              # Scrape /actuator/prometheus từ backend
│   │   └── alert-rules.yml             # Rules cảnh báo (down, HTTP 5xx, JVM heap, HikariCP pending)
│   └── grafana/                        # Provisioning datasource + dashboard velaro-overview.json
├── specs/                              # Tài liệu đặc tả Spec-Driven Development (001 → 058)
├── tests/
│   └── load-test.js                    # Kịch bản kiểm thử tải k6
├── docker-compose.yml                  # Full-stack Compose (+ profiles: local-db, monitoring)
├── .env.docker.example                 # Mẫu biến môi trường cho Docker Compose
├── velaro-backend/velaro-backend/      # Spring Boot 3.3.5 Monolith
│   ├── src/main/java/com/velaro/velaro_backend/
│   │   ├── config/                     # SecurityConfig, CacheConfig, R2, VNPay, GHN, Goong, OpenAPI...
│   │   ├── constant/                   # Hằng số nghiệp vụ
│   │   ├── controller/                 # REST Controllers
│   │   ├── dto/                        # Request & Response DTOs
│   │   ├── entity/                     # 28 JPA Entities nghiệp vụ cốt lõi
│   │   ├── exception/                  # Global exception handling
│   │   ├── notification/               # SSE Realtime, Transactional Outbox, Email/Campaign Workers, Preferences (+3 Entities)
│   │   ├── repository/                 # Spring Data JPA Repositories
│   │   ├── security/filter/            # JwtFilter, TraceIdFilter
│   │   ├── service/                    # Business Services & Implementations
│   │   └── util/                       # JwtUtil, VietnameseSearchUtil, ImageValidationUtil...
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── db/migration/               # Flyway V1__baseline_schema.sql → V9__distinct_product_images.sql (31 bảng)
│   ├── src/test/                       # 20 JUnit 5/Mockito test classes (gồm FlywayMigrationTest, application-test.properties)
│   ├── Dockerfile
│   └── pom.xml
└── velaro-frontend/                    # React 19 + Vite 8 + Tailwind CSS v4
    ├── src/
    │   ├── components/                 # UI Components (Navbar, AI Chat, Modals...)
    │   ├── constants/                  # API Endpoints, Routes, Roles, Banners
    │   ├── context/                    # AuthContext, CartContext, ThemeContext, SystemSettingsContext...
    │   ├── guards/                     # ProtectedRoute + unit tests
    │   ├── hooks/                      # Custom Hooks
    │   ├── layouts/                    # MainLayout, AdminLayout, AuthLayout
    │   ├── pages/                      # Public, Auth, Customer, Staff, Manager, Admin pages
    │   ├── routes/                     # AppRoutes (React.lazy code-splitting)
    │   ├── services/                   # Axios instance (api.js) & domain services
    │   └── utils/                      # slugify, redirectByRole, searchMatch, stockDisplay, analytics + unit tests
    ├── eslint.config.js
    ├── vitest.config.js
    ├── vite.config.js
    ├── wrangler.jsonc                  # Cấu hình deploy Cloudflare Workers
    ├── vercel.json                     # Cấu hình SPA rewrite & security headers trên Vercel
    ├── nginx.conf                      # SPA fallback & static asset caching
    ├── Dockerfile
    └── package.json
```

---

## 5. Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu Cầu Hệ Thống
- **Chạy bằng Docker (Khuyến nghị)**: Docker Desktop (Docker Engine + Docker Compose v2).
- **Chạy phát triển trực tiếp (Local Dev)**: Java 17+, Node.js 22+ (hoặc 18+), PostgreSQL 16 (hoặc Supabase).

### Cách 1: Chạy Full-Stack bằng Docker Compose (1 lệnh)

1. Tạo file `.env` ở thư mục gốc từ mẫu `.env.docker.example` và điền thông tin kết nối DB, `JWT_SECRET` (tối thiểu 32 ký tự), khóa đối tác tùy chọn (Cloudflare R2, Brevo, Gemini, VNPay, GHN, Goong Maps, SePay):

```bash
cp .env.docker.example .env
```

2. Khởi chạy stack theo nhu cầu:

```bash
# Chạy stack chính (Nginx + Frontend + Backend + Redis 7, kết nối Supabase trong .env)
docker compose up -d --build

# Chạy kèm PostgreSQL 16 local (không cần Supabase, Flyway tự tạo đủ 31 bảng)
docker compose --profile local-db up -d --build

# Chạy kèm Prometheus + Grafana Monitoring
docker compose --profile monitoring up -d --build

# Dừng hệ thống
docker compose --profile monitoring --profile local-db down
```

Sau khi các container đạt trạng thái `healthy`, truy cập toàn bộ ứng dụng qua cổng duy nhất:
- **Web App**: `http://localhost`
- **API qua Nginx**: `http://localhost/api`

### Cách 2: Chạy Local Dev (Hot-Reload)

**Backend (Spring Boot — port `8080`):**
```bash
cd velaro-backend/velaro-backend
# Đảm bảo đã có file .env với DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET...
./mvnw spring-boot:run
```
*(Ghi chú: ở chế độ chạy trực tiếp không có Docker, `REDIS_ENABLED` mặc định là `false` nên hệ thống tự fallback mượt sang in-memory cache/store.)*

**Frontend (Vite — port `3000`):**
```bash
cd velaro-frontend
npm ci
npm run dev
```
Frontend chạy tại `http://localhost:3000` và tự động proxy `/api` sang `http://localhost:8080`.

---

## 6. Kiểm Thử, Luồng Nhánh & CI/CD Pipeline

### Chạy Kiểm Thử Local

```bash
# Backend: 20 test classes (JUnit 5 + Mockito + Flyway V1→V9 + Hibernate ddl-auto=validate trên H2 MODE=PostgreSQL)
cd velaro-backend/velaro-backend
./mvnw -B test

# Frontend: ESLint 10 + Vitest 5 (13 test suites) + Production Build
npm --prefix velaro-frontend run lint
npm --prefix velaro-frontend test
npm --prefix velaro-frontend run build

# Validate Docker Compose config
docker compose --env-file .env.docker.example config --quiet

# (Tùy chọn) Kiểm thử tải API bằng k6
k6 run tests/load-test.js
```

### Luồng Thăng Cấp Nhánh (Branch Promotion Flow)

Được kiểm soát tự động bởi `pr-branch-guard.yml`:

```text
feature/* ─► dev (hoặc hotfix/*) ─► main ─► production
```

- Nhánh `main` chỉ nhận Pull Request từ `dev` hoặc `hotfix/*`.
- Nhánh `production` **chỉ** nhận Pull Request từ `main` (chặn merge nhảy cóc từ nhánh khác).

### GitHub Actions Workflows (`.github/workflows/`)

| Workflow | Trigger | Các bước kiểm soát |
| :--- | :--- | :--- |
| **`backend-ci.yml`** | `push` (mọi nhánh, `velaro-backend/**`), `pull_request` → `main`/`master`/`dev`/`production` | Chạy `mvn -B test` (JUnit 5 + Flyway/H2) → Build Docker image → Push Docker Hub & trigger **Render** deploy webhook khi push lên nhánh `production` (nếu có đủ secrets) |
| **`frontend-ci.yml`** | `push` (mọi nhánh, `velaro-frontend/**`), `pull_request` → `main`/`master`/`dev`/`production` | `npm ci` → `npm run lint` → `npm test` (Vitest) → `npm run build` → Verify Docker image (dry check) → Deploy **Cloudflare Workers/Pages** qua Wrangler khi push lên nhánh `production` (nếu có `CLOUDFLARE_API_TOKEN`) |
| **`security-ci.yml`** | `push` (mọi nhánh), `pull_request` → `main`/`master`/`dev`/`production` | Quét lộ secret bằng **Gitleaks CLI** + validate `docker-compose.yml` (mọi profiles) & cú pháp `nginx -t` + `npm audit` & **Trivy** vulnerability scan |
| **`pr-branch-guard.yml`** | `pull_request` → `main`, `production` | Kiểm soát luồng thăng cấp nhánh bắt buộc (`dev`/`hotfix/*` → `main` → `production`) |

---

## 7. API Docs & Observability

| Dịch vụ | Đường dẫn (khi chạy Docker) | Ghi chú |
| :--- | :--- | :--- |
| **Web Application** | `http://localhost` | Truy cập qua Nginx Edge Proxy |
| **Swagger UI** | `http://localhost/swagger-ui/index.html` | Hoặc `http://localhost:8080/swagger-ui/index.html` khi chạy local |
| **OpenAPI JSON** | `http://localhost/v3/api-docs` | Springdoc OpenAPI 2.6 |
| **Prometheus UI** | `http://localhost:9090` | Bật với `--profile monitoring` (scrape nội bộ `/actuator/prometheus` kèm alert rules) |
| **Grafana Dashboard** | `http://localhost:3001` | Bật với `--profile monitoring` (mặc định `admin` / `admin`, xem **Velaro → Velaro Backend Overview**) |

**Prometheus Alert Rules (`docker/prometheus/alert-rules.yml`)**:
- `VelaroBackendDown` (*critical*): Backend không scrape được quá 1 phút.
- `VelaroHighHttp5xxRate` (*critical*): Tỉ lệ HTTP 5xx vượt 5% trong 5 phút liên tiếp.
- `VelaroHighJvmHeapUsage` (*warning*): JVM heap vượt 85% trong 5 phút.
- `VelaroHikariPoolExhausted` (*warning*): HikariCP có request chờ kết nối quá 2 phút.

> **Bảo mật Actuator & Metrics**: Edge Nginx chặn toàn bộ truy cập công cộng tới `/actuator/*` (trả HTTP `403`). Endpoint `/actuator/health` và `/actuator/prometheus` chỉ được gọi từ bên trong Docker network `velaro-net`; khi cần scrape từ ngoài mạng nội bộ, Backend hỗ trợ xác thực bằng `PROMETHEUS_SCRAPE_TOKEN` (cùng cấu hình `PROMETHEUS_PUBLIC`).
