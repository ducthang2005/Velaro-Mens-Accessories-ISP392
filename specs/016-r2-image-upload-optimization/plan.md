# Implementation Plan: Sửa lỗi Upload Logo Thương Hiệu & Tối ưu Hóa Cơ Chế Lưu Ảnh Cloudflare R2 (`016-r2-image-upload-optimization`)

**Branch**: `016-r2-image-upload-optimization` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

---

## 1. Tóm tắt Kiến trúc & Tuân thủ Hiến pháp (`.specify/memory/constitution.md`)

* **Backend (`velaro-backend/velaro-backend/`)**: Java 17, Spring Boot 3.3.5, AWS SDK S3 `2.25.11` (tương thích Cloudflare R2). Tuân thủ kiến trúc `Controller → Service → Repository`, không expose entity mới, không hardcode secret key (đọc hoàn toàn qua `application.properties` / biến môi trường).
* **Frontend (`velaro-frontend/`)**: React 19, Vite, Tailwind CSS, Axios instance tập trung tại `src/services/api.js`, endpoint khai báo tại `src/constants/apiEndpoints.js`, dùng `VITE_API_BASE_URL`.
* **Mục tiêu trọng tâm**:
  1. Sửa triệt để lỗi upload ảnh logo thương hiệu & lỗi tương thích AWS SDK v2 ↔ Cloudflare R2 (`pathStyleAccessEnabled(true)` + `chunkedEncodingEnabled(false)` + `RequestBody.fromBytes`).
  2. Hợp nhất về 1 `S3Client` bean duy nhất (`R2Config`) và 1 `R2StorageService` duy nhất, xóa sạch `System.out.println` lộ `accessKey`/`secretKey`.
  3. Thêm `ImageValidationUtil` kiểm tra kích thước (`<= 10MB`), MIME whitelist và magic bytes thực tế ở Backend.
  4. Xóa file cũ an toàn sau khi lưu DB thành công (`AccountService`, `BrandServiceImpl`) và dọn file rác trên R2 khi cập nhật/xóa Combo (`ComboServiceImpl`).
  5. Tối ưu ảnh sang WebP ở phía Frontend (`imageOptimizer.js`), chuẩn hóa mọi service upload qua `api.js` (sửa lỗi URL tương đối `/api/support/upload`) và khắc phục hiển thị fallback trong `BrandTable.jsx`.

---

## 2. Thiết kế Chi tiết Backend

### 2.1. `config/R2Config.java` (Cập nhật)
* Khai báo duy nhất `@Bean S3Client` cho toàn bộ ứng dụng:
  * `.endpointOverride(URI.create("https://" + accountId + ".r2.cloudflarestorage.com"))`
  * `.credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey)))`
  * `.region(Region.of("auto"))`
  * `.serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).chunkedEncodingEnabled(false).build())`
* **Lý do**: Cloudflare R2 yêu cầu tắt `aws-chunked` signing (`chunkedEncodingEnabled(false)`) và bật path-style access (`pathStyleAccessEnabled(true)`) để hoạt động ổn định trên mọi bucket (`velaro-avatars`, `velaro-brands`, `velaro-products`, `velaro-database-backups`).

### 2.2. `util/ImageValidationUtil.java` (Tạo mới)
* Record / inner class `ValidatedImage(byte[] bytes, String contentType, String extension)`.
* Quy tắc validate:
  * Reject `null` hoặc `file.isEmpty()`.
  * Reject `file.getSize() > 10 * 1024 * 1024` (`10MB`).
  * Kiểm tra `Content-Type` (chữ thường) thuộc tập hợp: `image/jpeg`, `image/jpg`, `image/png`, `image/webp`, `image/gif`.
  * Đọc `byte[] bytes = file.getBytes()` và đối chiếu **magic bytes** ở đầu mảng byte:
    * **JPEG**: `bytes.length >= 3 && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF` → `("image/jpeg", "jpg")`
    * **PNG**: `bytes.length >= 8 && 89 50 4E 47 0D 0A 1A 0A` → `("image/png", "png")`
    * **WebP**: `bytes.length >= 12 && "RIFF"` (bytes 0..3) và `"WEBP"` (bytes 8..11) → `("image/webp", "webp")`
    * **GIF**: `bytes.length >= 6 && ("GIF87a" || "GIF89a")` → `("image/gif", "gif")`
  * Ném `IllegalArgumentException` với thông điệp Tiếng Việt rõ ràng khi vi phạm bất kỳ điều kiện nào (tránh cắt chuỗi từ `originalFilename` gây `StringIndexOutOfBoundsException`).

