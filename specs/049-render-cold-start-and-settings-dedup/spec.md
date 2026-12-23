# Spec: Tối ưu Cold-Start Backend Render & Chống Gọi Trùng `/api/public/settings` (`049`)

## 1. Mô tả bài toán

Qua kiểm tra trực tiếp Render Live Logs và Chrome DevTools trên production (`https://velaro-mens-accessories.vercel.app`), sự cố đăng nhập Google thất bại lúc đầu không xuất phát từ Google OAuth, CORS hay lỗi DB/Flyway mà do **3 yếu tố kết hợp**:

1. **Render Free spin-down & cold-start kéo dài ~299 giây (~5 phút)**, trong đó `AddressVerificationServiceImpl.@PostConstruct` đọc và parse toàn bộ file `data/vn-admin-2025.json` ngay lúc khởi động, chiếm riêng **~78 giây**.
2. **`SystemSettingsContext.jsx` gửi trùng nhiều request `GET /api/public/settings` đồng thời** khi người dùng chuyển tab / đóng popup Google (`focus`, `visibilitychange`) trong lúc request trước vẫn đang `(pending)`. Khi backend đang khởi động chậm, 6 kết nối song song tới cùng origin của trình duyệt bị lấp đầy, làm nghẽn cả request `POST /api/auth/google`.
3. **Chưa có cơ chế keep-alive bên ngoài** để giữ Render Free service luôn thức trong giờ hoạt động.

---

## 2. User Stories

### US-01: Lazy-load dữ liệu hành chính Việt Nam để giảm thời gian Cold-Start Backend
Là **người dùng & vận hành hệ thống**, tôi muốn Backend khởi động nhanh trên Render Free bằng cách không parse `data/vn-admin-2025.json` lúc boot mà chỉ nạp một lần duy nhất (an toàn đa luồng) khi có yêu cầu tra cứu/xác minh địa chỉ đầu tiên.

**Acceptance Scenarios**:
1. **Given** `AddressVerificationServiceImpl` vừa được khởi tạo, **When** chưa có lời gọi tra cứu/xác minh địa chỉ nào, **Then** dữ liệu hành chính chưa được nạp (`isDatasetLoaded() == false`).
2. **Given** nhiều request tra cứu địa chỉ gọi đồng thời vào service lần đầu tiên, **When** dữ liệu chưa được nạp, **Then** chỉ có duy nhất một luồng đọc file JSON và toàn bộ các luồng đều nhận dữ liệu đầy đủ, không trùng lặp bản ghi, không lỗi concurrent modification.
3. **Given** dữ liệu đã được nạp thành công, **When** các request tiếp theo gọi vào service, **Then** trả dữ liệu trực tiếp từ bộ nhớ mà không đọc lại file và toàn bộ hành vi xác minh/gợi ý địa chỉ giữ nguyên như cũ.

### US-02: Chống gọi trùng `GET /api/public/settings` đang `(pending)` trên Frontend
Là **người dùng đang đăng nhập hoặc chuyển tab khi Backend phản hồi chậm**, tôi muốn Frontend tái sử dụng request `/api/public/settings` đang chờ thay vì bắn thêm request mới mỗi lần `focus`/`visibilitychange`, để không làm nghẽn kết nối tới Backend cho các thao tác quan trọng (như đăng nhập Google).

**Acceptance Scenarios**:
1. **Given** một request `GET /api/public/settings` đang ở trạng thái `(pending)`, **When** sự kiện `focus`, `visibilitychange` hoặc `refreshPublicSettings()` được kích hoạt lặp lại, **Then** hệ thống chỉ giữ duy nhất **1** request HTTP in-flight và tái sử dụng cùng promise đó.
2. **Given** request in-flight hoàn tất thành công, **When** promise resolve, **Then** cập nhật `settings` mới, ghi nhận `lastFetchedAtRef`, và giải phóng cờ in-flight để các lần làm mới sau cooldown hoạt động bình thường.
3. **Given** request in-flight thất bại (mạng lỗi hoặc timeout), **When** promise reject, **Then** giữ nguyên giá trị mặc định an toàn (fail-open), giải phóng cờ in-flight và cho phép thử lại ở lần kích hoạt kế tiếp.

### US-03: Quy trình giữ Render Free luôn thức (Keep-Alive Runbook)
Là **quản trị viên dự án**, tôi muốn có hướng dẫn 3 bước ngắn gọn để thiết lập monitor bên ngoài (UptimeRobot hoặc `cron-job.org`) ping định kỳ `/actuator/health` mỗi 5–10 phút, ngăn Render Free rơi vào trạng thái ngủ.

**Acceptance Scenarios**:
1. **Given** người dùng làm theo 3 bước cấu hình UptimeRobot, **When** monitor ping `GET https://velaro-backend.onrender.com/actuator/health`, **Then** trạng thái monitor báo `Up (200 OK)` và service không còn spin-down sau 15 phút không tương tác.

---

## 3. Functional Requirements

- **FR-01**: Gỡ `@PostConstruct` khỏi `AddressVerificationServiceImpl.init()` để loại bỏ chi phí parse `data/vn-admin-2025.json` lúc khởi động Spring Boot.
- **FR-02**: Áp dụng double-checked locking với `volatile boolean datasetLoaded` và `datasetLock`; nạp vào collection cục bộ trước khi công bố vào index của service để đảm bảo thread-safe tuyệt đối.
- **FR-03**: Gọi `loadAdminDataset()` tại tất cả điểm vào lookup hành chính (`resolveProvince`, `resolveWard`, `matchProvinceFromText`, `matchWardInProvince`, `matchUniqueWardGlobally`) với overhead gần bằng 0 sau khi đã nạp xong.
- **FR-04**: Dùng `inFlightPromiseRef` trong `SystemSettingsContext.jsx` để đảm bảo tại một thời điểm chỉ có tối đa 1 request `GET /api/public/settings` đang chờ.
- **FR-05**: Cập nhật `lastFetchedAtRef.current = Date.now()` và xóa `inFlightPromiseRef.current = null` trong khối `finally` của `refreshPublicSettings`.
- **FR-06**: Cung cấp runbook 3 bước thiết lập keep-alive ngoài (UptimeRobot / `cron-job.org`), tránh dùng GitHub Actions cron do dễ gặp Cloudflare HTTP 429 từ IP datacenter.

---

## 4. Success Criteria

- **SC-01**: Sau khi khởi tạo `AddressVerificationServiceImpl`, không có thao tác đọc/parse `vn-admin-2025.json` nào xảy ra cho tới lần lookup đầu tiên (`isDatasetLoaded() == false` → `true`).
- **SC-02**: Khi kích hoạt đồng thời đa luồng vào `AddressVerificationServiceImpl`, dữ liệu tỉnh/phường được nạp đúng 1 lần, không nhân đôi bản ghi và không ném ngoại lệ đồng thời.
- **SC-03**: Khi người dùng liên tục kích hoạt `focus` / `visibilitychange` trong lúc `/api/public/settings` còn `(pending)`, số lượng request HTTP thực tế gửi đi là **1**.
- **SC-04**: Toàn bộ Backend tests (`mvnw test`) và Frontend gates (`npm run lint`, `npm test`, `npm run build`) đều pass.
