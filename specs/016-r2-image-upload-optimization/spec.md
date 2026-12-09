# Feature Specification: Sửa lỗi Upload Logo Thương Hiệu & Tối ưu Hóa Cơ Chế Lưu Ảnh Cloudflare R2 (`016-r2-image-upload-optimization`)

**Feature Branch**: `016-r2-image-upload-optimization`  
**Created**: 2026-12-09  
**Status**: Implemented  
**Target Scope**: `velaro-backend/velaro-backend/src/` & `velaro-frontend/src/`

---

## Bối cảnh & Phân Tích Nguyên Nhân Gốc (Root Cause Analysis)

Từ ảnh chụp màn hình lỗi thực tế trên môi trường production (`velaro-mens-accessories.vercel.app` ↔ `velaro-backend.onrender.com`) và đối chiếu trực tiếp mã nguồn + API/R2 hiện tại, hệ thống đang gặp 2 lỗi chính cùng các điểm yếu kỹ thuật về lưu trữ ảnh:

### 1. Lỗi `"Có lỗi xảy ra khi lưu: Lỗi khi upload ảnh logo"` (`POST /api/brands/upload-logo`)
* **Nguyên nhân chính (AWS SDK Chunked Signing vs Cloudflare R2)**:
  * Trong `R2StorageService.uploadBrandImage()` (`velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/R2StorageService.java`), hàm upload sử dụng `RequestBody.fromInputStream(file.getInputStream(), file.getSize())`.
  * Trong `S3Configuration` của AWS SDK for Java v2 (`2.25.11`), hệ thống chưa cấu hình `.chunkedEncodingEnabled(false)`. Khi dùng `fromInputStream`, SDK mặc định ký payload theo cơ chế `aws-chunked` (`STREAMING-AWS4-HMAC-SHA256-PAYLOAD`), điều mà endpoint S3 của Cloudflare R2 từ chối.
* **Nuốt lỗi ở Controller**:
  * `BrandController.uploadBrandLogo()` (`BrandController.java`) bắt `Exception e` nhưng không ghi log và trả cứng thông điệp `"Lỗi khi upload ảnh logo"`, che khuất nguyên nhân thực sự khi debug trên Render.
* **Lỗi cấu hình `S3Client` song song & thiếu đồng bộ**:
  * `R2Config.java` khai báo `@Bean S3Client` (đang được inject vào `ProductImageServiceImpl` và `SupportTicketController`) nhưng **thiếu cả `.pathStyleAccessEnabled(true)` lẫn `.chunkedEncodingEnabled(false)`**.
  * Kiểm tra read-only các bucket trên R2 thực tế xác nhận: `velaro-avatars` (dùng `R2StorageService` có `pathStyleAccessEnabled(true)` và `RequestBody.fromBytes`) có file, trong khi `velaro-brands` và `velaro-products` đều đang có `0` object.
* **Lỗi cắt đuôi file không an toàn**:
  * `R2StorageService.uploadBrandImage()` gọi `originalFilename.substring(originalFilename.lastIndexOf("."))` mà không kiểm tra `originalFilename.contains(".")`, tiềm ẩn `StringIndexOutOfBoundsException` nếu tên file không có dấu chấm.

### 2. Lỗi 12 thương hiệu hiển thị cùng 1 ảnh trong bảng Quản lý Thương Hiệu
* **Nguyên nhân dữ liệu**:
  * Kiểm tra trực tiếp phản hồi từ `GET https://velaro-backend.onrender.com/api/brands` xác nhận **12/12 bản ghi thương hiệu** trong PostgreSQL đang lưu chung một URL placeholder từ Unsplash (`https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300&auto=format&fit=crop&q=80`).
* **Nguyên nhân UI & Luồng cập nhật**:
  * `BrandTable.jsx` hiển thị thẳng `<img src={brand.logoUrl || "https://via.placeholder.com/50"} />` (dịch vụ `via.placeholder.com` không ổn định và không có `onError` fallback).
  * Do lỗi upload ở mục (1), Manager không thể tải lên logo mới để ghi đè URL Unsplash cũ trong DB.

