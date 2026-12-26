# Spec: Tối ưu Ngắt Dòng Cụm Từ Ghép Banner & Đa Dạng Hóa Ảnh 53 Sản Phẩm (`050`)

## 1. Mô tả bài toán

Qua kiểm tra thực tế giao diện production (`https://velaro-mens-accessories.vercel.app`), phát hiện 2 vấn đề trực quan ảnh hưởng trải nghiệm thị giác:

1. **Bổ đôi cụm từ ghép tiếng Việt trên Campaign Banner (`landingBanners.js` + `CampaignBannerSection.jsx`)**:
   - Tuy đã chống rớt 1 chữ đơn cuối câu, nhưng các từ ghép 2 tiếng ở giữa dòng vẫn bị ngắt làm đôi sang 2 dòng:
     - `Cơ khí tinh xảo — Bản` / `lĩnh vượt thời gian` (bổ đôi **"Bản lĩnh"**)
     - `Trọn bộ lịch lãm — Tiết` / `kiệm hơn khi mua Combo` (bổ đôi **"Tiết kiệm"**)
   - Các tiêu đề và mô tả ngắn khác trên cả 4 banner chính + 2 banner phụ cũng có nguy cơ bị tách đôi từ ghép tùy chiều rộng màn hình.

2. **53/53 sản phẩm trên toàn bộ 11 danh mục bị trùng ảnh**:
   - Kết quả quét thực tế `GET /api/products`: toàn bộ **53 sản phẩm** chỉ dùng chung **10 URL ảnh Unsplash mặc định** (mỗi danh mục 1 ảnh giống hệt nhau; `Ba Lô` và `Túi xách` thậm chí dùng chung 1 ảnh; mảng `images` của mỗi sản phẩm lặp lại 1–8 bản sao giống hệt nhau của cùng URL đó).
   - Bảng `"ProductVariant"` hiện chưa có cột ảnh riêng; toàn bộ ảnh sản phẩm lưu trong bảng `"ProductImage"` (`imageId`, `productId`, `imageUrl`, `altText`, `isThumbnail`).

---

## 2. User Stories

### US-01: Ngắt dòng tiêu đề & mô tả Campaign Banner theo đúng nghĩa tiếng Việt
Là **khách hàng truy cập trang chủ Velaro**, tôi muốn mọi tiêu đề và mô tả trên 4 banner chính và 2 banner phụ ngắt dòng gọn gàng theo cụm ý hoàn chỉnh, tuyệt đối không bổ đôi từ ghép 2 tiếng (`Bản lĩnh`, `Tiết kiệm`, `Đặc quyền`, `lễ hội`, `Thắt lưng`, `thủ công`, `phong thái`, `Cơ khí`, `tinh xảo`, `thời gian`, `lịch lãm`, `đường khâu`, `quý ông`...).

**Acceptance Scenarios**:
1. **Given** người dùng xem slide **Bộ sưu tập đồng hồ** trên desktop/tablet/mobile, **When** tiêu đề hiển thị, **Then** hai vế ngắt dòng rõ ràng sau cụm ý (`Cơ khí tinh xảo` / `Bản lĩnh vượt thời gian`), từ **"Bản lĩnh"** luôn đứng liền nhau trên cùng 1 dòng.
2. **Given** người dùng xem slide **Combo quà tặng độc quyền**, **When** tiêu đề hiển thị, **Then** từ **"Tiết kiệm"** luôn đi liền nhau (`Trọn bộ lịch lãm` / `Tiết kiệm hơn khi mua Combo`), không bị tách giữa 2 dòng.
3. **Given** người dùng xem toàn bộ 4 banner chính và 2 banner phụ trên mọi kích thước màn hình, **When** văn bản xuống dòng, **Then** không có từ ghép tiếng Việt nào bị tách đôi và không rớt 1 chữ đơn lẻ ở dòng cuối.

### US-02: Mỗi sản phẩm trong 53 sản phẩm có 1 ảnh đại diện riêng biệt, đúng loại hàng
Là **khách hàng duyệt danh mục sản phẩm (Giày, Mắt Kính, Đồng Hồ, Cà Vạt, Nước hoa, Thắt Lưng, Ví Da, Nhẫn, Túi xách, Ba Lô, Dây Chuyền)**, tôi muốn mỗi sản phẩm hiển thị **một hình ảnh riêng biệt, sắc nét, không trùng với bất kỳ sản phẩm nào khác** và phù hợp với đúng danh mục/kiểu dáng của sản phẩm đó.

