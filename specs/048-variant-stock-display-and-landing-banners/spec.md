# Spec 048 — Hiển Thị Số Lượng Tồn Kho Chính Xác & Multi-Banner Sự Kiện Landing Page

**Feature ID**: `048-variant-stock-display-and-landing-banners`  
**Created**: 2026-12-20  
**Status**: Draft (Chờ duyệt Review Gate)  
**Actors**: `CUSTOMER` (khách vãng lai & khách hàng đã đăng nhập)

---

## 1. Bối Cảnh & Mục Tiêu Nghiệp Vụ (Auto-Paraphrase)

Hiện tại giao diện mua sắm Velaro có hai điểm hạn chế trải nghiệm rõ rệt:
1. **Thiếu số lượng tồn kho cụ thể của sản phẩm và biến thể**: Trên `ProductDetail.jsx`, hệ thống chỉ báo chung chung `• Còn hàng` hoặc `• Hết hàng`, khiến người mua khó phán đoán số lượng còn lại khi chọn màu sắc/kích thước hoặc đặt nhiều món — dù Backend API (`GET /api/products/{id}` và `GET /api/products/{id}/variants`) đã trả sẵn `totalStock` và `stockQuantity`. Tương tự, `ProductCard.jsx` và `ComboDetail.jsx` cũng chưa hiển thị số lượng tồn cụ thể.
2. **Landing Page còn ít banner sự kiện/khuyến mãi**: Ngoài trang chủ (`HomePage.jsx`), hiện mới chỉ có 1 `HeroSection` tĩnh — chưa có cụm banner sự kiện đa slide (mũi tên trái/phải, chấm điều hướng, tự chạy và tạm dừng khi hover) kèm 2 banner phụ xếp chồng bên phải như bố cục thương mại điện tử hiện đại, đồng bộ bảng màu sang trọng của Velaro.

**Mục tiêu**:
1. Hiển thị chính xác số lượng tồn kho còn lại theo sản phẩm và biến thể đang chọn trên `ProductDetail`, `ProductCard`, và `ComboDetail`, kèm cảnh báo sắp hết hàng (`1 <= stock <= 5`), đánh dấu tùy chọn hết hàng và tự động giới hạn số lượng mua.
2. Bổ sung khu vực **Multi-Banner Sự Kiện & Ưu Đãi** (`CampaignBannerSection`) với bộ 6 ảnh luxury thiết kế riêng (4 slide chính + 2 banner phụ bên phải), mũi tên điều hướng trái/phải, pagination dots, auto-play tạm dừng khi hover/focus, phím mũi tên và vuốt cảm ứng trên mobile.

---

## 2. User Stories & Acceptance Criteria

### US-01 — Hiển thị số lượng tồn kho chính xác cho sản phẩm & biến thể
> **As a** Customer, **I want to** nhìn thấy chính xác còn bao nhiêu sản phẩm/biến thể trước và sau khi chọn màu sắc hoặc kích thước, **so that** tôi dễ quyết định mua sắm và không gặp lỗi đặt quá số lượng tồn.

**Acceptance Criteria:**
- [ ] **Trên `ProductDetail.jsx`**:
  - Trước khi chọn biến thể: hiển thị tổng tồn kho (`• Còn X sản phẩm`; màu hổ phách `• Chỉ còn X sản phẩm` khi `1 <= X <= 5`; màu đỏ `• Hết hàng` khi `X = 0`).
  - Khi chỉ chọn màu sắc hoặc chỉ chọn kích thước: tự động thu hẹp và hiển thị tổng tồn kho của các biến thể khớp lựa chọn hiện tại.
  - Khi đã chọn đủ biến thể: hiển thị chính xác `stockQuantity` của biến thể đó ở **cả badge cạnh giá** và **dòng trạng thái cạnh bộ chọn số lượng** (`Còn X sản phẩm có sẵn` / `Chỉ còn X sản phẩm có sẵn` / `Đã hết hàng`).
  - Các nút màu sắc / kích thước có tồn kho bằng `0` theo ngữ cảnh lọc hiện tại được làm mờ và gạch ngang (`opacity-45 line-through`) để người mua nhận biết ngay.
  - Tự động giới hạn (`clamp`) giá trị `quantity` không vượt quá `availableStock` khi đổi biến thể (hoặc giữ tối thiểu `1` nếu còn hàng), và vô hiệu hóa nút `+` khi `quantity >= availableStock`.
- [ ] **Trên `ProductCard.jsx`**:
  - Hiển thị `Còn X` / `Chỉ còn X` / `Hết hàng` khi `totalStock` là số hợp lệ.
  - Tương thích ngược: giữ `"Còn hàng"` nếu `totalStock === undefined` (VD: bản ghi cũ trong `localStorage`).
- [ ] **Trên `ComboDetail.jsx`**:
  - Hiển thị số lượng tồn kho của biến thể đang chọn cho từng món trong combo.
  - Làm mờ và gắn nhãn `(Hết)` với các biến thể có `stockQuantity <= 0`.

### US-02 — Khu vực Multi-Banner Sự Kiện & Ưu Đãi trên Landing Page
> **As a** Customer, **I want to** xem nhiều banner sự kiện, bộ sưu tập và ưu đãi bằng nút mũi tên trái/phải ngay trên trang chủ, **so that** tôi nhanh chóng nắm bắt các chương trình nổi bật của Velaro.

