# Plan 047 — Nâng Cấp Tìm Kiếm Thông Minh & Đề Xuất Sản Phẩm Liên Quan / Gần Đây

**Feature ID**: `047-smart-search-recommendations`  
**Created**: 2026-12-20  
**Tech Stack**: Spring Boot 3 (Java 17) · React 19 · Tailwind CSS · Axios · localStorage · JUnit 5 / Vitest

---

## 1. Tuân Thủ Hiến Pháp & Nguyên Tắc Ponytail

- **Kiến trúc 3 lớp Backend**: `ProductController` → `ProductService` (Interface) → `ProductServiceImpl` → `ProductRepository`. Tuyệt đối không expose JPA Entity ra API response; dùng `AutocompleteResponse`, `ProductPreviewDTO`, và `ProductResponse`.
- **Chuẩn Frontend Velaro**: Gọi API tập trung qua `src/services/api.js` và khai báo URI trong `src/constants/apiEndpoints.js`. Tái sử dụng `ProductCard.jsx`, `useSearchDropdown.js`, `SearchDropdown.jsx`.
- **Zero migration, zero dependency mới, zero thay đổi `SecurityConfig`** (`GET /api/products/**` đã `permitAll()`).
- **Shortcut có chủ đích**:
  `shortcut: in-memory filtering over active products works for <5k catalog items, move to Postgres unaccent+pg_trgm or Meilisearch when catalog exceeds 5k products`.

---

## 2. Thuật Toán Chuẩn Hóa & Chấm Điểm Tìm Kiếm (Đồng Bộ BE & FE)

Áp dụng giống nhau ở Backend (`VietnameseSearchUtil.java`) và Frontend (`searchMatch.js`):

### 2.1 Chuẩn hóa chuỗi
1. `normalize(input)`:
   - Nếu `null` hoặc rỗng → trả `""`.
   - `toLowerCase(Locale.ROOT)`.
   - Thay `đ` / `Đ` → `d`.
   - Chuẩn hóa NFD và xóa dấu kết hợp (`\p{InCombiningDiacriticalMarks}+` ở Java / `[\u0300-\u036f]` ở JS).
   - Thay `[^a-z0-9]+` bằng `" "`, gộp khoảng trắng thừa và `trim()`.
2. `compact(normalized)`: xóa toàn bộ khoảng trắng (`normalized.replace(" ", "")`).

### 2.2 Bảng điểm `scoreProduct(query, name, brand, category, description)`
- Nếu `normQuery` rỗng → trả `0`.
- `tokens` = tách `normQuery` theo khoảng trắng.
- Kiểm tra theo thứ tự ưu tiên giảm dần:
  - `100`: `normName.equals(normQuery)`
  - `90`: `normName.startsWith(normQuery)`
  - `80`: `normName.contains(normQuery)`
  - `70`: mọi token trong `tokens` đều nằm trong `normName`
  - `65`: `compactQuery.length() >= 2 && compactName.contains(compactQuery)` (xử lý `"d ong ho"`, `"v i d a"`, `"dongho"`)
  - `55`: `normBrand` hoặc `normCat` chứa `normQuery`, HOẶC `compactQuery.length() >= 2` nằm trong `compactBrand` hoặc `compactCat`
  - `45`: mọi token nằm trong `normName + " " + normBrand + " " + normCat`
  - `30`: `normDesc.contains(normQuery)` HOẶC mọi token nằm trong `normName + " " + normBrand + " " + normCat + " " + normDesc`
  - `0`: không khớp.

Tie-break: `score DESC`, sau đó `productId DESC` (sản phẩm mới nhất trước).

---

## 3. Thuật Toán Đề Xuất Sản Phẩm Liên Quan

Từ danh sách sản phẩm `active` (loại trừ `excludeIds` và sản phẩm gốc):
- Xác định sản phẩm neo (anchor): từ `productId` truyền vào, hoặc top kết quả khớp với `q`.
- Chấm điểm độ liên quan cho từng ứng viên:
  - Cùng danh mục (`categoryId` hoặc `categoryName` chuẩn hóa): `+50`
  - Cùng thương hiệu (`brandId` hoặc `brandName` chuẩn hóa): `+25`
  - Mỗi token trong tên sản phẩm neo (độ dài `>= 2`) trùng với tên ứng viên: `+5` (tối đa `+20`)
- Sắp xếp theo `relatedScore DESC`, tie-break `productId DESC`.
- Nếu số kết quả liên quan `< limit`, backfill bằng các sản phẩm `active` mới nhất (`productId DESC`) chưa bị loại trừ.

---

## 4. Thiết Kế Backend

