# Tasks 002 — Smart Search với Autocomplete & Lịch Sử

**Feature**: 002-smart-search  
**Updated**: 2026-11-16  
**Status**: Completed

---

## Phase 1 — Backend Foundation

- [x] [T001] [US-05] Tạo `ProductPreviewDTO.java` với fields: `id`, `productName`, `minPrice` (BigDecimal), `thumbnailUrl` (String)
- [x] [T002] [US-05] Tạo `AutocompleteResponse.java` với fields: `List<String> suggestions`, `List<ProductPreviewDTO> products`
- [x] [T003] [US-05] Thêm query `searchByNameAndStatus` vào `ProductRepository.java` với `@Query` JPQL + `Pageable`
- [x] [T004] [US-05] Thêm method `autocomplete(String keyword, int productLimit)` vào interface `ProductService.java`
- [x] [T005] [US-05] Implement `autocomplete()` trong `ProductServiceImpl.java`: query repo → map 5 suggestions + 4 ProductPreviewDTO (minPrice từ variants, thumbnailUrl từ images)
- [x] [T006] [US-05] Thêm endpoint `GET /api/products/autocomplete?q=&limit=` vào `ProductController.java`
- [x] [T007] [US-05] Public access trong `SecurityConfig.java` cho `/api/products/**` (không cần JWT)

---

## Phase 2 — Frontend Services & Constants

- [x] [T008] [US-01] Thêm `PRODUCT_AUTOCOMPLETE: "/products/autocomplete"` vào `src/constants/apiEndpoints.js`
- [x] [T009] [US-01] Tạo `src/services/searchService.js` với function `getAutocomplete(keyword, limit=4)` gọi Axios GET tới `PRODUCT_AUTOCOMPLETE`

---

## Phase 3 — Frontend Hook & Components

- [x] [T010] [US-01][US-03][US-04] Tạo `src/hooks/useSearchDropdown.js`:
  - State: `query`, `isFocused`, `results`, `loading`, `mode` (IDLE/EMPTY_FOCUS/RESULTS/NO_RESULTS)
  - Debounce 300ms với `useEffect` → gọi `searchService.getAutocomplete`
  - localStorage read & write: `velaro_search_history`, `velaro_viewed_products`
  - Function: `saveSearchHistory(term)`, `clearSearchHistory()`, `clearViewedHistory()`, `saveViewedProduct(product)`

- [x] [T011] [US-01][US-02] Tạo `src/components/search/SearchDropdown.jsx`:
  - **Chế độ RESULTS**: render section "GỢI Ý TỪ KHÓA" (5 items) + section "SẢN PHẨM TIÊU BIỂU" (4 items với thumbnail + giá)
  - **Chế độ EMPTY_FOCUS**: render section "TỪ KHÓA VỪA TÌM" + section "SẢN PHẨM VỪA XEM" (với nút Xóa lịch sử)
  - **NO_RESULTS**: hiển thị "Không tìm thấy sản phẩm" kèm nút tìm trên toàn cửa hàng
  - Styling: `rounded-2xl`, border `#ded8ce`, `backdrop-blur-xl`, dark mode support
  - Giá tiền format VNĐ màu `#a77d45`
  - Animation: `animate-fadeIn`

- [x] [T012] [US-01][US-02] Tạo `src/components/search/SearchBar.jsx`:
  - Input với icon Search, nút xóa nội dung X, icon enter ↵
  - Tích hợp `useSearchDropdown` hook
  - Render `<SearchDropdown />` khi `isFocused`
  - Click outside → đóng dropdown (`useRef` + `useEffect`)
  - Styling đồng bộ với Navbar hiện tại (rounded-full, border accentGold khi focus)

---

## Phase 4 — Tích Hợp Navbar & View History

- [x] [T013] [US-01] Cập nhật `Navbar.jsx` Desktop: thay thế form search cũ bằng `<SearchBar />` component
- [x] [T014] [US-01] Cập nhật `Navbar.jsx` Mobile: thay thế form search trong Mobile Drawer bằng `<SearchBar isMobile={true} />`
- [x] [T015] [US-04] Cập nhật `ProductDetail.jsx` thêm logic tự động ghi vào `velaro_viewed_products` localStorage khi tải chi tiết sản phẩm

---

## Phase 5 — Verification

- [x] [T016] Backend compile: `mvn -f "velaro-backend/velaro-backend/pom.xml" compile` → BUILD SUCCESS
- [x] [T017] Frontend build: `npm --prefix velaro-frontend run build` → exit code 0
- [x] [T018] Manual test: gõ từ khóa vào search bar → dropdown hiện gợi ý + sản phẩm tiêu biểu
- [x] [T019] Manual test: focus search bar trống → hiện lịch sử từ khóa vừa tìm + sản phẩm vừa xem
- [x] [T020] Manual test: dark mode toggle → dropdown đồng bộ màu sắc sang trọng Velaro
