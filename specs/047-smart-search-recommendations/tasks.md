# Tasks: 047-smart-search-recommendations

**Input**: `specs/047-smart-search-recommendations/spec.md`, `specs/047-smart-search-recommendations/plan.md`  
**Format**: `- [ ] [Txxx] [USx] Mô tả chi tiết`

---

## Phase 1: Backend Core Search & Recommendation Logic

- [x] [T001] [US1] Tạo `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/util/VietnameseSearchUtil.java` với `normalize`, `compact`, `tokenize`, `scoreProduct` và các hằng số trọng số (đồng bộ chuẩn hóa không dấu, `đ`/`Đ` → `d`, chịu lỗi khoảng trắng và ký tự đặc biệt; bỏ qua compact match khi độ dài `< 2`).
- [x] [T002] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/dto/response/ProductPreviewDTO.java` (thêm optional `categoryName`, `brandName`) và `AutocompleteResponse.java` (thêm `relatedProducts: List<ProductPreviewDTO>`).
- [x] [T003] [US1][US2][US3] Nâng cấp `ProductService.java` và `ProductServiceImpl.java`:
  - Viết lại `autocomplete(String keyword, int productLimit)` dùng `findAllActiveWithCategoryAndBrand()` + lọc chỉ `active` + `VietnameseSearchUtil.scoreProduct(...)` + trả `relatedProducts` (không trùng `products`, fallback sản phẩm `active` mới nhất khi 0 khớp) với bulk fetch images/variants 1 lần duy nhất (không N+1).
  - Thêm `getRecommendations(Integer productId, String q, List<Integer> excludeIds, int limit)` trả `List<ProductResponse>` (ưu tiên cùng danh mục `+50`, cùng thương hiệu `+25`, trùng token tên `+5` tối đa `+20`, tie-break `productId DESC`, backfill sản phẩm `active` mới nhất, tái sử dụng `fetchStockMap` và `buildProductResponse`).
  - Ghi chú comment `shortcut: in-memory filtering over active products works for <5k catalog items, move to Postgres unaccent+pg_trgm or Meilisearch when catalog exceeds 5k products`.
- [x] [T004] [US2][US3] Thêm endpoint công khai `GET /api/products/recommendations?productId=&q=&excludeIds=&limit=4` trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/controller/ProductController.java`.
- [x] [T005] [US1][US2][US3] Viết unit test `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/util/VietnameseSearchUtilTest.java` và `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/service/ProductServiceSearchRecommendationTest.java`.

---

## Phase 2: Frontend Shared Search Utility & Services

- [x] [T006] [US1][US3] Tạo `velaro-frontend/src/utils/searchMatch.js` (đồng bộ `normalizeSearchText`, `compactSearchText`, `scoreProductMatch`, và `getRelatedProducts`) cùng unit test `velaro-frontend/src/utils/searchMatch.test.js`.
- [x] [T007] [US2][US3] Cập nhật `velaro-frontend/src/constants/apiEndpoints.js` (thêm `PRODUCT_RECOMMENDATIONS: "/products/recommendations"`) và `velaro-frontend/src/services/searchService.js` (cập nhật `getAutocomplete` trả `relatedProducts`, thêm `getRecommendations`).

---

## Phase 3: Frontend Search Dropdown, Catalog & Product Detail UI

- [x] [T008] [US2] Nâng cấp `velaro-frontend/src/hooks/useSearchDropdown.js`: thêm `requestIdRef` chống race condition khi gõ nhanh, quản lý `relatedProducts` trong `results`, thêm `emptyRecommendations` khi `EMPTY_FOCUS` (dựa trên `viewedProducts[0]?.id` hoặc `searchHistory[0]`), và mở rộng metadata `saveViewedProduct` (`productId`, `categoryName`, `brandName`, `imageUrl`, `status`, `totalStock`, `averageRating`, `reviewCount`) đảm bảo tương thích ngược dữ liệu cũ.
- [x] [T009] [US2] Cập nhật `velaro-frontend/src/components/search/SearchBar.jsx` và `SearchDropdown.jsx`: truyền `clearSearchHistory` & `emptyRecommendations`, lưu lịch sử tìm kiếm khi click sản phẩm từ kết quả, giới hạn chiều cao `max-h-[75vh] overflow-y-auto`, hiển thị **Sản phẩm liên quan** ở `RESULTS`, fallback **Sản phẩm vừa xem gần đây** / **Gợi ý dành cho bạn** ở `NO_RESULTS`, thêm nút **Xóa** lịch sử từ khóa và mục **Có thể bạn quan tâm** ở `EMPTY_FOCUS`.
- [x] [T010] [US3] Tạo component tái sử dụng `velaro-frontend/src/components/product/ProductRecommendationSection.jsx` (dùng lại `ProductCard.jsx`, hỗ trợ nút tùy chọn `Xóa lịch sử`, tương thích cả `ProductResponse` lẫn object từ `localStorage`).
- [x] [T011] [US1][US3] Cập nhật `velaro-frontend/src/pages/public/ProductsPage.jsx`: thay lọc `.toLowerCase().includes()` bằng `scoreProductMatch`, xếp hạng theo độ liên quan khi có từ khóa tìm kiếm, hiển thị `ProductRecommendationSection` **Sản phẩm liên quan** khi đang tìm kiếm và **Sản phẩm vừa xem gần đây** (có nút `Xóa lịch sử`).
- [x] [T012] [US3] Cập nhật `velaro-frontend/src/pages/public/ProductDetail.jsx`: lưu đủ metadata vào `saveViewedProduct`, gọi `searchService.getRecommendations({ productId: id, limit: 4 })`, hiển thị section **Sản phẩm liên quan** và **Sản phẩm vừa xem gần đây** (loại trừ sản phẩm hiện tại, có nút `Xóa lịch sử`).

---

## Phase 4: Verification

- [x] [T013] Chạy đầy đủ cổng xác minh và đánh dấu `[x]` toàn bộ task hoàn thành:
  - Backend tests: `mvn -f "velaro-backend/velaro-backend/pom.xml" test -Dtest=VietnameseSearchUtilTest,ProductServiceSearchRecommendationTest`
  - Backend compile: `mvn -f "velaro-backend/velaro-backend/pom.xml" compile`
  - Frontend tests: `npm --prefix velaro-frontend run test -- src/utils/searchMatch.test.js`
  - Frontend build: `npm --prefix velaro-frontend run build`