### 4.1 File mới
- `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/util/VietnameseSearchUtil.java`
  - Chứa `normalize(String)`, `compact(String)`, `scoreProduct(...)`, `tokenize(String)` và các hằng số trọng số.

### 4.2 File cập nhật
- `dto/response/AutocompleteResponse.java`:
  - Thêm `private List<ProductPreviewDTO> relatedProducts;` (giữ nguyên `suggestions`, `products`).
- `dto/response/ProductPreviewDTO.java`:
  - Thêm optional fields `categoryName`, `brandName`.
- `service/ProductService.java` & `service/impl/ProductServiceImpl.java`:
  - `autocomplete(String keyword, int productLimit)`:
    - Dùng `productRepository.findAllActiveWithCategoryAndBrand()` + lọc chỉ giữ sản phẩm `active` (loại bỏ `inactive` / khác `active`).
    - Dùng `VietnameseSearchUtil.scoreProduct(...)` để lọc & xếp hạng.
    - Trích tối đa 5 `suggestions` (tên sản phẩm duy nhất theo thứ tự điểm cao).
    - Lấy `maxProducts` (mặc định 4) sản phẩm phù hợp nhất.
    - Tính `relatedProducts` (tối đa 4, loại trừ ID trong `products`, ưu tiên cùng category/brand/token tên với top kết quả; nếu 0 kết quả khớp thì trả fallback sản phẩm `active` mới nhất).
    - Bulk fetch `productImages` và `variants` **1 lần duy nhất** cho hợp của ID `products` và `relatedProducts` (không N+1).
  - `getRecommendations(Integer productId, String q, List<Integer> excludeIds, int limit)`:
    - Giới hạn `limit` an toàn (mặc định 4, tối đa 12).
    - Tái sử dụng logic chấm điểm liên quan, sau đó bulk fetch images, variants, `fetchStockMap`, review stats và chuyển đổi bằng `buildProductResponse(...)` cho đúng danh sách `limit` sản phẩm được chọn.
- `controller/ProductController.java`:
  - Thêm endpoint:
    `GET /api/products/recommendations?productId=&q=&excludeIds=&limit=4` → `ResponseEntity<List<ProductResponse>>`.

### 4.3 API Contracts

1. `GET /api/products/autocomplete?q={keyword}&limit={n}` (Public)
   ```json
   {
     "suggestions": ["Ví da nam Velaro"],
     "products": [
       {
         "id": 12,
         "productName": "Ví da nam Velaro",
         "minPrice": 890000,
         "thumbnailUrl": "https://...",
         "categoryName": "Ví da",
         "brandName": "Velaro"
       }
     ],
     "relatedProducts": [
       {
         "id": 15,
         "productName": "Thắt lưng da nam Velaro",
         "minPrice": 990000,
         "thumbnailUrl": "https://...",
         "categoryName": "Thắt lưng",
         "brandName": "Velaro"
       }
     ]
   }
   ```
2. `GET /api/products/recommendations?productId=12&q=&excludeIds=12,15&limit=4` (Public)
   - Trả về `List<ProductResponse>` (đầy đủ `productId`, `categoryName`, `brandName`, `productName`, `imageUrl`, `minPrice`, `averageRating`, `reviewCount`, `totalStock`, `status`).

### 4.4 Backend Unit Tests
- `src/test/java/com/velaro/velaro_backend/util/VietnameseSearchUtilTest.java`: kiểm thử không dấu, `đ`/`Đ`, khoảng trắng thừa, space giữa từ (`"d ong ho"`, `"v i d a"`, `"vel aro"`), dính liền (`"dongho"`), gạch ngang (`"that-lung"`), đảo thứ tự từ, query 1 ký tự, tìm đa trường và thứ tự điểm.
- `src/test/java/com/velaro/velaro_backend/service/ProductServiceSearchRecommendationTest.java`: kiểm thử `autocomplete` (không trùng giữa `products` & `relatedProducts`, lọc `inactive`, bulk fetch), `getRecommendations` (ưu tiên cùng category/brand, backfill khi thiếu, tôn trọng `excludeIds`).

---

## 5. Thiết Kế Frontend

### 5.1 File mới
- `velaro-frontend/src/utils/searchMatch.js`:
  - `normalizeSearchText(str)`, `compactSearchText(str)`, `scoreProductMatch(product, query)`, `getRelatedProducts(allProducts, anchorProducts, excludeIds, limit)`.
- `velaro-frontend/src/utils/searchMatch.test.js`:
  - Unit test Vitest đối chiếu đồng bộ với `VietnameseSearchUtilTest`.
