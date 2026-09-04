# 🛍️ Velaro - Phụ Kiện Thời Trang Nam

**Velaro** là hệ thống thương mại điện tử chuyên cung cấp phụ kiện thời trang nam (đồng hồ, ví da, thắt lưng, cà vạt, kính mát và các bộ sản phẩm combo), tích hợp AI tư vấn phối đồ thông minh, thanh toán online và tính phí vận chuyển tự động.

Dự án thuộc môn học **ISP392** (Đại học FPT).

---

## 🌐 Triển Khai & Live Demo (Deployment)

- **Website Trực Tuyến (Frontend)**: [https://velaro-mens-accessories.vercel.app](https://velaro-mens-accessories.vercel.app)
- **Hệ Thống Tự Động Hóa (CI/CD)**:
  - **Frontend CI/CD** (`.github/workflows/frontend-ci.yml`): Tự động build, kiểm thử tính toàn vẹn và deploy lên Vercel / Cloudflare khi push vào nhánh `main`.
  - **Backend CI/CD** (`.github/workflows/backend-ci.yml`): Tự động build Docker Image Spring Boot, push lên Docker Hub và trigger webhook deploy lên cloud platform.

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

### Backend
- **Ngôn ngữ & Framework**: Java 17, Spring Boot 3.3.5
- **Bảo mật**: Spring Security, JWT (JSON Web Token), OAuth2 Google Login
- **Cơ sở dữ liệu**: PostgreSQL (Supabase), Spring Data JPA / Hibernate
- **Lưu trữ hình ảnh**: Cloudflare R2 (S3-compatible API)
- **Tích hợp dịch vụ**:
  - **Google Gemini AI** (`gemini-2.5-flash`): Gợi ý phối đồ thông minh
  - **MoMo Payment Gateway**: Thanh toán trực tuyến (IPN Webhook)
  - **SePay VietQR**: Thanh toán chuyển khoản ngân hàng tự động (Webhook)
  - **Giao Hàng Nhanh (GHN API)**: Tính phí ship & tạo đơn tự động
  - **Gmail SMTP**: Gửi mã OTP xác thực email
- **API Documentation**: Springdoc OpenAPI 2.6 (Swagger UI)

### Frontend
- **Framework & Build tool**: React 19, Vite 8
- **Styling**: Tailwind CSS v4, Lucide Icons
- **Routing & HTTP**: React Router v7, Axios
- **Biểu đồ**: Recharts (Thống kê doanh thu & báo cáo)
- **Thông báo & Auth**: React Toastify, `@react-oauth/google`

---

## ✨ Tính Năng Chính Theo Phân Quyền (RBAC)

- 🛒 **Khách vãng lai (Public)**:
  - Xem danh mục sản phẩm, bộ sưu tập combo.
  - Sử dụng **AI Stylist** để tư vấn phối đồ theo trang phục và dịp lễ.
  - Tìm kiếm, lọc sản phẩm và xem đánh giá.
- 👤 **Khách hàng (Customer)**:
  - Đăng ký / Đăng nhập (Google OAuth2 hoặc Email OTP).
  - Quản lý giỏ hàng, đặt hàng, chọn thanh toán (MoMo / SePay VietQR / COD).
  - Tự động tính phí vận chuyển GHN theo địa chỉ.
  - Theo dõi trạng thái đơn hàng, gửi yêu cầu đổi trả (Returns) & Support Ticket.
  - Đánh giá và viết nhận xét sản phẩm.
- 👔 **Nhân viên (Staff)**:
  - Tiếp nhận và xử lý đơn hàng, cập nhật trạng thái giao hàng.
  - Xử lý các yêu cầu hỗ trợ (Support Tickets) và duyệt đổi trả.
- 👔 **Quản lý (Manager)**:
  - Quản lý sản phẩm, danh mục, thương hiệu, combo.
  - Tạo và quản lý mã giảm giá (Vouchers), quản lý kho hàng (Inventory).
  - Xem Dashboard thống kê doanh thu và báo cáo bán hàng (Recharts).
- 🛡️ **Quản trị viên (Admin)**:
  - Quản lý tài khoản người dùng và phân quyền hệ thống.
  - Xem nhật ký bảo mật (Security Audit Logs).

---

## 📁 Cấu Trúc Thư Mục Dự Án

```text
Velaro-Mens-Accessories-ISP392/
├── .github/
│   └── workflows/                  # Cấu hình CI/CD Pipelines
│       ├── backend-ci.yml          # Build Docker & Auto-deploy Backend
│       └── frontend-ci.yml         # Build, Test & Auto-deploy Frontend
│
├── velaro-backend/
│   └── velaro-backend/             # Mã nguồn Backend (Spring Boot 3)
│       ├── src/main/java/com/velaro/velaro_backend/
│       │   ├── config/             # Cấu hình Security, CORS, R2, Gemini AI...
│       │   ├── controller/         # REST API Endpoints
│       │   ├── dto/                # Data Transfer Objects (Request/Response)
│       │   ├── entity/             # JPA Entities (Database Mapping)
│       │   ├── repository/         # Spring Data JPA Repositories
│       │   └── service/            # Business Logic Services & Implementations
│       ├── src/main/resources/     # application.properties & SQL scripts
│       ├── Dockerfile              # Dockerfile đóng gói Backend
│       └── pom.xml
│
└── velaro-frontend/                # Mã nguồn Frontend (React 19 + Vite 8)
    ├── src/
    │   ├── api/ & services/        # Quản lý gọi API backend (Axios)
    │   ├── components/             # Reusable UI Components (Navbar, AI Chat, Modals...)
    │   ├── constants/              # Định nghĩa Roles, Routes, API Endpoints
    │   ├── context/                # Global State (AuthContext, ThemeContext, Cart...)
    │   ├── guards/                 # Phân quyền & bảo vệ Route theo vai trò
    │   ├── layouts/                # MainLayout, AdminLayout...
    │   ├── pages/                  # Các trang theo phân quyền (Public, Customer, Staff, Manager, Admin)
    │   └── routes/                 # Định tuyến ứng dụng (React Router v7)
    ├── package.json
    ├── tailwind.config.js          # Cấu hình Tailwind CSS v4
    ├── vercel.json                 # Cấu hình triển khai Single Page App (SPA) trên Vercel
    ├── vite.config.js
    └── Dockerfile                  # Dockerfile triển khai Nginx Frontend
```

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu Cầu Tiên Quyết
- **Java 17** trở lên
- **Node.js 18** trở lên
- **PostgreSQL** (hoặc kết nối Supabase)

### 1. Khởi Chạy Backend (Spring Boot)

```bash
# Di chuyển vào thư mục backend
cd velaro-backend/velaro-backend

# Tạo file .env từ file mẫu và điền các cấu hình cần thiết
cp .env.example .env

# Chạy ứng dụng Spring Boot
./mvnw spring-boot:run
```
Backend sẽ khởi chạy tại: `http://localhost:8080`

### 2. Khởi Chạy Frontend (React + Vite)

```bash
# Di chuyển vào thư mục frontend
cd velaro-frontend

# Cài đặt các gói phụ thuộc
npm install

# Tạo file .env từ file mẫu
cp .env.example .env

# Khởi chạy máy chủ phát triển
npm run dev
```
Frontend sẽ khởi chạy tại: `http://localhost:5173`

---

## 📚 Tài Liệu API (Swagger UI)

Khi Backend đang chạy, bạn có thể truy cập tài liệu API tự động tại:
- **Swagger UI**: [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)
- **OpenAPI Spec**: [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

---

## 📝 Thông Tin Dự Án

- **Môn học**: ISP392 - Information System Programming Project
- **Trường**: Đại học FPT