**Acceptance Scenarios**:
1. **Given** 53 sản phẩm đang tồn tại trong cơ sở dữ liệu (`Product`), **When** migration dữ liệu `V9` chạy khi Backend khởi động, **Then** toàn bộ **53 sản phẩm có 53 URL ảnh khác nhau hoàn toàn (0 URL trùng lặp)** và mỗi sản phẩm chỉ giữ ảnh gọn sạch (loại bỏ các dòng placeholder trùng lặp thừa trong `"ProductImage"`).
2. **Given** một URL ảnh được đưa vào migration `V9`, **When** kiểm chứng tự động bằng HTTP request trước khi hoàn tất, **Then** 53/53 URL đều phản hồi `HTTP 200` với `Content-Type: image/*`.
3. **Given** môi trường test tự động (`FlywayMigrationTest` trên H2 trống) hoặc cơ sở dữ liệu production PostgreSQL 17, **When** Flyway chạy `V1` → `V9`, **Then** migration chạy thành công không lỗi và Hibernate `ddl-auto=validate` pass 100%.

---

## 3. Functional Requirements

- **FR-01**: Cập nhật `velaro-frontend/src/constants/landingBanners.js` và `velaro-frontend/src/components/home/CampaignBannerSection.jsx` hỗ trợ ngắt dòng có chủ đích (`\n` + `whitespace-pre-line`) cho các tiêu đề 2 vế và gắn non-breaking space (`\u00A0`) cho tất cả từ ghép tiếng Việt trong `title` và `subtitle` của 4 banner chính + 2 banner phụ.
- **FR-02**: Không thay đổi kích thước container, chiều cao banner, cơ chế autoplay/swipe/keyboard accessibility hay bố cục tổng thể của `CampaignBannerSection`.
- **FR-03**: Thu thập và kiểm chứng tự động **53 URL ảnh Unsplash chất lượng cao riêng biệt (`HTTP 200`, `image/*`, 0 trùng lặp)**, phân loại đúng theo từng nhóm sản phẩm: 7 Giày (boot, sneaker, oxford, loafer), 7 Mắt Kính, 6 Đồng Hồ, 5 Cà Vạt & Ghim, 5 Nước hoa, 5 Thắt Lưng, 5 Ví Da, 4 Nhẫn, 4 Túi xách, 3 Ba Lô, 2 Dây Chuyền.
- **FR-04**: Tạo Flyway migration `V9__distinct_product_images.sql` tương thích cả PostgreSQL 17 (Supabase) và H2 `MODE=PostgreSQL`:
  - Chỉ thay thế các dòng ảnh thuộc 10 URL Unsplash mặc định cũ của 53 `productId` đã quét (không làm mất ảnh R2 tùy chỉnh nếu Manager đã upload riêng cho sản phẩm khác).
  - Xóa các dòng placeholder trùng lặp thừa và chèn đúng 1 ảnh thumbnail riêng biệt (`isThumbnail = TRUE`, kèm `altText` theo tên sản phẩm) chỉ khi `productId` tồn tại trong `"Product"`.
- **FR-05**: Bổ sung unit test Frontend kiểm tra dữ liệu `landingBanners.js` (không thiếu `\u00A0` ở các từ ghép dễ gãy) và chạy full `FlywayMigrationTest` + `mvnw test` ở Backend.

---

## 4. Success Criteria

- **SC-01**: Trên 4 banner chính và 2 banner phụ, các cụm `Bản lĩnh`, `Tiết kiệm`, `Đặc quyền`, `lễ hội`, `quý ông`, `Thắt lưng`, `thủ công`, `phong thái`, `Cơ khí`, `tinh xảo`, `thời gian`, `lịch lãm`, `đường khâu`, `Điểm nhấn` luôn giữ nguyên cụm, không bao giờ bị bổ đôi qua 2 dòng.
- **SC-02**: 53/53 sản phẩm trong danh mục có **53 URL ảnh duy nhất** (100% khác nhau, 0 trùng lặp) và 53/53 URL đều xác minh trả về `HTTP 200` + `image/*`.
- **SC-03**: Backend `.\mvnw.cmd -B test` (bao gồm `FlywayMigrationTest` qua `V9`) và Frontend `npm run lint`, `npm test`, `npm run build` pass 100%.
