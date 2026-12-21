# Spec 047 — Nâng Cấp Tìm Kiếm Thông Minh & Đề Xuất Sản Phẩm Liên Quan / Gần Đây

**Feature ID**: `047-smart-search-recommendations`  
**Created**: 2026-12-20  
**Status**: Draft (Chờ duyệt Review Gate)  
**Actors**: `CUSTOMER` (khách vãng lai & khách hàng đã đăng nhập)

---

## 1. Bối Cảnh & Mục Tiêu Nghiệp Vụ (Auto-Paraphrase)

Hiện tại, chức năng tìm kiếm sản phẩm của Velaro (`ProductRepository.searchByNameAndStatus` dùng `LOWER(p.productName) LIKE '%keyword%'` ở Backend và `ProductsPage.jsx` dùng `.toLowerCase().includes()` ở Frontend) chỉ khớp chuỗi con chính tả có dấu trong tên sản phẩm (và brand/category ở `ProductsPage`). Điều này gây bỏ sót kết quả khi người mua:
- Gõ tiếng Việt **không dấu** (`"ao"`, `"vi da"`, `"dong ho"`, `"that lung"`, có chứa `đ`/`Đ`).
- Gõ **thừa khoảng trắng** (`"vi   da"`), **có space giữa từ** (`"d ong ho"`, `"v i d a"`, `"vel aro"`), **dính liền không dấu cách** (`"dongho"`, `"thatlung"`), hoặc dùng **dấu gạch ngang / ký tự đặc biệt** (`"that-lung"`).
- Gõ **nhiều từ không liền nhau hoặc đảo thứ tự** (`"vi velaro"`, `"velaro dong ho"`).

Đồng thời, sau khi người mua tìm kiếm xong hoặc xem sản phẩm (trên **Search Dropdown**, trang kết quả **`/products?search=...`**, và trang chi tiết **`/products/:slug`**), hệ thống chưa đề xuất sản phẩm liên quan (cùng danh mục/thương hiệu) và chưa hiển thị gợi ý dựa trên lịch sử vừa tìm / sản phẩm vừa xem gần đây (ví dụ như khi người dùng vừa tìm `"ao"` nhưng chưa click xem sản phẩm nào).

**Mục tiêu**:
1. Chuẩn hóa & xếp hạng tìm kiếm tiếng Việt không dấu, chịu lỗi khoảng trắng/ký tự đặc biệt, tìm đa trường (tên, thương hiệu, danh mục, mô tả) đồng bộ trên cả Backend Autocomplete và Frontend `ProductsPage`.
2. Đề xuất sản phẩm liên quan & sản phẩm vừa xem gần đây / gợi ý theo lịch sử tìm kiếm ngay trong **Search Dropdown**, trên **`ProductsPage`** khi đang tìm kiếm, và trên **`ProductDetail`**.

---

## 2. User Stories & Acceptance Criteria

### US-01 — Tìm kiếm tiếng Việt không dấu & chịu lỗi khoảng trắng / ký tự đặc biệt
> **As a** Customer, **I want to** tìm thấy sản phẩm ngay cả khi gõ không dấu, gõ thừa/thiếu/lệch khoảng trắng, ký tự đặc biệt hoặc đảo thứ tự từ, **so that** tôi không bị trả về kết quả rỗng chỉ vì cách gõ.

**Acceptance Criteria:**
- [ ] Gõ không dấu khớp được tên/thương hiệu/danh mục/mô tả có dấu (VD: `"ao"` khớp `"Áo..."`, `"vi da"` khớp `"Ví da..."`, `"dong ho"` khớp `"Đồng hồ..."`, `"that lung"` khớp `"Thắt lưng..."`; xử lý chính xác `đ`/`Đ` → `d`).
- [ ] Gõ thừa khoảng trắng (`"vi   da"`), chèn khoảng trắng giữa từ (`"d ong ho"`, `"v i d a"`, `"vel aro"`), gõ dính liền (`"dongho"`, `"thatlung"`), hoặc chứa dấu gạch ngang / ký tự đặc biệt (`"that-lung"`) đều khớp được sản phẩm phù hợp (với độ dài chuỗi rút gọn `>= 2` ký tự để tránh false positive).
- [ ] Gõ nhiều từ không liền nhau hoặc đảo thứ tự (`"vi velaro"`, `"velaro dong ho"`) đều khớp nếu mọi token đều xuất hiện trong các trường được tìm kiếm.
- [ ] Tìm kiếm bao phủ đa trường: `productName`, `brandName`, `categoryName`, và `description`; kết quả được **xếp hạng theo độ liên quan** (exact > prefix > substring tên > đủ token tên > compact tên > brand/category > đa trường > description).
- [ ] Hành vi tìm kiếm và xếp hạng hoạt động đồng bộ trên cả **Autocomplete Dropdown** và trang danh mục **`/products?search=...`**.