### 2.3. `service/R2StorageService.java` (Refactor)
* Dùng `@Slf4j` và `@RequiredArgsConstructor` (hoặc constructor injection) để inject `S3Client` từ `R2Config`.
* **Xóa bỏ**:
  * Field `private S3Client s3Client;` tự khởi tạo trong `@PostConstruct init()`.
  * Toàn bộ `System.out.println("LOADED ACCESS KEY: ...")` và `System.out.println("LOADED SECRET KEY: ...")`.
* **Chuẩn hóa phương thức Upload** (dùng helper nội bộ `putValidatedImage(String bucket, String basePublicUrl, String keyPrefix, MultipartFile file)`):
  * Validate bằng `ImageValidationUtil.validate(file)`.
  * Tạo key: `(keyPrefix != null ? keyPrefix + "/" : "") + UUID.randomUUID() + "." + validated.extension()`.
  * Gọi `s3Client.putObject(PutObjectRequest..., RequestBody.fromBytes(validated.bytes()))`.
  * Trả về URL chuẩn hóa không bị lặp dấu `/` (`stripTrailingSlash(basePublicUrl) + "/" + key`).
  * Các API public của service:
    * `uploadImage(MultipartFile file)` → bucket `bucketName` (`velaro-avatars`), key `<uuid>.<ext>`
    * `uploadBrandImage(MultipartFile file)` → bucket `brandBucketName` (`velaro-brands`), key `brands/<uuid>.<ext>`
    * `uploadProductImage(MultipartFile file)` → bucket `productBucketName` (`velaro-products`), key `<uuid>.<ext>`
    * `uploadSupportImage(MultipartFile file)` → bucket `productBucketName` (`velaro-products`), key `support/<uuid>.<ext>`
* **Chuẩn hóa phương thức Xóa theo URL** (dùng helper `deleteObjectByUrl(String bucket, String basePublicUrl, String url)`):
  * Kiểm tra `url` bắt đầu bằng `stripTrailingSlash(basePublicUrl) + "/"`, tách chính xác `key` và gọi `s3Client.deleteObject(...)`, ghi `log.warn` nếu R2 xóa thất bại thay vì `System.err.println`.
  * Cung cấp: `deleteAvatarByUrl(String url)`, `deleteBrandImageByUrl(String url)`, `deleteProductImageByUrl(String url)`.
* **Giữ nguyên** 4 phương thức backup DB: `uploadFile`, `downloadFile`, `listFiles`, `deleteFile`.

### 2.4. Refactor Controllers & Services liên quan
* **`controller/BrandController.java`**:
  * Thêm `@Slf4j`. Trong `uploadBrandLogo()`: bắt `IllegalArgumentException` trả `400 Bad Request` (`Map.of("error", e.getMessage())`), bắt `Exception e` ghi `log.error("Lỗi upload logo thương hiệu", e)` và trả `500` với thông điệp an toàn (`"Lỗi khi upload ảnh logo lên hệ thống lưu trữ"`).
* **`controller/ComboController.java`**:
  * Thêm `@Slf4j`. Trong `uploadThumbnail()` và `uploadGalleryImage()`: bắt `IllegalArgumentException` trả `400`, log lỗi đầy đủ qua `log.error(...)` thay vì nuốt exception.
* **`controller/AccountController.java`**:
  * Thêm `@Slf4j`. Xóa `System.out.println("ENTERING UPLOAD METHOD")` và `e.printStackTrace()`, thay bằng `log.error(...)`.
