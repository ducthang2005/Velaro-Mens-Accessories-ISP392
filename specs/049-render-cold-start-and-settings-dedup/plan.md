# Plan: Tối ưu Cold-Start Backend Render & Chống Gọi Trùng `/api/public/settings` (`049`)

## 1. Tổng quan Kiến trúc & Phạm vi (Ponytail Mode)

Chỉ sửa đúng root cause tại 2 file production + 2 file unit test (không thêm dependency, không thêm wrapper hay cấu hình ngoài yêu cầu), kèm runbook 3 bước cho dịch vụ keep-alive bên ngoài.

---

## 2. Thiết kế Backend (`US-01`)

### File sửa: `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImpl.java`
- Gỡ import `jakarta.annotation.PostConstruct` và phương thức `@PostConstruct public void init()`.
- Thêm cơ chế đồng bộ lazy-load:
  ```java
  private final Object datasetLock = new Object();
  private volatile boolean datasetLoaded = false;
  ```
- Refactor `loadAdminDataset()` theo mẫu **double-checked locking**:
  1. Fast path: `if (datasetLoaded) return;`.
  2. Trong `synchronized (datasetLock)`: kiểm tra lại `if (datasetLoaded) return;`.
  3. Parse `data/vn-admin-2025.json` vào các collection cục bộ (`tempProvincesById`, `tempAllProvinces`, `tempWardsByCode`, `tempWardsByProvinceId`).
  4. Chỉ sau khi parse thành công toàn bộ mới gán vào các field (`clear` + `putAll`/`addAll`) và đặt `datasetLoaded = true` *(nếu gặp lỗi I/O tạm thời, không set `datasetLoaded = true` để lần gọi sau có thể thử lại; log lỗi rõ ràng)*.
- Thêm hàm package-private `boolean isDatasetLoaded()` để unit test kiểm chứng trực tiếp trạng thái lazy-load.
- Gọi `loadAdminDataset()` ở đầu các hàm lookup:
  - `resolveProvince`
  - `resolveWard`
  - `matchProvinceFromText`
  - `matchWardInProvince`
  - `matchUniqueWardGlobally`
  *(Các hàm public `suggestAddresses` và `verifyAddress` đều đi qua các hàm lookup trên nên được bảo vệ đầy đủ mà không trùng lặp lời gọi thừa).*

### File test: `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/impl/AddressVerificationServiceImplTest.java`
- Giữ nguyên toàn bộ 5 test hiện có.
- Bổ sung test:
  - `lazyLoad_shouldDeferDatasetUntilFirstLookup()`: khẳng định `new AddressVerificationServiceImpl().isDatasetLoaded()` là `false`, gọi `resolveProvince("79", ...)` chuyển sang `true` và trả đúng dữ liệu TP.HCM.
  - `lazyLoad_shouldBeThreadSafeUnderConcurrentCalls()`: khởi chạy nhiều luồng đồng thời (`ExecutorService` + `CountDownLatch`) gọi `resolveProvince` và khẳng định kết quả nhất quán, `isDatasetLoaded() == true`, không lỗi.

---

## 3. Thiết kế Frontend (`US-02`)

### File sửa: `velaro-frontend/src/context/SystemSettingsContext.jsx`
- Thêm `const inFlightPromiseRef = useRef(null);`.
- Cập nhật `refreshPublicSettings`:
  ```javascript
  const refreshPublicSettings = useCallback(async ({ force = false } = {}) => {
      if (inFlightPromiseRef.current) {
          return inFlightPromiseRef.current;
      }
      const now = Date.now();
      if (!force && now - lastFetchedAtRef.current < 3000) {
          return;
      }
      const requestPromise = (async () => {
          try {
              const data = await adminService.getPublicSettings();
              if (data && typeof data === "object") {
                  setSettings({
                      ...DEFAULT_PUBLIC_SETTINGS,
                      ...data,
                  });
              }
          } catch {
              // Fail-open: keep safe defaults if public settings endpoint is unreachable
          } finally {
              lastFetchedAtRef.current = Date.now();
              inFlightPromiseRef.current = null;
              setLoaded(true);
          }
      })();
      inFlightPromiseRef.current = requestPromise;
      return requestPromise;
  }, []);
  ```
- Giữ nguyên toàn bộ API context (`settings`, `loaded`, `refreshPublicSettings`) và sự kiện `focus`/`visibilitychange`.

### File test mới: `velaro-frontend/src/context/SystemSettingsContext.test.jsx`
- Dùng Vitest + Testing Library + `vi.mock("../services/adminService")`.
- Kiểm tra 3 kịch bản:
  1. Gửi lặp sự kiện `focus` và `visibilitychange` khi promise `/api/public/settings` đang `(pending)` → `getPublicSettings` chỉ được gọi **1 lần**.
  2. Khi promise resolve → state `settings` cập nhật đúng theo dữ liệu backend.
  3. Khi promise reject → fail-open giữ `DEFAULT_PUBLIC_SETTINGS`, giải phóng `inFlightPromiseRef`, cho phép gọi lại sau khi hết cooldown hoặc với `{ force: true }`.

---

## 4. Ops Runbook — Keep-Alive Render Free (Cách 1, 3 bước)

1. Đăng nhập hoặc tạo tài khoản miễn phí tại `https://uptimerobot.com` → bấm **Add New Monitor**.
2. Chọn:
   - **Monitor Type:** `HTTP(s)`
   - **Friendly Name:** `Velaro Backend`
   - **URL:** `https://velaro-backend.onrender.com/actuator/health`
   - **Monitoring Interval:** `5 minutes` (hoặc `10 minutes`)
3. Bấm **Create Monitor** → chờ 1 nhịp kiểm tra xác nhận trạng thái **Up (200 OK)**.
   - *Lưu ý:* Không dùng GitHub Actions cron vì IP datacenter dễ dính Cloudflare `429`. Nếu UptimeRobot gặp `429`, chuyển sang `cron-job.org` với HTTP `GET` có header `User-Agent` trình duyệt chuẩn.

---

## 5. Rủi ro & Biện pháp kiểm soát

- **Cold-start request địa chỉ đầu tiên**: Vẫn sẽ chịu một lần parse `vn-admin-2025.json` ở lần tra cứu địa chỉ đầu tiên thay vì lúc khởi động — hoàn toàn chấp nhận được vì đa số truy cập (login, xem sản phẩm, combo, AI chat) không cần file này.
- **Lỗi đồng bộ khi lazy-load**: Đã tránh bằng double-checked locking + nạp vào biến cục bộ trước khi gán.
- **Retry sau lỗi `/api/public/settings`**: Không nuốt lỗi làm kẹt `inFlightPromiseRef`; luôn reset về `null` trong `finally`.

---

## 6. Verification Gates

- Backend: `Set-Location "velaro-backend\velaro-backend"; .\mvnw.cmd -B test`
- Frontend: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`
