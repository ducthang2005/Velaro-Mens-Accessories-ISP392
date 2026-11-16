# Spec 002 — Smart Search với Autocomplete & Lịch Sử Tìm Kiếm

**Feature ID**: 002-smart-search  
**Created**: 2026-11-16  
**Status**: Draft  
**Actors**: CUSTOMER (khách vãng lai & đã đăng nhập)

---

## 1. Bối Cảnh & Mục Tiêu Nghiệp Vụ

Hiện tại thanh tìm kiếm của Velaro chỉ hỗ trợ tìm kiếm đơn giản bằng cách navigate sang `/products?search=...`. Người dùng không có phản hồi trực quan khi gõ, không thấy gợi ý từ khóa, không thấy sản phẩm preview ngay trong dropdown — dẫn đến trải nghiệm kém so với các sàn thương mại điện tử hiện đại.

**Mục tiêu**: Nâng cấp Navbar search bar thành một **Smart Search Dropdown** hai chế độ:
- **Chế độ A (đang gõ)**: Hiển thị gợi ý từ khóa + sản phẩm tiêu biểu match với query.
- **Chế độ B (focus trống)**: Hiển thị từ khóa vừa tìm (search history) + sản phẩm vừa xem (view history).

---

## 2. User Stories

### US-01 — Autocomplete Gợi Ý Từ Khóa
> **As a** Customer, **I want to** thấy danh sách gợi ý từ khóa khi tôi bắt đầu gõ vào thanh tìm kiếm, **so that** tôi có thể chọn nhanh thay vì gõ toàn bộ.

**Acceptance Criteria:**
- [ ] Khi người dùng gõ ≥ 1 ký tự, sau debounce 300ms, dropdown hiện ra.
- [ ] Section **"GỢI Ý TỪ KHÓA"** hiển thị tối đa 5 tên sản phẩm/từ khóa match với query (tìm kiếm `ILIKE %keyword%` trên `product_name`).
- [ ] Mỗi dòng gợi ý có icon 🔍 và text được highlight phần match.
- [ ] Click vào gợi ý → navigate `/products?search=<keyword>` và lưu keyword vào search history.

### US-02 — Sản Phẩm Tiêu Biểu Trong Dropdown
> **As a** Customer, **I want to** thấy ngay preview ảnh + tên + giá của sản phẩm khớp với từ tôi gõ, **so that** tôi biết có sản phẩm phù hợp và click thẳng vào.

**Acceptance Criteria:**
- [ ] Section **"SẢN PHẨM TIÊU BIỂU"** hiển thị tối đa 4 sản phẩm match với query.
- [ ] Mỗi sản phẩm preview gồm: thumbnail ảnh, tên (truncate), giá (định dạng VNĐ màu vàng vàng #a77d45).
- [ ] Click vào sản phẩm → navigate `/products/<id>` hoặc `/products/<slug>`.
- [ ] Nếu không có kết quả, hiển thị message "Không tìm thấy sản phẩm".

### US-03 — Lịch Sử Từ Khóa Vừa Tìm
> **As a** Customer, **I want to** thấy danh sách các từ khóa tôi đã tìm gần đây khi tôi click vào thanh tìm kiếm mà chưa gõ gì, **so that** tôi có thể tìm lại nhanh.

**Acceptance Criteria:**
- [ ] Khi focus vào input (query rỗng), dropdown hiện section **"TỪ KHÓA VỪA TÌM"**.
- [ ] Hiển thị tối đa 5 từ khóa gần đây, lưu tại `localStorage['velaro_search_history']`.
- [ ] Nếu chưa có history, hiển thị text "Chưa có lịch sử tìm kiếm".
- [ ] Có thể click vào từ khóa cũ để search lại.

### US-04 — Sản Phẩm Vừa Xem
> **As a** Customer, **I want to** thấy sản phẩm tôi vừa xem khi focus vào ô tìm kiếm, **so that** tôi có thể quay lại sản phẩm đang quan tâm.

**Acceptance Criteria:**
- [ ] Section **"SẢN PHẨM VỪA XEM"** hiển thị tối đa 4 sản phẩm (lưu tại `localStorage['velaro_viewed_products']`).
- [ ] Có nút "Xóa lịch sử" ở tiêu đề section — click xóa toàn bộ viewed history.
- [ ] Dữ liệu viewed products được ghi vào localStorage mỗi khi user mở trang chi tiết sản phẩm.

### US-05 — Backend Autocomplete API
> **As a** System, **I want** một API endpoint `/api/products/autocomplete?q=...` trả về gợi ý từ khóa + sản phẩm preview, **so that** Frontend có thể gọi debounce mà không phải load toàn bộ sản phẩm.

**Acceptance Criteria:**
- [ ] Endpoint: `GET /api/products/autocomplete?q={keyword}&limit={n}` — public, không cần auth.
- [ ] Response trả về: `{ suggestions: string[], products: ProductPreviewDTO[] }`.
- [ ] `suggestions`: tối đa 5 tên sản phẩm match `ILIKE`.
- [ ] `products`: tối đa 4 sản phẩm với `id, productName, price (giá thấp nhất), thumbnailUrl`.
- [ ] Chỉ trả về sản phẩm có `status = 'active'`.

---

## 3. Non-Functional Requirements

| Yêu cầu | Giá trị |
|---|---|
| Debounce client | 300ms |
| Timeout API | < 500ms (index on `product_name`) |
| Lịch sử lưu trữ | localStorage (không cần server-side) |
| Mobile support | Áp dụng cho cả Mobile Drawer search input |
| Security | Endpoint public, sanitize SQL input qua JPA |

---

## 4. Out of Scope

- Server-side lưu search history (localStorage only cho MVP).
- Elasticsearch / Full-text search engine.
- Autocomplete cho Staff/Manager/Admin dashboards.