* **`controller/SupportTicketController.java`**:
  * Bỏ inject `S3Client`, `bucketName`, `publicUrl`; thay bằng `private final R2StorageService r2StorageService;`.
  * `uploadImage(@RequestParam("file") MultipartFile file)` gọi `r2StorageService.uploadSupportImage(file)`; trả `400` cho `IllegalArgumentException` và `500` cho lỗi R2.
* **`service/impl/ProductImageServiceImpl.java`**:
  * Bỏ inject `S3Client`, `bucketName`, `publicUrl`; thay bằng `private final R2StorageService r2StorageService;`.
  * `uploadImage()` gọi `r2StorageService.uploadProductImage(file)` (giữ nguyên logic cập nhật `isThumbnail` và `@CacheEvict`); giữ nguyên ném `IllegalArgumentException` ra ngoài nếu file sai định dạng để controller/Spring xử lý, không bọc thành `RuntimeException` che mất lỗi validation.
  * `deleteImage()` gọi `r2StorageService.deleteProductImageByUrl(imageUrl)` rồi xóa DB.
* **`service/AccountService.java`**:
  * `updateAvatar()`:
    1. Lưu `String oldAvatarUrl = account.getAvatarUrl();`
    2. Upload ảnh mới: `String newAvatarUrl = r2StorageService.uploadImage(file);`
    3. Lưu DB: `account.setAvatarUrl(newAvatarUrl); accountRepository.save(account);`
    4. Nếu `oldAvatarUrl` khác rỗng và khác `newAvatarUrl`, gọi `r2StorageService.deleteAvatarByUrl(oldAvatarUrl);`
* **`service/impl/BrandServiceImpl.java`**:
  * `updateBrand()`:
    1. Lưu `String oldLogoUrl = brand.getLogoUrl();`
    2. Cập nhật field mới và gọi `Brand updatedBrand = brandRepository.save(brand);`
    3. Chỉ sau khi DB save thành công, nếu `oldLogoUrl != null && !oldLogoUrl.isEmpty() && !oldLogoUrl.equals(updatedBrand.getLogoUrl())`, gọi `r2StorageService.deleteBrandImageByUrl(oldLogoUrl);`
* **`service/impl/ComboServiceImpl.java`**:
  * `updateCombo(int id, Combo updatedCombo)`: lưu `oldImageUrl`; sau khi `comboRepository.save(combo)` thành công, nếu `oldImageUrl` khác `combo.getImageUrl()`, gọi `r2StorageService.deleteProductImageByUrl(oldImageUrl)`.
  * `deleteGalleryImage(int imageId)`: tìm `ComboImage` bằng `findById(imageId)`, xóa file R2 qua `r2StorageService.deleteProductImageByUrl(img.getImageUrl())` và xóa bản ghi DB.
  * `deleteCombo(int id)`: lấy `Combo` và danh sách `comboImageRepository.findByComboComboId(id)` trước khi xóa DB; sau khi xóa DB thành công, xóa thumbnail và toàn bộ gallery image URLs trên R2.

---

## 3. Thiết kế Chi tiết Frontend

### 3.1. `src/utils/imageOptimizer.js` (Tạo mới)
* Hàm `optimizeImageFile(file, options)`:
  * `options`: `{ maxWidth = 1600, maxHeight = 1600, quality = 0.82, maxBytes = 10 * 1024 * 1024 }`.
  * Validate trước khi xử lý: kiểm tra `file` tồn tại, `file.type` bắt đầu bằng `image/`, và kích thước gốc hợp lý (nếu `<= maxBytes` vẫn nén để tối ưu; nếu vượt quá `maxBytes` sau khi nén thì ném `Error` tiếng Việt).
  * Nếu `file.type === "image/gif"` hoặc `file.type === "image/svg+xml"` (hoặc môi trường không hỗ trợ `HTMLCanvasElement` / `toBlob`): trả về `file` gốc (không làm mất animation của GIF).
  * Dùng `Image` / `createImageBitmap` (kèm `URL.revokeObjectURL` trong `finally` để tránh memory leak) vẽ lên `<canvas>` theo tỷ lệ thu nhỏ (`Math.min(maxWidth / width, maxHeight / height, 1)`), xuất `canvas.toBlob(..., "image/webp", quality)`.
  * Đóng gói lại thành `new File([blob], baseName + ".webp", { type: "image/webp" })`; nếu kích thước file sau nén lớn hơn file gốc (trường hợp ảnh đã là WebP nhỏ) thì giữ nguyên file gốc.