### 3. Các điểm yếu cần tối ưu hóa đồng thời
* **Lộ thông tin nhạy cảm ra log**: `R2StorageService.init()` đang in trực tiếp `accessKey` và `secretKey` bằng `System.out.println`; `AccountController.uploadAvatar()` dùng `System.out.println` và `e.printStackTrace()`.
* **Thiếu validate file ảnh phía Backend**: Hiện chỉ dựa vào `accept="image/*"` ở HTML input; chưa kiểm tra file rỗng, giới hạn kích thước, MIME whitelist hoặc magic bytes đầu file ở server.
* **Chưa nén/resize ảnh trước khi upload**: Ảnh gốc dung lượng lớn được giữ nguyên (tốn băng thông, R2 storage và tốc độ tải trang); container Backend giới hạn `-Xmx384m` nên việc resize/nén WebP cần thực hiện ở phía Client (Canvas API).
* **Không đồng nhất cách gọi API upload ở Frontend**: `MySupportTickets.jsx` gọi `fetch("/api/support/upload")` bằng URL tương đối (gây lỗi khi Frontend Vercel gọi sang Backend Render khác domain); `brandService.js` và `productService.js` dùng `fetch()` rời rạc thay vì Axios instance `api.js`.
* **File rác (Orphaned Files) & thứ tự xóa không an toàn trên R2**:
  * `AccountService.updateAvatar()` và `BrandServiceImpl.updateBrand()` xóa ảnh cũ trên R2 **trước** khi upload/lưu DB mới thành công (nếu bước sau lỗi sẽ mất luôn ảnh cũ).
  * `ComboServiceImpl` (`updateCombo`, `deleteGalleryImage`, `deleteCombo`) hoàn toàn chưa xóa file ảnh trên R2.

---

## User Stories

### US-01: Sửa lỗi Upload Brand Logo & Hiển thị Bảng Thương Hiệu (Priority: P1)
Là Manager/Admin, tôi muốn tải lên logo thương hiệu (và các ảnh sản phẩm/combo/support) lên Cloudflare R2 thành công, đồng thời xem đúng logo hoặc fallback đẹp mắt trong bảng Quản lý Thương Hiệu với thông báo Toast rõ ràng.

**Acceptance Scenarios**:
1. **Given** Manager mở modal thêm/sửa thương hiệu và chọn ảnh logo hợp lệ (`.jpg`, `.png`, `.webp`), **When** nhấn Lưu, **Then** backend upload thành công lên bucket `velaro-brands`, trả về public URL hợp lệ và cập nhật `logoUrl` mới vào DB.
2. **Given** một thương hiệu chưa có `logoUrl`, URL là placeholder cũ hoặc URL ảnh bị lỗi tải (`onError`), **When** render `BrandTable.jsx`, **Then** hiển thị logo vector `BrandLogo` (nếu khớp tên thương hiệu hệ thống) hoặc badge chữ cái đầu gọn gàng thay vì ảnh vỡ hoặc `via.placeholder.com`.
3. **Given** thao tác upload/lưu thương hiệu thành công hoặc thất bại, **When** API trả kết quả, **Then** giao diện hiển thị thông báo qua `react-toastify` (`toast.success` / `toast.error`) thay cho `alert()` chặn luồng trình duyệt, kèm thông báo lỗi cụ thể nếu file không hợp lệ.

### US-02: Hợp nhất R2StorageService, Bảo mật Log & Validate Ảnh Phía Backend (Priority: P1)
Là Kỹ sư hệ thống, tôi muốn toàn bộ ứng dụng dùng chung một bean `S3Client` và một `R2StorageService` duy nhất, không in khóa bí mật ra log, và mọi endpoint upload ảnh đều kiểm tra MIME + magic bytes an toàn.

**Acceptance Scenarios**:
1. **Given** ứng dụng Spring Boot khởi động, **When** `R2Config` và `R2StorageService` khởi tạo, **Then** chỉ tồn tại 1 `S3Client` bean duy nhất cấu hình `pathStyleAccessEnabled(true)` và `chunkedEncodingEnabled(false)`, không có bất kỳ lệnh `System.out.println` nào in `accessKey`/`secretKey`.
2. **Given** bất kỳ module nào (`AccountService`, `BrandController`, `ProductImageServiceImpl`, `ComboServiceImpl`, `SupportTicketController`) upload hoặc xóa ảnh, **When** thực thi, **Then** đều gọi qua `R2StorageService` thay vì tự inject `S3Client`.
3. **Given** người dùng gửi file rỗng, file vượt quá `10MB`, file giả mạo đuôi ảnh (ví dụ `.exe`/`.txt`/`.html` đổi tên thành `.jpg`) hoặc `Content-Type` không thuộc `image/jpeg`, `image/png`, `image/webp`, `image/gif`, **When** gọi endpoint upload, **Then** Backend từ chối với HTTP `400 Bad Request` và thông báo lỗi Tiếng Việt rõ ràng, không đẩy file lên R2.