### US-02 — Đề xuất sản phẩm liên quan & gần đây trong Search Dropdown
> **As a** Customer, **I want to** thấy sản phẩm liên quan, sản phẩm vừa xem hoặc gợi ý dành cho tôi ngay trong dropdown tìm kiếm, **so that** tôi nhanh chóng khám phá thêm lựa chọn phù hợp mà không cần gõ lại.

**Acceptance Criteria:**
- [ ] Chế độ `RESULTS` (đang gõ và có kết quả): hiển thị **Gợi ý từ khóa**, **Sản phẩm phù hợp**, và bổ sung mục **Sản phẩm liên quan** (không trùng với các sản phẩm đã hiển thị ở mục phù hợp).
- [ ] Chế độ `NO_RESULTS` (không khớp trực tiếp): ngoài thông báo không tìm thấy và nút tìm trên toàn cửa hàng, hiển thị fallback **Sản phẩm vừa xem gần đây** (nếu có) hoặc **Gợi ý dành cho bạn**.
- [ ] Chế độ `EMPTY_FOCUS` (click vào ô tìm kiếm trống): giữ mục **Từ khóa vừa tìm** (thêm nút **Xóa**), **Sản phẩm vừa xem** (giữ nút **Xóa lịch sử**), và bổ sung mục **Có thể bạn quan tâm** gợi ý dựa trên sản phẩm vừa xem gần nhất (`viewedProducts[0]`) hoặc từ khóa vừa tìm gần nhất (`searchHistory[0]`, nếu chưa xem sản phẩm nào).
- [ ] Khi click vào một sản phẩm từ kết quả tìm kiếm trong dropdown, từ khóa đang gõ cũng được lưu vào lịch sử tìm kiếm.
- [ ] Dropdown có giới hạn chiều cao cuộn gọn (`max-h-[75vh] overflow-y-auto`) và chống hiển thị kết quả cũ (race condition) khi gõ nhanh.

### US-03 — Đề xuất sản phẩm liên quan & vừa xem trên trang `/products` và `/products/:slug`
> **As a** Customer, **I want to** thấy các sản phẩm liên quan và sản phẩm tôi vừa xem gần đây sau khi tìm kiếm hoặc khi xem chi tiết một sản phẩm, **so that** tôi dễ so sánh và quay lại sản phẩm đang quan tâm.

**Acceptance Criteria:**
- [ ] Trên `ProductsPage` khi đang có từ khóa tìm kiếm (`search` khác rỗng): hiển thị section **"Sản phẩm liên quan"** bên dưới lưới kết quả (ưu tiên sản phẩm cùng danh mục/thương hiệu với các kết quả tìm thấy, loại trừ sản phẩm đã hiển thị ở lưới trên; nếu tìm ra 0 kết quả thì fallback sang sản phẩm `active` mới nhất).
- [ ] Trên cả `ProductsPage` và `ProductDetail`: hiển thị section **"Sản phẩm vừa xem gần đây"** lấy từ `localStorage['velaro_viewed_products']` (trên `ProductDetail` tự động loại trừ sản phẩm đang xem; có nút **Xóa lịch sử**).
- [ ] Trên `ProductDetail`: hiển thị section **"Sản phẩm liên quan"** (tối đa 4 sản phẩm cùng danh mục/thương hiệu, loại trừ sản phẩm hiện tại, backfill sản phẩm `active` mới nhất nếu danh mục ít sản phẩm).
- [ ] Tái sử dụng `ProductCard` hiện có qua component chung `ProductRecommendationSection` để đồng bộ giao diện sáng/tối và responsive.

---

## 3. Functional Requirements (FR)