**Acceptance Criteria:**
- [ ] Giữ nguyên `HeroSection` và `BenefitsStrip` phía trên để bảo toàn nhận diện thương hiệu và tối ưu LCP; đặt `CampaignBannerSection` ngay bên dưới `BenefitsStrip` và phía trên `FeaturedProduct`.
- [ ] Bố cục 2 cột đồng bộ thẩm mỹ luxury Velaro (ivory `#f8f5ef` / obsidian `#151412` / gold `#a77d45` / `#cca43b`):
  - **Cột trái (`lg:col-span-8`)**: Main Carousel gồm **4 banner sự kiện/bộ sưu tập Velaro** có ảnh thiết kế riêng, lớp phủ chữ tiếng Việt sắc nét và CTA điều hướng tới `PATHS.PRODUCTS`, `PATHS.CATEGORY(...)`, `ROUTES.COMBOS`.
  - **Cột phải (`lg:col-span-4`)**: **2 banner ưu đãi phụ xếp chồng** (Combo Quà Tặng Quý Ông & Bộ Sưu Tập Ví Da Ý), tự động xếp lưới 2 cột trên tablet/mobile.
- [ ] Tương tác carousel đầy đủ:
  - Click nút mũi tên trái (`<`) / phải (`>`) để chuyển banner vòng tròn (wrap-around).
  - Click chấm điều hướng (pagination dots) để chuyển thẳng tới banner tương ứng.
  - Tự động chuyển slide mỗi `5.5` giây, **tạm dừng khi hover chuột hoặc focus bàn phím**.
  - Hỗ trợ phím `ArrowLeft` / `ArrowRight` khi vùng carousel đang focus và thao tác vuốt cảm ứng (touch swipe, ngưỡng `40px`) trên thiết bị di động.
- [ ] Toàn bộ danh sách banner được khai báo tập trung tại `src/constants/landingBanners.js` để dễ cập nhật sự kiện sau này.

---

## 3. Functional Requirements (FR)

- **FR-01**: Cung cấp helper thuần `src/utils/stockDisplay.js` gồm `LOW_STOCK_THRESHOLD = 5`, `getAvailableStock`, `getOptionStock`, và `getStockStatusMeta` dùng chung giữa các trang/component.
- **FR-02**: `ProductDetail`, `ProductCard`, `ComboDetail` dùng cùng quy tắc phân loại 3 trạng thái: `out` (`stock <= 0`), `low` (`1 <= stock <= 5`), `in` (`stock > 5`).
- **FR-03**: Khi người dùng đổi biến thể trên `ProductDetail`, `quantity` phải tự clamp xuống `Math.max(1, Math.min(quantity, availableStock))` nếu `availableStock > 0`.
- **FR-04**: Bộ 6 ảnh banner luxury Velaro (4 main + 2 side) lưu tại `velaro-frontend/src/assets/images/banners/`, import tĩnh qua ES module để Vite bundle và tối ưu hóa.
- **FR-05**: Tất cả đường dẫn CTA trong banner bắt buộc dùng `PATHS` (`src/constants/paths.js`) và `ROUTES` (`src/constants/routes.js`), không hardcode URL.
- **FR-06**: Hỗ trợ đầy đủ accessibility (`aria-label` cho nút prev/next, dot điều hướng, `aria-roledescription="carousel"`, `aria-current`) và dark/light mode của Velaro.
- **FR-07**: Các ảnh slide không nằm ở vị trí đầu tiên và ảnh banner phụ sử dụng `loading="lazy" decoding="async"`.

---

## 4. Edge Cases

- **Sản phẩm có 0 biến thể hoặc biến thể không có `color`/`size`**: fallback về `totalStock` từ product DTO (nếu có) hoặc tổng `stockQuantity` của variants; không crash.
- **Đổi từ biến thể còn `10` sang biến thể còn `2` khi đang chọn `quantity = 5`**: tự động clamp `quantity` về `2` và disable nút `+`.
- **Biến thể có `stockQuantity = 0`**: nút option bị làm mờ + gạch ngang; nếu người dùng vẫn chọn vào để xem thì hiển thị rõ `Hết hàng` và nút Mua ngay / Thêm vào giỏ bị khóa.
- **Dữ liệu `localStorage` cũ thiếu `totalStock`** (ở danh sách sản phẩm vừa xem): `ProductCard` giữ nguyên hiển thị `"Còn hàng"`, không hiển thị `"Còn undefined"`.
- **Carousel chỉ có 1 banner**: không lỗi modulo, ẩn hoặc vô hiệu hóa mũi tên/dots và không chạy interval thừa.
- **Hover / focus / unmount**: dọn sạch `setInterval` đúng cách, tránh rò rỉ timer hoặc nhảy slide ngoài ý muốn khi đang đọc.

---

## 5. Success Criteria (Measurable & Technology-Agnostic)

- **SC-01**: 100% các trường hợp tính toán tồn kho (tổng sản phẩm, lọc theo màu, lọc theo size, biến thể cụ thể, option hết hàng, low-stock threshold `<= 5`, `0` biến thể) được kiểm chứng pass bằng unit test (`stockDisplay.test.js`).
- **SC-02**: Người mua trên `ProductDetail` thấy chính xác con số tồn kho ngay ở lần tải đầu tiên và thấy con số cập nhật tức thì khi chọn từng màu/kích thước.
- **SC-03**: Trên Landing Page, 4 banner chính và 2 banner phụ hiển thị sắc nét trên cả desktop, tablet, mobile (light & dark mode); mũi tên trái/phải, dots, keyboard và swipe đều chuyển slide mượt mà.
- **SC-04**: Toàn bộ test suite Frontend và `npm --prefix velaro-frontend run build` kết thúc thành công (exit code `0`).

---

## 6. Out of Scope

- Không chỉnh sửa API/Service/Entity Backend hay tạo migration DB (Backend đã trả đủ `totalStock` và `stockQuantity`).
- Không xây dựng màn hình CRUD quản trị banner trên Admin/Manager Dashboard.
- Không cài đặt thêm thư viện carousel bên ngoài (Swiper, Slick, Embla...).
