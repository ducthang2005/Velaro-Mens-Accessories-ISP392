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

**Velaro** là nền tảng thương mại điện tử phụ kiện thời trang nam (đồng hồ, ví da, thắt lưng, cà vạt, kính mát và bộ sản phẩm combo) theo kiến trúc **Modular Monolith** chuẩn production, tích hợp **AI Stylist (Google Gemini)**, thanh toán đa kênh (**VNPAY**, **SePay VietQR**, **COD**), tính phí vận chuyển tự động (**GHN**), **Redis 7**, **Flyway Migration**, **Nginx Edge Proxy**, **Prometheus + Grafana Observability** và **GitHub Actions CI/CD**.

- **Live Demo (Frontend)**: [https://velaro-mens-accessories.vercel.app](https://velaro-mens-accessories.vercel.app)
- **Môn học**: ISP392 — Information System Programming Project (Đại học FPT)

---

## Mục Lục

1. [Kiến Trúc Hệ Thống](#1-kiến-trúc-hệ-thống)
2. [Công Nghệ Sử Dụng](#2-công-nghệ-sử-dụng)
3. [Tính Năng Theo Phân Quyền (RBAC)](#3-tính-năng-theo-phân-quyền-rbac)
4. [Cấu Trúc Thư Mục](#4-cấu-trúc-thư-mục)
5. [Hướng Dẫn Cài Đặt & Chạy Dự Án](#5-hướng-dẫn-cài-đặt--chạy-dự-án)
6. [Kiểm Thử & CI/CD Pipeline](#6-kiểm-thử--cicd-pipeline)
7. [API Docs & Observability](#7-api-docs--observability)

---

## 1. Kiến Trúc Hệ Thống

```mermaid
flowchart LR
    Client["Client Browser<br/>(Public / Customer / Staff / Manager / Admin)"]
    Nginx["Nginx Edge Proxy (:80)<br/>Gzip · Rate Limit IP · X-Request-Id<br/>Block /actuator/* (403)"]
    Frontend["Frontend Container (:80)<br/>React 19 · Vite 8 · Tailwind v4<br/>SPA Fallback"]
    Backend["Backend Monolith (:8080)<br/>Spring Boot 3.3.5 · Java 17<br/>TraceIdFilter · JWT · Flyway"]
    Redis["Redis 7 (:6379)<br/>OTP · Session TTL<br/>JWT Blacklist · Catalog Cache"]
    DB["PostgreSQL 16 / Supabase<br/>26 Tables · Flyway V1→V2<br/>ddl-auto=validate"]
    Prom["Prometheus (:9090)<br/>--profile monitoring"]
    Graf["Grafana (:3001)<br/>Velaro Overview Dashboard"]
    Ext["External Services<br/>VNPAY · SePay · GHN<br/>Cloudflare R2 · Brevo · Gemini AI"]

    Client --> Nginx
    Nginx -->|"/"| Frontend
    Nginx -->|"/api/*, /swagger-ui/*"| Backend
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
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide Icons, `@react-oauth/google` | SPA tối ưu hiệu năng (route code-splitting, lazy Google OAuth, GPU-composited animations), giao diện phân quyền RBAC |
| **Backend** | Java 17, Spring Boot 3.3.5, Spring Data JPA, Spring Security (JWT), ModelMapper, Springdoc OpenAPI 2.6 | Kiến trúc 3 lớp (`Controller → Service → Repository`) với DTO tách biệt hoàn toàn khỏi JPA Entity |
| **Database & Migration** | PostgreSQL 16 (Supabase / Local Docker), Flyway (`flyway-core` + `flyway-database-postgresql`) | Quản lý schema có phiên bản (`V1` baseline 26 bảng, `V2` idempotent), `ddl-auto=validate`, `baseline-on-migrate=true` |
| **Cache & Session** | Redis 7 (`spring-boot-starter-data-redis`, `spring-boot-starter-cache`) | Lưu OTP/cooldown/giới hạn ngày có TTL, sliding session 30p, JWT logout blacklist (`POST /api/auth/logout`), cache Category/Brand/Product kèm fallback in-memory |
| **Edge & Container** | Docker, Docker Compose, Nginx 1.27 Alpine | Entrypoint duy nhất `:80`, reverse proxy `/api/*`, SPA `try_files`, Gzip, rate limit IP, healthcheck tự động |
| **Observability** | Spring Boot Actuator, Micrometer Prometheus, Grafana 11.3, `TraceIdFilter` (SLF4J MDC) | Thu thập metrics HTTP/JVM/HikariCP/CPU, đồng bộ `X-Trace-Id` xuyên suốt Nginx → Backend log, dashboard dựng sẵn |
| **Testing & CI/CD** | JUnit 5, Mockito, H2 (PostgreSQL mode), ESLint 9, Vitest, Testing Library, Gitleaks, GitHub Actions | Tự động chạy test, lint, build, quét secret và validate Docker/Nginx config trên mọi commit/PR trước khi deploy |
| **Tích hợp đối tác** | **VNPAY Sandbox**, **SePay VietQR**, **GHN Sandbox**, **Cloudflare R2**, **Brevo Email API**, **Google Gemini (`gemini-2.5-flash`)** | Thanh toán online/chuyển khoản/COD, tính phí & tạo vận đơn, lưu trữ ảnh S3-compatible, gửi OTP qua HTTPS, AI tư vấn phối đồ |

---

## 3. Tính Năng Theo Phân Quyền (RBAC)

- **Public (Khách vãng lai)**
  - Duyệt danh mục, thương hiệu, sản phẩm, bộ sưu tập combo, tìm kiếm gợi ý thông minh (autocomplete) và xem đánh giá.
  - Trò chuyện với **AI Stylist** (Google Gemini) để nhận gợi ý phối phụ kiện theo trang phục và dịp sử dụng.
- **Customer (Khách hàng)**
  - Đăng ký / đăng nhập qua Email OTP (Brevo) hoặc Google OAuth2, quên mật khẩu, đăng xuất an toàn với JWT blacklist (`POST /api/auth/logout`).
  - Quản lý sổ địa chỉ (xác thực địa giới hành chính Việt Nam), giỏ hàng (sản phẩm lẻ & combo), áp dụng mã giảm giá (Voucher).
  - Thanh toán qua **VNPAY Sandbox**, **SePay VietQR** (webhook tự động) hoặc **COD**; tính phí vận chuyển **GHN** tự động.
  - Theo dõi trạng thái đơn hàng, đánh giá sản phẩm, gửi yêu cầu đổi trả (Returns) và phiếu hỗ trợ (Support Tickets).
- **Staff (Nhân viên)**
  - Xử lý đơn hàng, cập nhật trạng thái giao vận, xử lý yêu cầu đổi trả và phản hồi Support Tickets.
- **Manager (Quản lý)**
  - Quản lý toàn diện Sản phẩm, Biến thể (SKU/Size/Màu), Ảnh sản phẩm (Cloudflare R2), Danh mục, Thương hiệu, Combo, Voucher và Tồn kho (Inventory).
  - Theo dõi Dashboard doanh thu & báo cáo bán hàng trực quan bằng Recharts.
- **Admin (Quản trị viên)**
  - Quản lý tài khoản nội bộ & người dùng, phân quyền hệ thống (`CUSTOMER`, `STAFF`, `MANAGER`, `ADMIN`).
  - Giám sát nhật ký bảo mật (Security Audit Logs).

---

## 4. Cấu Trúc Thư Mục

```text
Velaro-Mens-Accessories-ISP392/
├── .github/workflows/
│   ├── backend-ci.yml                  # JUnit 5 + Flyway/H2 test -> Docker build -> Deploy
│   ├── frontend-ci.yml                 # ESLint -> Vitest -> Vite build -> Docker check -> Deploy
│   └── security-ci.yml                 # Gitleaks secret scan + Docker Compose & Nginx validation
├── docker/
│   ├── nginx/default.conf              # Edge Reverse Proxy (rate limit, gzip, block /actuator)
│   ├── prometheus/prometheus.yml       # Scrape /actuator/prometheus từ backend
│   └── grafana/                        # Provisioning datasource + dashboard velaro-overview.json
├── specs/                              # Tài liệu đặc tả Spec-Driven Development (001 → 012)
├── docker-compose.yml                  # Full-stack Compose (+ profiles: local-db, monitoring)
├── .env.docker.example                 # Mẫu biến môi trường cho Docker Compose
├── velaro-backend/velaro-backend/      # Spring Boot 3.3.5 Monolith
│   ├── src/main/java/com/velaro/velaro_backend/
│   │   ├── config/                     # SecurityConfig, CacheConfig, R2, VNPay, GHN, OpenAPI...
│   │   ├── controller/                 # REST Controllers
│   │   ├── dto/                        # Request & Response DTOs
│   │   ├── entity/                     # 26 JPA Entities
│   │   ├── repository/                 # Spring Data JPA Repositories
│   │   ├── security/filter/            # JwtFilter, TraceIdFilter
│   │   ├── service/                    # Business Services & Implementations
│   │   └── util/                       # JwtUtil...
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── db/migration/               # Flyway V1__baseline_schema.sql, V2__...sql
│   ├── src/test/                       # JUnit 5, Mockito, FlywayMigrationTest, application-test.properties
│   ├── Dockerfile
│   └── pom.xml
└── velaro-frontend/                    # React 19 + Vite 8 + Tailwind CSS v4
    ├── src/
    │   ├── components/                 # UI Components (Navbar, AI Chat, Modals...)
    │   ├── constants/                  # API Endpoints, Routes, Roles
    │   ├── context/                    # AuthContext, CartContext, ThemeContext...
    │   ├── guards/                     # ProtectedRoute + unit tests
    │   ├── hooks/                      # Custom Hooks
    │   ├── layouts/                    # MainLayout, AdminLayout, AuthLayout
    │   ├── pages/                      # Public, Customer, Staff, Manager, Admin pages
    │   ├── routes/                     # AppRoutes (React.lazy code-splitting)
    │   ├── services/                   # Axios instance (api.js) & domain services
    │   └── utils/                      # slugify, redirectByRole + unit tests
    ├── eslint.config.js
    ├── vitest.config.js
    ├── vite.config.js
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

1. Tạo file `.env` ở thư mục gốc từ mẫu `.env.docker.example` và điền thông tin kết nối DB, `JWT_SECRET` (tối thiểu 32 ký tự), khóa đối tác (R2, Brevo, Gemini, VNPay, GHN):

```bash
cp .env.docker.example .env
```

2. Khởi chạy stack theo nhu cầu:

```bash
# Chạy stack chính (Nginx + Frontend + Backend + Redis 7, kết nối Supabase trong .env)
docker compose up -d --build

# Chạy kèm PostgreSQL 16 local (không cần Supabase, Flyway tự tạo đủ 26 bảng)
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

## 6. Kiểm Thử & CI/CD Pipeline

### Chạy Kiểm Thử Local

```bash
# Backend: JUnit 5 + Mockito + Flyway V1/V2 + Hibernate ddl-auto=validate (H2 MODE=PostgreSQL)
cd velaro-backend/velaro-backend
./mvnw -B test

# Frontend: ESLint + Vitest + Production Build
npm --prefix velaro-frontend run lint
npm --prefix velaro-frontend test
npm --prefix velaro-frontend run build

# Validate Docker Compose config
docker compose --env-file .env.docker.example config --quiet
```

### GitHub Actions Workflows (`.github/workflows/`)

| Workflow | Trigger | Các bước kiểm soát |
| :--- | :--- | :--- |
| **`backend-ci.yml`** | `push` (mọi nhánh), `pull_request` → `main`/`master` | Chạy `mvn -B test` (JUnit 5 + Flyway) → Verify build Docker image → Chỉ push Docker Hub & trigger deploy khi merge `main` và có đủ secrets |
| **`frontend-ci.yml`** | `push` (mọi nhánh), `pull_request` → `main`/`master` | `npm ci` → `npm run lint` → `npm test` (Vitest) → `npm run build` → Verify Docker image → Chỉ deploy Cloudflare khi push `main` và có `CLOUDFLARE_API_TOKEN` |
| **`security-ci.yml`** | `push` (mọi nhánh), `pull_request` → `main`/`master` | Quét lộ secret bằng **Gitleaks CLI** + validate `docker-compose.yml` (tất cả profiles) + kiểm tra cú pháp `nginx -t` |

---

## 7. API Docs & Observability

| Dịch vụ | Đường dẫn (khi chạy Docker) | Ghi chú |
| :--- | :--- | :--- |
| **Web Application** | `http://localhost` | Truy cập qua Nginx Edge Proxy |
| **Swagger UI** | `http://localhost/swagger-ui/index.html` | Hoặc `http://localhost:8080/swagger-ui/index.html` khi chạy local |
| **OpenAPI JSON** | `http://localhost/v3/api-docs` | Springdoc OpenAPI 2.6 |
| **Prometheus UI** | `http://localhost:9090` | Bật với `--profile monitoring` (scrape nội bộ `/actuator/prometheus`) |
| **Grafana Dashboard** | `http://localhost:3001` | Bật với `--profile monitoring` (mặc định `admin` / `admin`, xem **Velaro → Velaro Backend Overview**) |

> **Bảo mật Actuator**: Edge Nginx chặn toàn bộ truy cập công cộng tới `/actuator/*` (trả HTTP `403`). Endpoint `/actuator/health` và `/actuator/prometheus` chỉ được gọi từ bên trong Docker network `velaro-net`.