### 3.2. `src/services/api.js` & `src/constants/apiEndpoints.js` (Cập nhật)
* **`src/services/api.js`**:
  * Trong request interceptor:
    ```js
    if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
    }
    ```
    để Axios / trình duyệt tự động set `multipart/form-data; boundary=...` mà không bị ghi đè bởi header mặc định `"application/json"`.
* **`src/constants/apiEndpoints.js`**:
  * Bổ sung tập trung các endpoint còn thiếu:
    * `COMBOS: "/combos"`, `COMBO_DETAIL: (id) => \`/combos/${id}\``, `COMBO_UPLOAD_THUMBNAIL: "/combos/upload-thumbnail"`, `COMBO_GALLERY: (comboId) => \`/combos/${comboId}/gallery\``, `COMBO_GALLERY_IMAGE: (imageId) => \`/combos/gallery/${imageId}\``, `COMBO_ITEMS: (comboId) => \`/combos/${comboId}/items\``
    * `SUPPORT_UPLOAD: "/support/upload"`, `SUPPORT_TICKETS: "/support/tickets"`, `SUPPORT_MY_TICKETS: "/support/tickets/my"`, `SUPPORT_TICKET_DETAIL: (id) => \`/support/tickets/${id}/detail\``, `SUPPORT_TICKET_REPLY: (id) => \`/support/tickets/${id}/reply\``, `SUPPORT_TICKET_CUSTOMER_REPLY: (id) => \`/support/tickets/${id}/customer-reply\``, `SUPPORT_TICKET_CLOSE: (id) => \`/support/tickets/${id}/close\``

### 3.3. Chuẩn hóa Services Upload & Hỗ trợ
* **`src/services/brandService.js`**:
  * `uploadLogo(fileOrFormData)`: chấp nhận `File` hoặc `FormData`; tối ưu ảnh qua `optimizeImageFile(file, { maxWidth: 512, maxHeight: 512 })`; gọi `api.post(API_ENDPOINTS.BRAND_UPLOAD_LOGO, formData)` và extract lỗi từ `error.response?.data?.error || error.response?.data?.message || error.message`.
* **`src/services/productService.js`**:
  * `uploadImage(productId, fileOrFormData, isThumbnail)`: tương tự, tối ưu ảnh qua `optimizeImageFile(file, { maxWidth: 1600, maxHeight: 1600 })`, gọi `api.post(API_ENDPOINTS.PRODUCT_UPLOAD_IMAGE(productId), formData)`.
* **`src/services/profileService.js`**:
  * `uploadAvatar(fileOrFormData)`: tối ưu qua `optimizeImageFile(file, { maxWidth: 512, maxHeight: 512 })`, gọi `api.post(API_ENDPOINTS.ACCOUNT_UPLOAD_AVATAR, formData)` (bỏ set thủ công `"Content-Type": "multipart/form-data"` để interceptor xử lý boundary chuẩn).
* **`src/services/comboService.js`**:
  * Chuyển các URL sang `API_ENDPOINTS.*`, tích hợp `optimizeImageFile(..., { maxWidth: 1600, maxHeight: 1600 })` cho `uploadThumbnail` và `uploadGalleryImage`.
* **`src/services/supportService.js` (Tạo mới)**:
  * `uploadImage(file)`: tối ưu ảnh qua `optimizeImageFile(file, { maxWidth: 1600, maxHeight: 1600 })` và gọi `api.post(API_ENDPOINTS.SUPPORT_UPLOAD, formData)` → trả `{ imageUrl }`.
