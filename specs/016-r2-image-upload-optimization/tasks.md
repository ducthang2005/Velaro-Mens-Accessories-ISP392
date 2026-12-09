# Tasks: Sửa lỗi Upload Logo Thương Hiệu & Tối ưu Hóa Cơ Chế Lưu Ảnh Cloudflare R2 (`016-r2-image-upload-optimization`)

**Input**: Design documents from `/specs/016-r2-image-upload-optimization/`  
**Prerequisites**: `spec.md`, `plan.md`

---

## Phase 1: Backend Core R2 & Validation

- [x] [T001] [US1] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/config/R2Config.java`: cấu hình duy nhất `@Bean S3Client` với `S3Configuration.builder().pathStyleAccessEnabled(true).chunkedEncodingEnabled(false).build()` để tương thích hoàn toàn với Cloudflare R2 trên mọi bucket.
- [x] [T002] [P] [US2] Tạo `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/util/ImageValidationUtil.java`: kiểm tra file rỗng, giới hạn `10MB`, whitelist MIME (`image/jpeg`, `image/png`, `image/webp`, `image/gif`), đối chiếu magic bytes đầu file và trả về `ValidatedImage(bytes, contentType, extension)` (ném `IllegalArgumentException` nếu không hợp lệ).
- [x] [T003] [US1] [US2] Refactor `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/R2StorageService.java`: inject `S3Client` từ `R2Config` (bỏ `@PostConstruct` tự tạo client và xóa toàn bộ `System.out.println` in `accessKey`/`secretKey`), dùng `@Slf4j`, chuẩn hóa `uploadImage`, `uploadBrandImage`, `uploadProductImage`, `uploadSupportImage` qua `ImageValidationUtil` + `RequestBody.fromBytes`, bổ sung `deleteProductImageByUrl` và helper `deleteObjectByUrl` xử lý trailing slash an toàn (giữ nguyên 4 hàm backup DB).

---

## Phase 2: Backend Service Refactor & Orphan Cleanup

- [x] [T004] [P] [US1] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/BrandController.java`, `ComboController.java` và `AccountController.java`: dùng `@Slf4j` ghi log lỗi chuẩn (xóa `System.out.println` / `e.printStackTrace()`), bắt `IllegalArgumentException` trả `400 Bad Request` và lỗi lưu trữ R2 trả `500` với thông điệp an toàn.
- [x] [T005] [P] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/SupportTicketController.java`: bỏ inject `S3Client` và `@Value` R2 trực tiếp, chuyển endpoint `POST /api/support/upload` sang gọi `r2StorageService.uploadSupportImage(file)` kèm xử lý lỗi `400`/`500`.
- [x] [T006] [P] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/ProductImageServiceImpl.java`: bỏ inject `S3Client` và `@Value` R2 trực tiếp, chuyển sang gọi `r2StorageService.uploadProductImage(file)` và `r2StorageService.deleteProductImageByUrl(imageUrl)`, giữ nguyên xử lý `isThumbnail` và `@CacheEvict`.
- [x] [T007] [US4] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/AccountService.java` và `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/BrandServiceImpl.java`: đảm bảo upload ảnh mới và lưu DB thành công **trước** khi gọi xóa ảnh cũ trên R2 (`deleteAvatarByUrl` / `deleteBrandImageByUrl`).
- [x] [T008] [US4] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/service/impl/ComboServiceImpl.java`: dọn file trên R2 qua `r2StorageService.deleteProductImageByUrl()` khi thay đổi thumbnail trong `updateCombo()`, khi xóa ảnh gallery trong `deleteGalleryImage(imageId)`, và khi xóa toàn bộ combo trong `deleteCombo(id)`.

---

## Phase 3: Frontend Image Optimizer & Unified API Services

- [x] [T009] [P] [US3] Tạo `velaro-frontend/src/utils/imageOptimizer.js`: kiểm tra loại file ảnh & dung lượng tối đa `10MB`, resize giữ tỷ lệ (`512px` cho avatar/logo, `1600px` cho product/combo/support) và nén sang `image/webp` (`quality = 0.82`) bằng Canvas API (giữ nguyên GIF động và fallback an toàn khi môi trường không hỗ trợ Canvas WebP).
- [x] [T010] [P] [US3] Cập nhật `velaro-frontend/src/services/api.js` (xóa `Content-Type` mặc định trong request interceptor khi `config.data instanceof FormData`) và bổ sung đầy đủ endpoint Combo & Support vào `velaro-frontend/src/constants/apiEndpoints.js`.
- [x] [T011] [US3] Chuẩn hóa `velaro-frontend/src/services/brandService.js`, `productService.js`, `profileService.js`, `comboService.js` và tạo `velaro-frontend/src/services/supportService.js`: dùng Axios instance `api` + `API_ENDPOINTS` + `optimizeImageFile` cho mọi luồng upload ảnh.

---

## Phase 4: Brand Table UI Fix & Support Upload Fix

- [x] [T012] [P] [US3] Cập nhật `velaro-frontend/src/pages/customer/MySupportTickets.jsx` và `velaro-frontend/src/pages/staff/Dashboard.jsx`: thay `fetch("/api/support/upload")` / `fetch(\`${API_BASE_URL}/support/upload\`)` bằng `supportService.uploadImage(file)`.
- [x] [T013] [P] [US1] Cập nhật `velaro-frontend/src/components/manager/BrandTable.jsx` và `velaro-frontend/src/pages/manager/BrandListPage.jsx`: gỡ bỏ `via.placeholder.com`, thêm state `onError` fallback sang `<BrandLogo />` hoặc badge chữ cái đầu khi logo rỗng/lỗi tải, và thay `alert()` bằng `toast.success`/`toast.error`.

---

## Phase 5: Unit Tests & Build Verification

- [x] [T014] [P] [US2] Viết unit test Backend trong `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/util/ImageValidationUtilTest.java` và `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/R2StorageServiceTest.java`.
- [x] [T015] [P] [US3] Viết unit test Frontend trong `velaro-frontend/src/utils/__tests__/imageOptimizer.test.js`.
- [x] [T016] [US1] [US2] [US3] [US4] Chạy xác minh đầy đủ: `mvn -f "velaro-backend/velaro-backend/pom.xml" test`, `mvn -f "velaro-backend/velaro-backend/pom.xml" compile`, `npm --prefix velaro-frontend run test`, và `npm --prefix velaro-frontend run build`.
