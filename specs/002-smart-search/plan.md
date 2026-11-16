# Plan 002 — Smart Search với Autocomplete & Lịch Sử

**Feature**: 002-smart-search  
**Updated**: 2026-11-16  
**Tech Stack**: Spring Boot 3 · React 19 · Tailwind CSS · localStorage

---

## 1. Kiến Trúc Tổng Quan

```
[User types in SearchBar]
       │ debounce 300ms
       ▼
[Frontend: useSearchDropdown hook]
       │ GET /api/products/autocomplete?q=...
       ▼
[Backend: SearchController → ProductService → ProductRepository]
       │ JPQL ILIKE query
       ▼
[Response: AutocompleteResponse { suggestions[], products[] }]
       │
       ▼
[SearchDropdown Component renders 2 sections]
```

**State Machine cho Dropdown:**
- `IDLE` → input blurred
- `EMPTY_FOCUS` → focused + query == "" → hiện history/viewed
- `LOADING` → query ≥ 1 ký tự, đang fetch
- `RESULTS` → hiển thị suggestions + featured products
- `NO_RESULTS` → fetch về rỗng

---

## 2. Backend Design

### 2.1 DTO mới

**`AutocompleteResponse.java`**
```java
public class AutocompleteResponse {
    private List<String> suggestions;    // tên sản phẩm
    private List<ProductPreviewDTO> products;
}
```

**`ProductPreviewDTO.java`**
```java
public class ProductPreviewDTO {
    private Integer id;
    private String productName;
    private BigDecimal minPrice;        // giá thấp nhất từ variants
    private String thumbnailUrl;        // ảnh đầu tiên
}
```

### 2.2 Repository Query

Thêm vào `ProductRepository.java`:
```java
@Query("""
    SELECT p FROM Product p
    WHERE LOWER(p.productName) LIKE LOWER(CONCAT('%', :keyword, '%'))
    AND p.status = 'active'
    ORDER BY p.productName ASC
""")
List<Product> findByNameContainingIgnoreCase(@Param("keyword") String keyword, Pageable pageable);
```

### 2.3 Service Method

Thêm vào `ProductService.java` interface:
```java
AutocompleteResponse autocomplete(String keyword, int productLimit);
```

Implement trong `ProductServiceImpl.java`:
1. Query `findByNameContainingIgnoreCase(keyword, PageRequest.of(0, 10))`
2. `suggestions` = lấy 5 `productName` đầu tiên
3. `products` = lấy 4 đầu tiên, map sang `ProductPreviewDTO` (lấy `minPrice` từ variants, `thumbnailUrl` từ `productImages.get(0)`)

### 2.4 Controller Endpoint mới

Thêm vào `ProductController.java`:
```java
@GetMapping("/autocomplete")
public ResponseEntity<AutocompleteResponse> autocomplete(
    @RequestParam String q,
    @RequestParam(defaultValue = "4") int limit
) {
    if (q == null || q.trim().length() < 1) {
        return ResponseEntity.ok(new AutocompleteResponse(List.of(), List.of()));
    }
    return ResponseEntity.ok(productService.autocomplete(q.trim(), limit));
}
```

**Security config**: Thêm `/api/products/autocomplete` vào public endpoints.

---

## 3. Frontend Design

### 3.1 File mới cần tạo

| File | Mục đích |
|---|---|
| `src/hooks/useSearchDropdown.js` | Custom hook: state, debounce, API call, localStorage |
| `src/components/search/SearchDropdown.jsx` | UI dropdown hiển thị kết quả |
| `src/components/search/SearchBar.jsx` | Input wrapper tích hợp hook + dropdown |
| `src/services/searchService.js` | Axios call tới autocomplete API |

### 3.2 File cần chỉnh sửa