* **`src/pages/customer/MySupportTickets.jsx` & `src/pages/staff/Dashboard.jsx`**:
  * Thay toàn bộ `fetch("/api/support/upload", ...)` / `fetch(\`${API_BASE_URL}/support/upload\`, ...)` bằng `supportService.uploadImage(file)` (loại bỏ hoàn toàn lỗi URL tương đối khi deploy tách domain Vercel ↔ Render).

### 3.4. `src/components/manager/BrandTable.jsx` & `src/pages/manager/BrandListPage.jsx` (Cập nhật)
* **`BrandTable.jsx`**:
  * Không còn fallback về `"https://via.placeholder.com/50"`.
  * Tạo sub-component `BrandAvatarCell`:
    * Nếu `brand.logoUrl` có giá trị và chưa lỗi (`!imgError`), render `<img src={brand.logoUrl} alt={brand.brandName} onError={() => setImgError(true)} className="w-8 h-8 rounded-full object-cover border border-borderColor bg-tertiary" />` (kèm `useEffect` reset `imgError` khi `brand.logoUrl` đổi).
    * Nếu `brand.logoUrl` rỗng hoặc ảnh lỗi (`imgError === true`), hiển thị `<BrandLogo brandName={brand.brandName} className="w-6 h-6 text-textPrimary" />` bọc trong khung tròn gọn gàng.
* **`BrandListPage.jsx`**:
  * Thay `alert(...)` khi tải/lưu/xóa thương hiệu bằng `toast.success(...)` / `toast.error(...)` (đồng bộ với `ProductList.jsx` và `ComboManagePage.jsx`).

---

## 4. Chiến lược Kiểm thử & Xác minh

1. **Backend Unit Tests**:
   * `ImageValidationUtilTest`: test file hợp lệ (JPEG/PNG/WebP/GIF magic bytes), file rỗng, file > 10MB, file giả mạo header text/html mang đuôi `.jpg`, MIME không hợp lệ.
   * `R2StorageServiceTest`: mock `S3Client` xác minh `uploadBrandImage` dùng `brands/<uuid>.webp`, `uploadSupportImage` dùng `support/<uuid>.*`, `uploadProductImage` & `uploadImage` gọi đúng bucket và URL không bị double slash, `delete*ByUrl` xóa đúng key.
   * Chạy `mvn -f "velaro-backend/velaro-backend/pom.xml" test` và `mvn -f "velaro-backend/velaro-backend/pom.xml" compile`.
2. **Frontend Unit Tests & Build**:
   * `src/utils/__tests__/imageOptimizer.test.js`: test validate loại file không phải ảnh, file vượt kích thước, giữ nguyên GIF, fallback khi không có Canvas/WebP và chuyển đổi file sang WebP khi Canvas mock hoạt động.
   * Chạy `npm --prefix velaro-frontend run test` và `npm --prefix velaro-frontend run build`.

---

## 5. Lưu ý Triển khai Môi trường Production (Render & Supabase DB)

* **Render Dashboard Environment Variables**: Khi deploy bản fix lên Render, cần kiểm tra chắc chắn các biến môi trường sau trên Render khớp với `render.env`:
  * `CLOUDFLARE_R2_ACCOUNT_ID`, `CLOUDFLARE_R2_ACCESS_KEY`, `CLOUDFLARE_R2_SECRET_KEY`
  * `CLOUDFLARE_R2_BUCKET_NAME`, `CLOUDFLARE_R2_PUBLIC_URL`
  * `CLOUDFLARE_R2_BRAND_BUCKET_NAME`, `CLOUDFLARE_R2_BRAND_PUBLIC_URL`
  * `CLOUDFLARE_R2_PRODUCT_BUCKET_NAME`, `CLOUDFLARE_R2_PRODUCT_PUBLIC_URL`
* **Dữ liệu 12 Brand hiện có trong PostgreSQL**: Hệ thống không tự động xóa URL Unsplash cũ trong DB; sau khi deploy bản fix, Manager có thể upload lại từng logo riêng cho 12 thương hiệu (hoặc xóa giá trị `logo_url` placeholder nếu muốn bảng hiển thị fallback vector `BrandLogo`).
