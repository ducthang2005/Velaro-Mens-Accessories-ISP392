# 📊 TỔNG QUAN KIẾN TRÚC SDD SPECKIT (INFOGRAPHIC-READY SUMMARY)

> **Mục tiêu**: Bản tóm tắt cô đọng, phân cấp cấu trúc chặt chẽ (Structured & Visual-Friendly) giúp AI (ChatGPT, Claude, Napkin AI, Canva) dễ dàng chuyển đổi thành **Infographic**, **Mindmap** hoặc **Visual Poster**.

---

## 🏷️ SECTION 1: THẺ NHẬN DIỆN HỆ THỐNG (METADATA)

- **Tên mô hình**: Spec-Driven Development (SDD) SpecKit
- **Dự án áp dụng**: Velaro Men's Accessories (E-Commerce Platform)
- **Cơ chế cốt lõi**: Semi-Autonomous Auto-Pilot với Review Gate (Chốt duyệt người dùng)
- **Công nghệ nền tảng**:
  - **Backend**: Spring Boot 3.3.5 · Java 17 · Spring Data JPA · PostgreSQL 16 (Supabase) · Redis 7 · Flyway
  - **Frontend**: React 19 · Vite 8 · Tailwind CSS v4 · React Router v7 · Axios
  - **Hạ tầng & Observability**: Docker Compose · Nginx Edge Proxy · Prometheus · Grafana · GitHub Actions CI/CD
  - **Dịch vụ tích hợp**: Brevo REST API (Email) · GHN (Logistics) · VNPAY / SePay / COD (Payment) · Cloudflare R2 · Google Gemini AI

---

## 🏛️ SECTION 2: BA TRỤ CỘT HỆ THỐNG (3-PILLAR ARCHITECTURE)

```mermaid
graph TD
    classDef pillar fill:#fdfbf7,stroke:#a77d45,stroke-width:2px,color:#25282b;
    classDef fileBox fill:#ffffff,stroke:#ded8ce,stroke-width:1px,color:#333;

    A["🏛️ HỆ THỐNG SDD SPECKIT"] --> P1["📁 TRỤ CỘT 1: SPECS/<br>Kho Hồ Sơ Tính Năng"]:::pillar
    A --> P2["⚙️ TRỤ CỘT 2: .SPECIFY/<br>Hạ Tầng & Hiến Pháp"]:::pillar
    A --> P3["🧠 TRỤ CỘT 3: .AGENTS/SKILLS/<br>Bộ Kỹ Năng Agent AI"]:::pillar

    P1 --> F1["📄 spec.md (Nghiệp vụ - WHAT)"]:::fileBox
    P1 --> F2["📐 plan.md (Kiến trúc - HOW)"]:::fileBox
    P1 --> F3["📋 tasks.md (Thứ tự - WHEN)"]:::fileBox

    P2 --> C1["📜 memory/constitution.md (Luật bất biến)"]:::fileBox
    P2 --> C2["🎯 feature.json (Con trỏ tính năng)"]:::fileBox
    P2 --> C3["📑 templates/ (Mẫu văn bản chuẩn)"]:::fileBox
    P2 --> C4["⚡ scripts/powershell/ (Tự động hóa CLI)"]:::fileBox

    P3 --> S1["🤖 speckit-autopilot (Điều phối viên)"]:::fileBox
    P3 --> S2["✍️ speckit-specify (Viết đặc tả)"]:::fileBox
    P3 --> S3["🏗️ speckit-plan (Lập kế hoạch)"]:::fileBox
    P3 --> S4["📝 speckit-tasks (Bẻ nhỏ đầu việc)"]:::fileBox
    P3 --> S5["💻 speckit-implement (Thực thi code)"]:::fileBox
```

---

## 🔄 SECTION 3: QUY TRÌNH CHU TRÌNH 5 GIAI ĐOẠN (5-STAGE LIFECYCLE)

| Giai đoạn | Tên gọi | Nhiệm vụ chính | Sản phẩm đầu ra |
|:---:|:---|:---|:---|
| **01** | **Auto-Paraphrase** | Chuẩn hóa prompt ngôn ngữ tự nhiên theo Hiến pháp | Technical Brief |
| **02** | **Specify ➔ Plan ➔ Tasks** | Tự động sinh chuỗi 3 hồ sơ SDD theo template chuẩn | `spec.md`, `plan.md`, `tasks.md` |
| **03** | **Review Gate (Chốt duyệt)** | **BẮT BUỘC DỪNG LẠI** — Tóm tắt và chờ người dùng gật đầu | Phê duyệt từ User ("OK", "Triển khai") |
| **04** | **Auto-Implement** | Viết code Backend (Entity/DTO/Repo/Service/Controller) và Frontend | Mã nguồn hoàn thiện |
| **05** | **Quality Gate** | Chạy kiểm tra: `mvnw test` (JUnit 5 + Flyway), `npm run lint`, `npm test` (Vitest), `npm run build`, và CI Gitleaks/Docker validate | Build & Test Pass (Exit code 0) & Check `[x]` |

---

## 📜 SECTION 4: NGUYÊN TẮC HIẾN PHÁP BẤT BIẾN (CONSTITUTION RULES)

1. **Rule of Bounded Change**: Mỗi thay đổi chỉ nằm trong phạm vi của Feature Spec, không chỉnh sửa lan man.
2. **DTO Isolation**: Tuyệt đối không expose JPA Entity ra API response; luôn đóng gói qua DTO Request/Response.
3. **Centralized API**: Mọi API URL phải khai báo tại `apiEndpoints.js` và gọi qua instance Axios tập trung `api.js`.
4. **Cloud-Safe Communication**: Sử dụng Brevo REST API qua HTTPS (cổng 443) thay vì SMTP để không bị tường lửa chặn.
5. **Zero-Broken Quality Gate**: Mã nguồn trước khi commit/push bắt buộc phải pass `mvnw test` (kèm Flyway + `ddl-auto=validate`), `npm run lint`, `npm test`, `npm run build` và không lộ secret (Gitleaks).

---

## 🎨 SECTION 5: GỢI Ý VISUAL CHO CÔNG CỤ VẼ INFOGRAPHIC

- **Màu sắc chủ đạo (Velaro Luxury Palette)**:
  - **Màu nhấn chính (Gold Accent)**: `#a77d45` / `#cca43b` (Biểu tượng chất lượng & sang trọng)
  - **Màu nền sáng (Warm Champagne)**: `#fbf9f5`
  - **Màu nền tối (Boutique Dark)**: `#1f1c18` / `#181613`
  - **Màu viền & đường line**: `#ded8ce`
- **Icon biểu trưng khuyến nghị**:
  - `spec.md`: 📄 Giấy cuộn / Kính lúp (Khám phá yêu cầu)
  - `plan.md`: 📐 Thước êke / Bản thiết kế Blueprints (Kiến trúc)
  - `tasks.md`: ✅ Checklist / Bánh răng (Thực thi)
  - `Review Gate`: 🚦 Đèn tín hiệu / Chiếc khiên bảo vệ (Chốt an toàn)
  - `Implement`: 💻 Màn hình Code / Tia chớp (Tốc độ & chuẩn xác)