| File | Thay đổi |
|---|---|
| `src/components/layout/Navbar.jsx` | Thay `<form>` search cũ bằng `<SearchBar />` |
| `src/constants/apiEndpoints.js` | Thêm `PRODUCT_AUTOCOMPLETE` |
| `src/pages/ProductDetail.jsx` (hoặc tương đương) | Ghi `velaro_viewed_products` vào localStorage khi load |

### 3.3 localStorage Schema

```js
// velaro_search_history: string[] (max 10, FIFO)
["từ khóa 1", "từ khóa 2", ...]

// velaro_viewed_products: object[] (max 10, FIFO)
[{ id, productName, minPrice, thumbnailUrl }, ...]
```

### 3.4 useSearchDropdown Hook

```js
const useSearchDropdown = () => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [results, setResults] = useState({ suggestions: [], products: [] });
  const [loading, setLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [viewedProducts, setViewedProducts] = useState([]);

  // debounce 300ms → gọi API autocomplete
  // đọc localStorage khi focus trống
  // lưu keyword vào history khi submit
};
```

### 3.5 SearchDropdown Component — UI Spec

```
┌─────────────────────────────────────────────┐
│  [Chế độ A: đang gõ]                        │
│  ─────────────────────                      │
│  🔍 GỢI Ý TỪ KHÓA             [text-xs]    │
│  ○ 🔍 Ví da nam cao cấp                    │
│  ○ 🔍 Ví da bò thật                        │
│  ○ 🔍 Ví da mini                           │
│  ─────────────────────                      │
│  👁 SẢN PHẨM TIÊU BIỂU                     │
│  [img] Ví Da Slim Leather     2.890.000 đ  │
│  [img] Ví Da Bifold Premium   4.500.000 đ  │
│  [img] Ví Da Nhỏ Gọn Pisa    1.950.000 đ  │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  [Chế độ B: focus trống]                    │
│  ─────────────────────                      │
│  🕐 TỪ KHÓA VỪA TÌM          [text-xs]    │
│  "Chưa có lịch sử tìm kiếm" (nếu trống)   │
│  ○ ví da                                    │
│  ○ đồng hồ dây da                          │
│  ─────────────────────                      │
│  👁 SẢN PHẨM VỪA XEM    [Xóa lịch sử]     │
│  [img] Ví Da Slim...          2.890.000 đ  │
│  [img] Đồng Hồ Tissot...     15.800.000 đ  │
└─────────────────────────────────────────────┘
```

**Styling**: 
- Rounded `2xl`, border `#ded8ce`, backdrop-blur — đồng bộ với MegaMenu hiện tại.
- Giá tiền màu `#a77d45` (accentGold).
- Section header: `text-[11px] font-bold uppercase tracking-widest text-[#a77d45]`.
- Item hover: `bg-[#efe9df]/70 dark:bg-white/5`.

---

## 4. API Contract

### `GET /api/products/autocomplete`

| Param | Type | Required | Default |
|---|---|---|---|
| `q` | string | Yes | — |
| `limit` | int | No | 4 |

**Response 200:**
```json
{
  "suggestions": ["Ví da nam", "Ví da bò", "Ví da mini"],
  "products": [
    {
      "id": 12,
      "productName": "Ví Da Slim Leather Premium",
      "minPrice": 2890000,
      "thumbnailUrl": "https://r2.velaro.vn/..."
    }
  ]
}
```

---

## 5. Data Flow Diagram

```
Focus(empty) ──────────────────────► localStorage → history + viewed
Focus + type(≥1) → debounce 300ms → GET /autocomplete → suggestions + products
Submit/Select → save to history localStorage → navigate /products?search=...
View product page → save to viewed localStorage
```

---

## 6. Security & Performance

- **SQL Injection**: Dùng JPQL với `@Param` — an toàn.
- **Index**: Khuyến nghị thêm `CREATE INDEX idx_product_name ON product(product_name)` cho tối ưu LIKE query.
- **Rate limiting**: Debounce 300ms client-side đủ cho MVP.
- **CORS**: Endpoint public, không cần JWT.