### US-03: Nén WebP Phía Client & Chuẩn Hóa Luồng Upload Frontend (Priority: P2)
Là Người dùng / Manager / Staff, tôi muốn ảnh tải lên được tự động thu gọn kích thước và nén sang WebP ngay trên trình duyệt để upload nhanh hơn, đồng thời mọi API upload đều đi qua Axios instance tập trung (`api.js`) để chạy ổn định trên cả Local và Vercel/Render.

**Acceptance Scenarios**:
1. **Given** người dùng chọn ảnh PNG/JPEG kích thước lớn (ví dụ 4000×3000px) để làm avatar, logo brand, ảnh sản phẩm, combo hoặc ticket hỗ trợ, **When** chuẩn bị gửi FormData, **Then** `imageOptimizer` tự động resize theo ngưỡng phù hợp (tối đa `512px` cho avatar/logo, `1600px` cho sản phẩm/combo/support), giữ kênh trong suốt (alpha) và nén sang định dạng `image/webp` (giữ nguyên nếu là ảnh động `.gif` hoặc trình duyệt không hỗ trợ `toBlob('image/webp')`).
2. **Given** Customer hoặc Staff tải ảnh trong `MySupportTickets.jsx` hoặc `Dashboard.jsx` trên môi trường production (Vercel gọi sang Render), **When** upload ảnh, **Then** request sử dụng `supportService.uploadImage(file)` qua `api.js` (với `VITE_API_BASE_URL` và tự động gắn Bearer Token, không hardcode URL tương đối `fetch("/api/support/upload")`).
3. **Given** `api.js` nhận `config.data instanceof FormData`, **When** interceptor xử lý request, **Then** tự động xóa header `Content-Type` mặc định (`application/json`) để trình duyệt tự sinh `multipart/form-data; boundary=...`.

### US-04: Chống File Rác (Orphaned Files) & An Toàn Khi Thay Thế Ảnh Trên R2 (Priority: P2)
Là Quản trị viên, tôi muốn hệ thống chỉ xóa ảnh cũ trên R2 sau khi đã upload ảnh mới và lưu DB thành công, đồng thời dọn sạch ảnh trên R2 khi xóa/cập nhật Combo.

**Acceptance Scenarios**:
1. **Given** người dùng cập nhật avatar (`AccountService.updateAvatar`) hoặc logo brand (`BrandServiceImpl.updateBrand`), **When** upload ảnh mới hoặc lưu DB thất bại, **Then** ảnh cũ trên R2 vẫn được giữ nguyên; ảnh cũ chỉ bị xóa sau khi bản ghi DB mới đã lưu thành công.
2. **Given** Manager thay đổi thumbnail Combo (`ComboServiceImpl.updateCombo`), xóa một ảnh gallery (`deleteGalleryImage`), hoặc xóa toàn bộ Combo (`deleteCombo`), **When** thao tác DB thành công, **Then** file ảnh tương ứng trên R2 được xóa sạch thông qua `R2StorageService.deleteProductImageByUrl()`.

---

## Functional Requirements

* **FR-01 (Unified R2 Client Configuration)**:
  * `R2Config.java` cung cấp bean `S3Client` duy nhất với `Region.of("auto")`, `endpointOverride`, `pathStyleAccessEnabled(true)` và `chunkedEncodingEnabled(false)` (trên `S3Configuration.builder()`).
  * `R2StorageService` nhận `S3Client` qua constructor injection; loại bỏ `@PostConstruct init()` và toàn bộ `System.out.println` chứa thông tin nhạy cảm.
