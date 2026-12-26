# Plan: Tối ưu Ngắt Dòng Cụm Từ Ghép Banner & Đa Dạng Hóa Ảnh 53 Sản Phẩm (`050`)

## 1. Chiến lược tối giản (Ponytail Mode)

- **Phần Typography (Frontend):** Giữ nguyên cấu trúc dữ liệu `landingBanners.js`, chỉ chuẩn hóa ngắt dòng chủ đích bằng `\n` + `\u00A0` cho các cụm từ ghép 2 tiếng và thêm `whitespace-pre-line` vào tiêu đề `<h2>` / `<h3>` của `CampaignBannerSection.jsx` (diff cực gọn, không đổi layout hay CSS toàn cục).
- **Phần Ảnh 53 Sản Phẩm (Backend Data Migration):** Thay vì tạo 53 ảnh thủ công và click upload tay từng sản phẩm qua UI Manager (rất chậm và dễ sót, phải xóa ~150+ ảnh trùng cũ), sử dụng **Flyway migration `V9__distinct_product_images.sql`** chứa **53 URL ảnh Unsplash chất lượng cao, hoàn toàn khác nhau và đã kiểm chứng `HTTP 200` + `image/*`** — vừa cập nhật đồng bộ cả Production (Supabase) lẫn Local DB ngay khi deploy, vừa dọn sạch các bản ghi ảnh trùng lặp trong `"ProductImage"`, đồng thời giữ nguyên cấu trúc bảng và không phá vỡ ảnh R2 tùy chỉnh của Manager.

---

## 2. Thiết kế chi tiết Phần 1: Banner Typography (`US-01`)

### File sửa: `velaro-frontend/src/constants/landingBanners.js`
Chuẩn hóa `title` (tách 2 dòng cân đối bằng `\n` kết hợp `\u00A0` giữ liền từ ghép) và `subtitle` (nối `\u00A0` cho các từ ghép cuối dòng / dễ gãy):
1. `holiday-event`:
   - `title`: `"Đặc\u00A0quyền mùa lễ\u00A0hội\ndành cho quý\u00A0ông"`
   - `subtitle`: `"Tuyển\u00A0tập đồng\u00A0hồ, ví\u00A0da và khuy măng\u00A0sét sang\u00A0trọng — sẵn\u00A0sàng làm quà\u00A0tặng đẳng\u00A0cấp."`
2. `combo-gift`:
   - `title`: `"Trọn bộ lịch\u00A0lãm\nTiết\u00A0kiệm hơn khi mua\u00A0Combo"`
   - `subtitle`: `"Hộp\u00A0quà phối\u00A0sẵn đồng\u00A0hồ, thắt\u00A0lưng và ví\u00A0da cao\u00A0cấp, đồng\u00A0điệu từ chất\u00A0liệu đến sắc\u00A0độ."`
3. `leather-craft`:
   - `title`: `"Thắt\u00A0lưng thủ\u00A0công\nchuẩn phong\u00A0thái quý\u00A0ông"`
   - `subtitle`: `"Da nguyên\u00A0tấm mềm\u00A0mại kết\u00A0hợp mặt\u00A0khóa hoàn\u00A0thiện sắc\u00A0nét, bền\u00A0bỉ theo năm\u00A0tháng."`
4. `watch-collection`:
   - `title`: `"Cơ\u00A0khí tinh\u00A0xảo\nBản\u00A0lĩnh vượt thời\u00A0gian"`
   - `subtitle`: `"Tuyển\u00A0chọn đồng\u00A0hồ nam mặt\u00A0số tối\u00A0giản cùng dây\u00A0da cao\u00A0cấp, hoàn\u00A0thiện vẻ lịch\u00A0lãm mỗi\u00A0ngày."`
5. `side-wallet`:
   - `title`: `"Tinh\u00A0tế trong\ntừng đường\u00A0khâu"`
   - `subtitle`: `"Da\u00A0bò nguyên\u00A0tấm mềm\u00A0mịn, bền\u00A0đẹp"`
6. `side-ring`:
   - `title`: `"Điểm\u00A0nhấn bản\u00A0lĩnh\nquý\u00A0ông"`
   - `subtitle`: `"Đá\u00A0đen & kim\u00A0loại chải\u00A0xước sang\u00A0trọng"`

### File sửa: `velaro-frontend/src/components/home/CampaignBannerSection.jsx`
- Thêm class `whitespace-pre-line` vào `<h2>` (main banner) và `<h3>` (side banner), đồng thời nới `lg:max-w-[78%]` nhẹ nếu cần để mỗi dòng tiêu đề hiển thị thoáng đúng 2 dòng trên desktop.

