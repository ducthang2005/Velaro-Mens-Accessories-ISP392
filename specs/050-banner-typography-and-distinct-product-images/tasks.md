# Tasks: Tối ưu Ngắt Dòng Cụm Từ Ghép Banner & Đa Dạng Hóa Ảnh 53 Sản Phẩm (`050`)

**Input**: `spec.md`, `plan.md` | **Scope**: Frontend (`landingBanners.js`, `CampaignBannerSection.jsx`), Backend Flyway (`V9__distinct_product_images.sql`)

---

## Phase 1: Banner Vietnamese Compound-Word Typography (`US-01`)

- [x] [T001] [US1] Chuẩn hóa ngắt dòng có chủ đích (`\n`) và nối `\u00A0` cho toàn bộ từ ghép tiếng Việt trong `title` & `subtitle` của 4 banner chính và 2 banner phụ tại `velaro-frontend/src/constants/landingBanners.js`
- [x] [T002] [US1] Thêm `whitespace-pre-line` cho tiêu đề `<h2>`/`<h3>` và cân chỉnh độ rộng container text trong `velaro-frontend/src/components/home/CampaignBannerSection.jsx`
- [x] [T003] [US1] Tạo unit test Vitest kiểm tra không còn cụm từ ghép dễ bổ đôi dùng dấu cách thường tại `velaro-frontend/src/constants/landingBanners.test.js`

---

## Phase 2: Curate & Verify 53 Distinct Product Images (`US-02`)

- [x] [T004] [US2] Tuyển chọn 53 URL ảnh Unsplash riêng biệt khớp từng danh mục/kiểu dáng cho toàn bộ 53 sản phẩm (`7 Giày`, `7 Mắt Kính`, `6 Đồng Hồ`, `5 Cà Vạt`, `5 Nước hoa`, `5 Thắt Lưng`, `5 Ví Da`, `4 Nhẫn`, `4 Túi xách`, `3 Ba Lô`, `2 Dây Chuyền`) và chạy kiểm tra tự động xác nhận `53/53` URL duy nhất trả `HTTP 200` + `image/*`
- [x] [T005] [US2] Tạo Flyway migration `velaro-backend/velaro-backend/src/main/resources/db/migration/V9__distinct_product_images.sql` (tương thích PostgreSQL 17 & H2 `MODE=PostgreSQL`, idempotent) dọn các bản ghi placeholder trùng lặp cũ và gán 53 ảnh riêng biệt (`isThumbnail = TRUE`) cho 53 sản phẩm

---

## Phase 3: Verification (`US-01`, `US-02`)

- [x] [T006] [US1] [US2] Chạy `.\mvnw.cmd -B test` (xác nhận `FlywayMigrationTest` pass qua `V9` + toàn bộ JUnit tests) và `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`, sau đó cập nhật `[x]` vào `tasks.md`