* **FR-02 (Backend Image Validation)**:
  * Tạo `ImageValidationUtil` kiểm tra: file không null/empty, kích thước `<= 10 * 1024 * 1024` bytes (`10MB`), `Content-Type` thuộc whitelist (`image/jpeg`, `image/png`, `image/webp`, `image/gif`), và **magic bytes** thực tế khớp với định dạng (JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`, WebP `RIFF....WEBP`, GIF `GIF87a`/`GIF89a`).
  * Xác định phần mở rộng file đầu ra (`jpg`, `png`, `webp`, `gif`) dựa trên chữ ký file thực tế thay vì tin tưởng `originalFilename`.
* **FR-03 (Centralized Storage Operations)**:
  * `R2StorageService` cung cấp các phương thức upload chuẩn hóa bằng `RequestBody.fromBytes(validated.bytes())`:
    * `uploadImage(MultipartFile)` / `uploadAvatarImage(MultipartFile)` → `velaro-avatars`
    * `uploadBrandImage(MultipartFile)` → `velaro-brands` (key `brands/<uuid>.<ext>`)
    * `uploadProductImage(MultipartFile)` → `velaro-products` (key `<uuid>.<ext>`)
    * `uploadSupportImage(MultipartFile)` → `velaro-products` (key `support/<uuid>.<ext>`)
  * Cung cấp các phương thức xóa an toàn theo public URL (chuẩn hóa trailing slash của `publicUrl`): `deleteAvatarByUrl`, `deleteBrandImageByUrl`, `deleteProductImageByUrl`.
  * Giữ nguyên tương thích các phương thức backup DB (`uploadFile`, `downloadFile`, `listFiles`, `deleteFile`).
  * `ProductImageServiceImpl` và `SupportTicketController` bỏ inject `S3Client` trực tiếp và chuyển sang dùng `R2StorageService`.
* **FR-04 (Error Handling & Logging)**:
  * `BrandController`, `ComboController`, `AccountController`, `SupportTicketController` dùng SLF4J (`@Slf4j`) ghi log lỗi rõ ràng, trả `HTTP 400` cho `IllegalArgumentException` (lỗi file từ client) và `HTTP 500` với thông điệp an toàn khi R2 lỗi.
* **FR-05 (Safe Deletion & Combo R2 Cleanup)**:
  * `AccountService.updateAvatar()` và `BrandServiceImpl.updateBrand()` chỉ gọi xóa ảnh cũ trên R2 sau khi `save()` DB thành công.
  * `ComboServiceImpl` xóa ảnh cũ khi `updateCombo` đổi `imageUrl`, xóa file R2 khi `deleteGalleryImage(imageId)`, và xóa thumbnail + tất cả gallery images trên R2 khi `deleteCombo(id)`.
* **FR-06 (Frontend Client-Side WebP Optimization & Axios Standardization)**:
  * Tạo `velaro-frontend/src/utils/imageOptimizer.js` validate ảnh cơ bản (loại file, tối đa 10MB) và resize/nén WebP bằng `<canvas>` (`maxSize`: `512` cho avatar/logo, `1600` cho product/combo/support, `quality = 0.82`).
  * Cập nhật `api.js` request interceptor tự động xóa `Content-Type` khi `config.data instanceof FormData`.
  * Khai báo đủ endpoint trong `apiEndpoints.js`, chuẩn hóa `brandService.js`, `productService.js`, `profileService.js`, `comboService.js` và tạo mới `supportService.js` dùng `api` + `imageOptimizer`.
  * Cập nhật `MySupportTickets.jsx` và `Dashboard.jsx` dùng `supportService.uploadImage(file)`.
* **FR-07 (Brand Table Fallback & UX)**:
  * Cập nhật `BrandTable.jsx` loại bỏ `via.placeholder.com`, xử lý `onError` trên thẻ `<img>` để fallback sang `<BrandLogo />` hoặc ký tự viết tắt của thương hiệu.
  * Cập nhật `BrandListPage.jsx` dùng `toast.success` / `toast.error` thay cho `alert()`.

---

## Non-Functional Requirements

* **Bảo mật**: Không lộ bất kỳ `accessKey`, `secretKey`, hay stack trace nhạy cảm ra stdout/response; không bypass `SecurityConfig` hay JWT filter.
* **Hiệu năng & Tài nguyên**: Nén WebP thực hiện ở phía trình duyệt để không tăng tải CPU/RAM cho container Java (`-Xmx384m` trên Render).
* **Tương thích**: Giữ nguyên cấu trúc JSON response của các endpoint hiện có (`{"url": ...}`, `{"imageUrl": ...}`, `{"avatarUrl": ...}`) để không làm vỡ client hoặc test hiện hữu.

---

## Success Criteria

1. `mvn -f "velaro-backend/velaro-backend/pom.xml" test` và `mvn -f "velaro-backend/velaro-backend/pom.xml" compile` đạt `BUILD SUCCESS`.
2. `npm --prefix velaro-frontend run test` và `npm --prefix velaro-frontend run build` hoàn tất với exit code `0`.
3. Toàn bộ unit test mới cho `ImageValidationUtil`, `R2StorageService` và `imageOptimizer` vượt qua 100%.
4. Không còn lệnh `System.out.println` in credentials R2, không còn `S3Client` khởi tạo thủ công trong `R2StorageService`, và không còn `fetch("/api/support/upload")` hardcode URL tương đối ở Frontend.