### File test mới: `velaro-frontend/src/constants/landingBanners.test.js`
- Kiểm tra mọi banner trong `MAIN_CAMPAIGN_BANNERS` và `SIDE_PROMO_BANNERS` giữ nguyên các cụm từ ghép bằng `\u00A0` (không có `"Bản lĩnh"`, `"Tiết kiệm"`, `"quý ông"`, `"thời gian"`, `"đường khâu"` dùng dấu cách thường dễ bị bổ đôi).

---

## 3. Thiết kế chi tiết Phần 2: 53 Ảnh Sản Phẩm Riêng Biệt (`US-02`)

### Phân bổ 53 sản phẩm theo đúng danh mục đã quét từ Production
- **Giày (7):** `35` (Timberland Boot), `36` (Timberland Work Boot), `37` (Timberland Sport Sneaker), `38` (Lacoste Powercourt trắng), `67` (Prada Loafer da đen), `75` (Velaro O1 Oxford), `78` (Velaro S2 Urban Sneaker)
- **Mắt Kính (7):** `46`, `47`, `48`, `49`, `50`, `68`, `77`
- **Đồng Hồ (6):** `31`, `32`, `33`, `59`, `63`, `73`
- **Cà Vạt & Ghim (5):** `42`, `60`, `61`, `62`, `74`
- **Nước hoa (5):** `54`, `55`, `56`, `57`, `58`
- **Thắt Lưng (5):** `11`, `40`, `41`, `69`, `72`
- **Ví Da (5):** `10`, `12`, `28`, `39`, `71`
- **Nhẫn (4):** `43`, `44`, `45`, `79`
- **Túi xách (4):** `8`, `9`, `30`, `76`
- **Ba Lô (3):** `7`, `14`, `29`
- **Dây Chuyền (2):** `52`, `53`

### Quy trình chuẩn bị & kiểm chứng URL ảnh
1. Tìm và lập danh sách **53 URL Unsplash thực tế** (`https://images.unsplash.com/photo-... ?w=800&auto=format&fit=crop&q=80`) khớp từng danh mục & kiểu dáng sản phẩm (có thể giữ lại 10 URL gốc cho 10 sản phẩm đại diện đầu tiên của 10 nhóm, và tuyển mới 43 URL khác nhau hoàn toàn — hoặc thay mới toàn bộ 53 URL thật đúng loại, đảm bảo **53/53 URL duy nhất**).
2. Chạy script PowerShell kiểm tra tự động toàn bộ 53 URL:
   - Khẳng định `uniqueCount === 53` (0 trùng lặp).
   - Gửi `HEAD`/`GET` kiểm tra từng URL trả về `HTTP 200` và `Content-Type` bắt đầu bằng `image/`.
   - Bất kỳ URL nào 404/lỗi sẽ được thay thế ngay và verify lại đến khi 53/53 đều xanh.

### File migration mới: `velaro-backend/velaro-backend/src/main/resources/db/migration/V9__distinct_product_images.sql`
- Tương thích 100% cả **PostgreSQL 17** và **H2 `MODE=PostgreSQL`**:
  1. Xóa các bản ghi ảnh thuộc đúng danh sách **10 URL placeholder trùng lặp cũ** đối với 53 `productId` mục tiêu (giữ nguyên toàn bộ ảnh R2 tùy chỉnh nếu Manager từng upload riêng):
     ```sql
     DELETE FROM "ProductImage"
     WHERE "productId" IN (7, 8, 9, ..., 79)
       AND "imageUrl" IN (
         'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
         ...
       );
     ```
  2. Chèn 1 bản ghi ảnh đại diện riêng biệt (`isThumbnail = TRUE`) cho mỗi `productId` **chỉ khi `productId` tồn tại trong `"Product"` và chưa có ảnh nào trong `"ProductImage"`** (idempotent, an toàn tuyệt đối trên H2 trống):
     ```sql
     INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
     SELECT p."productId", '<unique-url>', p."productName", TRUE
     FROM "Product" p
     WHERE p."productId" = 35
       AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");
     ```
- Ghi chú về biến thể (`ProductVariant`): Hiện bảng `"ProductVariant"` chưa có cột `imageUrl`. Phạm vi `050` giải quyết nhanh gọn ở mức **53 sản phẩm = 53 ảnh riêng biệt** (không cần mở rộng schema/UI biến thể); nếu sau này muốn mỗi màu/size của 1 sản phẩm có ảnh riêng, sẽ tách thành spec riêng.

---

## 4. Verification Gates

- Kiểm chứng 53/53 URL ảnh: PowerShell check `HTTP 200` + `Content-Type: image/*` + `53` URL duy nhất.
- Backend: `Set-Location "velaro-backend\velaro-backend"; .\mvnw.cmd -B test` (xác nhận `FlywayMigrationTest` chạy sạch `V1` → `V9` + toàn bộ unit test pass).
- Frontend: `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`.