- **FR-01**: Cung cấp hàm chuẩn hóa tiếng Việt (`normalize`, `compact`) xử lý lowercase, `đ`/`Đ` → `d`, NFD bỏ dấu kết hợp, thay ký tự không phải chữ/số bằng khoảng trắng, trim.
- **FR-02**: Chấm điểm độ liên quan sản phẩm (`scoreProduct`) trên Backend và Frontend theo cùng một bảng trọng số để kết quả autocomplete và trang kết quả `/products` nhất quán.
- **FR-03**: API `GET /api/products/autocomplete?q={keyword}&limit={n}` giữ nguyên các field cũ (`suggestions`, `products`) và bổ sung `relatedProducts` (loại trừ ID đã có trong `products`).
- **FR-04**: Cung cấp API công khai `GET /api/products/recommendations?productId=&q=&excludeIds=&limit=4` trả về `List<ProductResponse>` (chỉ sản phẩm `active`, đủ field để render `ProductCard` và có `categoryName`/`brandName`/`minPrice`/`totalStock`/đánh giá).
- **FR-05**: Thuật toán đề xuất ưu tiên: cùng danh mục (`+50`), cùng thương hiệu (`+25`), trùng token tên sản phẩm độ dài `>= 2` (`+5`/token, tối đa `+20`), tie-break theo `productId DESC`; backfill bằng sản phẩm `active` mới nhất nếu chưa đủ `limit`.
- **FR-06**: Mở rộng metadata lưu trong `localStorage['velaro_viewed_products']` (`categoryName`, `brandName`, `status`, `totalStock`, `averageRating`, `reviewCount`) đảm bảo tương thích ngược với các bản ghi cũ đã lưu.
- **FR-07**: Hỗ trợ xóa lịch sử từ khóa tìm kiếm trong `SearchDropdown` (`clearSearchHistory`) và xóa lịch sử sản phẩm vừa xem (`clearViewedHistory`).
- **FR-08**: Tuyệt đối chỉ trả về và đề xuất sản phẩm đang hoạt động (`status = 'active'`, loại bỏ `inactive`).

---

## 4. Edge Cases

- **Query rỗng hoặc chỉ toàn khoảng trắng / ký tự đặc biệt**: trả về danh sách rỗng cho autocomplete, không gọi API thừa; `ProductsPage` hiển thị toàn bộ danh mục như cũ.
- **Query 1 ký tự (VD: `"a"`)**: không bật so khớp `compactName.contains(compactQuery)` khi `compactQuery.length() < 2` để tránh khớp tràn lan sai ngữ cảnh.
- **Gõ nhanh liên tiếp (race condition)**: dùng `requestIdRef` ở `useSearchDropdown` để bỏ qua response cũ đến sau.
- **Danh mục chỉ có 1 sản phẩm**: `ProductDetail` và `recommendations` tự động backfill bằng các sản phẩm `active` mới nhất khác (không trùng `productId`).
- **Sản phẩm `inactive` / bị ẩn**: không xuất hiện trong kết quả tìm kiếm, autocomplete, hoặc danh sách đề xuất.
- **Dữ liệu `localStorage` cũ**: vẫn hiển thị đúng trong `SearchDropdown` và `ProductRecommendationSection` mà không bị lỗi khi thiếu `categoryName`, `brandName`, `totalStock`, `averageRating`.
- **Xóa lịch sử trên `ProductDetail` hoặc `ProductsPage`**: đồng bộ cập nhật UI ngay lập tức.

---

## 5. Success Criteria (Measurable & Technology-Agnostic)

- **SC-01**: 100% các mẫu test tìm kiếm đặc biệt (không dấu, `đ`/`Đ`, khoảng trắng thừa, space giữa từ, dính liền, dấu `-`, đảo thứ tự từ, tìm theo brand/category/description) đều trả về đúng sản phẩm kỳ vọng với điểm xếp hạng chính xác trong unit test Backend và Frontend.
- **SC-02**: Khi người mua tìm kiếm trong Dropdown và nhận được kết quả, không có sản phẩm nào xuất hiện trùng lặp giữa mục `Sản phẩm phù hợp` và `Sản phẩm liên quan`.
- **SC-03**: Khi người mua chỉ mới tìm kiếm từ khóa (chưa xem sản phẩm nào) và focus lại vào ô tìm kiếm trống, mục `Có thể bạn quan tâm` hiển thị gợi ý liên quan đến từ khóa gần nhất.
- **SC-04**: Không phát sinh N+1 query khi fetch ảnh, biến thể và tồn kho cho autocomplete/recommendations; build và unit test Backend + Frontend đều pass hoàn toàn.

---

## 6. Out of Scope

- Không triển khai Elasticsearch / Meilisearch / OpenSearch.
- Không tạo DB migration Flyway mới hay bảng lưu lịch sử tìm kiếm/xem phía server (tiếp tục dùng `localStorage`).
- Không bổ sung dependency mới vào `pom.xml` hoặc `package.json`.
- Không thay đổi cấu hình bảo mật `SecurityConfig` (`GET /api/products/**` đã `permitAll()`).