- `velaro-frontend/src/components/product/ProductRecommendationSection.jsx`:
  - Component dùng chung hiển thị tiêu đề, tùy chọn nút `Xóa lịch sử`, grid sản phẩm tái sử dụng `ProductCard.jsx`. Tương thích cả object `ProductResponse` lẫn object rút gọn từ `localStorage`.

### 5.2 File cập nhật
- `velaro-frontend/src/constants/apiEndpoints.js`: thêm `PRODUCT_RECOMMENDATIONS: "/products/recommendations"`.
- `velaro-frontend/src/services/searchService.js`:
  - Cập nhật `getAutocomplete` trả thêm `relatedProducts: data.relatedProducts || []`.
  - Thêm `getRecommendations({ productId, q, excludeIds, limit = 4 })`.
- `velaro-frontend/src/hooks/useSearchDropdown.js`:
  - Thêm `requestIdRef` bỏ qua response cũ khi gõ nhanh (chống race condition).
  - Quản lý `results = { suggestions: [], products: [], relatedProducts: [] }`.
  - Thêm `emptyRecommendations`: khi `EMPTY_FOCUS`, gọi `searchService.getRecommendations` theo `viewedProducts[0]?.id` (nếu có) hoặc `searchHistory[0]` (nếu chưa xem sản phẩm nào); fallback rỗng êm ái khi lỗi mạng.
  - Mở rộng `saveViewedProduct(product)` lưu thêm `productId`, `categoryName`, `brandName`, `imageUrl`, `status`, `totalStock`, `averageRating`, `reviewCount` (giữ `id`, `productName`, `minPrice`, `thumbnailUrl` để tương thích ngược dữ liệu cũ).
- `velaro-frontend/src/components/search/SearchBar.jsx` & `SearchDropdown.jsx`:
  - Truyền `clearSearchHistory` và `emptyRecommendations` xuống `SearchDropdown`.
  - Lưu từ khóa tìm kiếm vào lịch sử khi click chọn sản phẩm từ kết quả tìm kiếm.
  - Giới hạn chiều cao `max-h-[75vh] overflow-y-auto` để không tràn màn hình laptop.
  - Chế độ `RESULTS`: hiển thị **Gợi ý từ khóa**, **Sản phẩm phù hợp**, và **Sản phẩm liên quan**.
  - Chế độ `NO_RESULTS`: bổ sung fallback **Sản phẩm vừa xem gần đây** (nếu có) hoặc **Gợi ý dành cho bạn**.
  - Chế độ `EMPTY_FOCUS`: thêm nút **Xóa** ở **Từ khóa vừa tìm**, giữ nút **Xóa lịch sử** ở **Sản phẩm vừa xem**, bổ sung mục **Có thể bạn quan tâm**.
- `velaro-frontend/src/pages/public/ProductsPage.jsx`:
  - Thay filter `.toLowerCase().includes()` bằng `scoreProductMatch(p, search)`.
  - Khi đang tìm kiếm (`search.trim()`), mặc định sắp xếp ưu tiên theo độ liên quan (`score DESC`), vẫn giữ các lựa chọn sort giá/mới nhất khi người dùng chọn tường minh.
  - Bên dưới `ProductGrid`: khi đang tìm kiếm, hiển thị `ProductRecommendationSection` tiêu đề **"Sản phẩm liên quan"** (cùng danh mục/thương hiệu với kết quả tìm thấy; fallback sản phẩm `active` mới nhất nếu 0 kết quả).
  - Hiển thị section **"Sản phẩm vừa xem gần đây"** (có nút **Xóa lịch sử**) khi `viewedProducts.length > 0`.
- `velaro-frontend/src/pages/public/ProductDetail.jsx`:
  - Cập nhật lời gọi `saveViewedProduct(...)` lưu đủ metadata.
  - Gọi `searchService.getRecommendations({ productId: id, limit: 4 })`.
  - Hiển thị 2 section dưới vùng chi tiết: **"Sản phẩm liên quan"** và **"Sản phẩm vừa xem gần đây"** (loại trừ sản phẩm hiện tại, có nút **Xóa lịch sử**).

---

## 6. Verification Gates (Cho Giai Đoạn Implement)

- Backend unit tests: `mvn -f "velaro-backend/velaro-backend/pom.xml" test -Dtest=VietnameseSearchUtilTest,ProductServiceSearchRecommendationTest`
- Backend compile: `mvn -f "velaro-backend/velaro-backend/pom.xml" compile`
- Frontend unit test: `npm --prefix velaro-frontend run test -- src/utils/searchMatch.test.js`
- Frontend build: `npm --prefix velaro-frontend run build`
