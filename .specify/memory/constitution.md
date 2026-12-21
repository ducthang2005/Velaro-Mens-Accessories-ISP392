# Velaro Men's Accessories - Project Constitution

## Core Principles

### I. Kiến trúc & Công nghệ Bắt buộc (Architecture & Tech Stack)
- **Frontend**: Nằm trong thư mục `velaro-frontend/`, xây dựng trên **React 19**, **Vite**, **Tailwind CSS**, **Axios**, **React Router v7**.
  - Toàn bộ lời gọi API phải thông qua Axios instance tập trung tại `src/services/api.js`.
  - Toàn bộ URI endpoint phải khai báo trong `src/constants/apiEndpoints.js`.
  - Định tuyến trang phải đăng ký tập trung trong `src/constants/routes.js` và `AppRoutes.jsx`.
  - Tuyệt đối không hardcode URL Backend vào component; sử dụng biến môi trường `VITE_API_BASE_URL`.
- **Backend**: Nằm trong thư mục `velaro-backend/velaro-backend/`, sử dụng **Java 17**, **Spring Boot 3.x**, **Spring Data JPA**, **Spring Security (JWT)**.
  - Tuân thủ chặt chẽ kiến trúc 3 lớp: `Controller` → `Service` (Interface + Impl) → `Repository`.
  - Tuyệt đối không expose trực tiếp JPA Entity ra API response. Luôn chuyển đổi qua DTO (`dto/request`, `dto/response`).

### II. Cổng Thanh toán & Tích hợp Đối tác (Payments & Logistics)
- **Cổng thanh toán chính thức**:
  - **VNPAY Sandbox**: Cổng thanh toán qua thẻ ATM / QR code / Visa (chuẩn API VNPAY v2.1.0, mã hóa checksum `hmacSHA512`).
  - **SePay**: Thanh toán chuyển khoản tự động qua VietQR.
  - **COD**: Thanh toán khi nhận hàng.
  - *Lưu ý*: Phương thức MoMo đã được gỡ bỏ hoàn toàn; không tái tạo hoặc tham chiếu mã nguồn MoMo.
- **Vận chuyển**: Tích hợp API đối tác Giao Hàng Nhanh (GHN Sandbox).

### III. Bảo mật & Xác thực (Security & RBAC)
- Hệ thống áp dụng kiểm soát truy cập dựa trên vai trò (Role-Based Access Control - RBAC) gồm: `CUSTOMER`, `STAFF`, `MANAGER`, `ADMIN`.
- Mọi API bảo mật phải được kiểm tra qua JWT filter; không được tự ý vô hiệu hóa hoặc bypass CSRF/CORS/SecurityConfig.
- Không hardcode các khóa bí mật (Secret Key, JWT Secret, Hash Secret, Token) vào mã nguồn. Luôn đọc từ biến môi trường (`application.properties` / `.env`).

### IV. Quy chuẩn Triển khai & Xác minh (Verification & Quality Gates)
- **Quy tắc Bounded Change**: Mỗi tính năng mới hoặc chỉnh sửa chỉ được tác động trong phạm vi được định nghĩa tại file Spec và Task.
- **Nguyên tắc Tối giản (Ponytail / YAGNI)**: Ưu tiên giải pháp ít code mới nhất đáp ứng trọn vẹn Spec và kiến trúc Velaro; tái sử dụng helper/component/service có sẵn trước khi viết mới; không tự thêm abstraction, wrapper hoặc dependency thừa. Tuyệt đối không cắt bỏ validation, error handling chống mất dữ liệu, bảo mật JWT/RBAC hay kiến trúc 3 lớp + DTO. Mọi shortcut có chủ đích phải ghi chú theo chuẩn `shortcut: <giới hạn>, <khi nào cần nâng cấp>`.
- **Cổng xác minh bắt buộc**:
  - Frontend: Lệnh `npm --prefix velaro-frontend run build` phải kết thúc thành công (exit code 0), không có lỗi bundling hoặc biến undefined.
  - Backend: Lệnh `mvn -f "velaro-backend/velaro-backend/pom.xml" compile` phải đạt `BUILD SUCCESS`.
- **Bảo toàn dữ liệu cũ**: Không xóa hoặc làm thay đổi logic hoạt động của các module nghiệp vụ cũ trừ khi được yêu cầu rõ ràng trong Spec.

## Spec-Driven Development Workflow

Mọi tính năng mới tiếp theo phải tuân thủ quy trình 4 bước của Spec Kit:
1. **/speckit-specify**: Phân tích yêu cầu và sinh file đặc tả trong `specs/` (Xác định rõ User Stories, Functional Specs, Acceptance Criteria).
2. **/speckit-plan**: Lập kế hoạch kiến trúc kỹ thuật dựa trên Hiến pháp này.
3. **/speckit-tasks**: Chia nhỏ công việc thành checklist cụ thể theo thứ tự phụ thuộc.
4. **/speckit-implement**: Thực thi code và kiểm tra đối chiếu qua `/speckit-converge`.

---
**Version**: 1.1.0 | **Ratified**: 2026-11-05 | **Last Amended**: 2026-12-19 | **Project**: Velaro Men's Accessories (ISP392)
