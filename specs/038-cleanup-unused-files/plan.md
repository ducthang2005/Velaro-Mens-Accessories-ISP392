# Implementation Plan: Cleanup Unused Source Code & Assets

**Spec**: `specs/038-cleanup-unused-files/spec.md`  
**Tech Stack**: Spring Boot 3.3.5 (Java 17/21), React 19 + Vite, Vitest, ESLint, PowerShell 5.1

---

## Kiến trúc & Chi tiết các nhóm file xử lý

### 1. Backend Java (`velaro-backend/velaro-backend`) — Xóa 4 file (0 tham chiếu)
| File | Dung lượng | Lý do |
|---|---:|---|
| `src/main/java/com/velaro/velaro_backend/dto/request/CreateShipmentRequest.java` | 12,486 B | DTO ViettelPost cũ (`ORDER_NUMBER`, `GROUPADDRESS_ID`, `CUS_ID`), đã thay bằng GHN |
| `src/main/java/com/velaro/velaro_backend/dto/request/ShipmentFeeRequest.java` | 2,299 B | DTO tính phí ViettelPost cũ, 0 tham chiếu |
| `src/main/java/com/velaro/velaro_backend/notification/enums/DeliveryChannel.java` | 102 B | Enum không dùng (`NotificationDelivery` dùng `String channel`) |
| `src/main/java/com/velaro/velaro_backend/notification/enums/DeliveryStatus.java` | 155 B | Enum không dùng (`NotificationDelivery` dùng `String status`) |

### 2. Frontend JS/JSX (`velaro-frontend`) — Xóa 13 file + Cập nhật 1 barrel file
- **3 file rỗng (0 bytes)**:
  - `src/components/auth/ForgotPasswordForm.jsx`
  - `src/components/auth/ResetPasswordForm.jsx`
  - `src/pages/auth/ResetPassword.jsx`
- **10 file mã nguồn không còn import**:
  - `src/api/axiosConfig.js` (562 B) — Client Axios cũ trùng lặp (`services/api.js` đang dùng), xóa kèm thư mục rỗng `src/api/`
  - `src/services/dashboardService.js` (568 B) — Stub gọi `/api/v1/dashboard/stats` không tồn tại
  - `src/constants/brandLogos.js` (1,873 B) — Map logo cục bộ cũ (đã thay bằng logo DB / monogram trong `BrandLogo.jsx`)
  - `src/components/admin/StatCard.jsx` (977 B) — Card thống kê Admin không dùng
  - `src/components/ai/AiAdvisorWidget.jsx` (8,952 B) — Widget quiz AI cũ (đã thay bằng `AiChatBox.jsx`)
  - `src/components/product/ProductControls.jsx` (8,526 B) — Bộ lọc sidebar cũ (đã thay bằng `ProductTopFilters.jsx`)
  - `src/components/profile/Sidebar.jsx` (3,008 B) — Sidebar hồ sơ cũ (`Profile.jsx` không dùng)
  - `src/components/support/SupportFloatingButton.jsx` (1,550 B) — Nút nổi hỗ trợ cũ, xóa kèm thư mục rỗng `src/components/support/`
  - `src/components/shipment/AddressSelector.jsx` (5,222 B) — Component chọn địa chỉ cũ, chỉ xuất hiện trong barrel `index.jsx`
  - `src/components/shipment/ShippingFeeCalculator.jsx` (4,311 B) — Component tính phí ship cũ, chỉ xuất hiện trong barrel `index.jsx`
- **Cập nhật barrel bắt buộc**:
  - Sửa `velaro-frontend/src/components/shipment/index.jsx`: gỡ bỏ export `AddressSelector` và `ShippingFeeCalculator`, chỉ giữ lại:
    ```jsx
    export { default as TrackingModal } from './TrackingModal';
    ```

### 3. Frontend Image Assets (`velaro-frontend/src/assets/images`) — Xóa 13 file (~12.7 MB)
| File | Dung lượng | Ghi chú |
|---|---:|---|
| `brands/Flogo.jpg` | 31.7 KB | Chỉ được import bởi `brandLogos.js` (cũng xóa) |
| `brands/Llogo.jpg` | 66.8 KB | Chỉ được import bởi `brandLogos.js` (cũng xóa) |
| `HeroSection.png` | 1,077.8 KB | Đã thay bằng `velaro-boutique-hero.webp` |
| `login-bg.jpg` | 76.7 KB | Đã thay bằng `velaro-boutique-hero.webp` |
| `logo.png` | 1,469.6 KB | Bản trùng của `src/img/favicon/logoVelaro.png` |
| `velaro_dashboard.png` | 875.1 KB | Ảnh mockup/chụp màn hình không dùng |
| `velaro_light_dasboard.png` | 769.8 KB | Ảnh mockup/chụp màn hình không dùng |
| `velaro_light_dashboard.png` | 1,077.8 KB | Ảnh mockup/chụp màn hình không dùng |
| `velaro_light_demo.png` | 5,808.0 KB | Ảnh demo cũ dung lượng lớn không dùng |
| `velaro-gold-logo.png` | 309.1 KB | Đã thay bằng `velaro-gold-crest.webp` |
| `velaro-gold-logo-tight.png` | 286.6 KB | Logo cũ không dùng |
| `velaro-shop-wordmark.png` | 6.1 KB | Wordmark cũ không dùng |
| `velaro-wordmark.png` | 3.1 KB | Wordmark cũ không dùng |

### 4. Root & Ngoại lệ giữ nguyên an toàn
- **Xóa**: Thư mục rỗng `node_modules/` tại root (`0` file).
- **Bắt buộc giữ lại**:
  - `velaro-frontend/public/data/vn-admin-2025.json` (`shipmentService.js` fetch lúc chạy)
  - `velaro-backend/velaro-backend/src/main/resources/data/vn-admin-2025.json` (`AddressVerificationServiceImpl.java` đọc từ classpath)
  - `velaro-frontend/src/img/favicon/logoVelaro.png` (`velaro-frontend/index.html` dùng làm favicon)
  - `velaro-frontend/nginx.conf` (`velaro-frontend/Dockerfile` copy vào container)
  - Toàn bộ `specs/`, `.specify/`, `.agents/`, `.github/workflows/`, `docker/`
- **Tùy chọn giữ nguyên mặc định (chờ user quyết định nếu muốn dọn thêm)**:
  - `velaro-frontend/vercel.json` (126 B — cấu hình Vercel cũ)
  - `tests/load-test.js` (script tải k6)
  - `summary-sdd-speckit.md` (tài liệu tổng quan SDD)
  - `.github/modernize/` (3 file hook untracked do extension Java Modernize tạo)
  - `render.env` (file env cục bộ untracked)

---

## Kế hoạch kiểm chứng (Verification)
Sau khi thực thi xóa/sửa file ở Giai đoạn 4, chạy tuần tự:
1. `.\velaro-backend\velaro-backend\mvnw.cmd -f velaro-backend/velaro-backend/pom.xml test-compile`
2. `.\velaro-backend\velaro-backend\mvnw.cmd -f velaro-backend/velaro-backend/pom.xml test`
3. `npm --prefix velaro-frontend run lint`
4. `npm --prefix velaro-frontend test`
5. `npm --prefix velaro-frontend run build`
