# Feature Specification: Tối ưu Navbar khi chia đôi màn hình & Giao diện Responsive Mobile (`015-responsive-navbar-mobile-ui`)

**Feature Branch**: `015-responsive-navbar-mobile-ui`
**Created**: 2026-12-08
**Status**: Implemented
**Target Scope**: `velaro-frontend/src/` (Frontend UI/UX & Responsive Layout, không thay đổi Backend)

---

## Bối cảnh & Vấn đề hiện tại

Qua kiểm tra thực tế trên trình duyệt ở chế độ chia đôi màn hình (split-screen `768px–1023px`) và màn hình di động (`< 768px`), giao diện hiện tại tồn tại các điểm nghẽn nghiêm trọng về điều hướng và khả năng sử dụng:

1. **Lỗi mất điều hướng trên Navbar khi chia đôi màn hình (`768px–1023px` / breakpoint `md` → `lg`)**:
   - Trong `velaro-frontend/src/components/layout/Navbar.jsx`, khối `<nav>` chứa **"Trang chủ"**, **"Sản phẩm"** (và dropdown danh mục/Combo) dùng `hidden ... lg:flex` (chỉ hiện từ `1024px`), trong khi nút Hamburger Mobile và Mobile Drawer dùng `md:hidden` (chỉ hiện `< 768px`).
   - Hệ quả: Trong toàn bộ khoảng chiều rộng **`768px–1023px`** (chia đôi cửa sổ trình duyệt trên laptop/desktop hoặc tablet), **cả thanh điều hướng lẫn nút menu Hamburger đều biến mất**, khiến người dùng không thể nhấn "Trang chủ" hay "Sản phẩm".
   - Ngoài ra, `SearchBar` đang dùng `hidden xl:block` (`>= 1280px`), nên ở dải `768px–1279px` cũng không có ô/nút tìm kiếm trên thanh header.

2. **Thiếu sót nghiêm trọng trên Mobile Navbar & Drawer (`< 768px`)**:
   - Nút **Giỏ hàng** (`ShoppingBag`) và nút **Đổi giao diện Sáng/Tối** (`Sun`/`Moon`) nằm trong cụm `hidden md:flex`, nên trên điện thoại người dùng **không thấy biểu tượng giỏ hàng trên header** và **không có nút đổi Dark/Light mode** ở cả header lẫn menu drawer.
   - Khi đã đăng nhập trên mobile, trong Mobile Drawer chưa có nút **Đăng xuất**.
   - Logo + padding header trên màn hình hẹp (`360px–375px`) cần được thu gọn hợp lý để chừa chỗ cho các nút thao tác nhanh (Tìm kiếm / Giỏ hàng / Menu) mà không bị chật hoặc xuống dòng.

3. **Các bất cập giao diện Mobile & Split-screen trên các trang chính**:
   - **Trang chủ (`HomePage`, `HeroSection`, `BrandStory`, `FeaturedProduct`, `CategorySection`, `ComboSection`, `ContactSection`)**:
     - `HeroSection` trên mobile có chữ quá lớn (`3.2rem`), khoảng đệm dọc dày đẩy ảnh boutique xuống mép dưới màn hình.
     - `HomePage` lồng thẻ `<main>` bên trong `<main>` của `MainLayout`, khoảng cách giữa các section (`space-y-24 py-20`) quá dài trên mobile.
     - `BrandStory` bị cộng dồn padding ngang từ 3 lớp (`HomePage` + wrapper + container = `88px` mỗi bên trên mobile), đồng thời thẻ đối tác cao `h-56` với `opacity-30` hover-only khiến logo nhỏ và mờ trên màn hình cảm ứng.
   - **Danh sách & Chi tiết sản phẩm (`ProductCard`, `ProductGrid`, `ProductTopFilters`, `ProductDetail`)**:
     - `ProductCard` ở lưới 2 cột trên mobile (`360px–390px`) có padding (`p-5`), badge và kích thước sao (`text-[20px]`) hơi lớn so với độ rộng thẻ.
     - `ProductDetail` ẩn hoàn toàn dải thumbnail ảnh trên `< md` (`hidden md:flex`), khiến người dùng mobile không thể chọn xem các ảnh biến thể/góc chụp khác; khung ảnh `h-[440px]` hơi cao trên mobile; cụm nút số lượng / Thêm vào giỏ / Mua ngay dễ chật trên màn hình `< 400px`.
   - **Giỏ hàng, Đơn hàng, Hồ sơ & Chatbot (`CartPage`, `OrderPage`, `Profile`, `AiChatBox`)**:
     - `OrderPage` chỉ dùng bảng `<table>` 5 cột, trên mobile phải cuộn ngang bất tiện.
     - `CartPage` trên mobile bố trí dòng số lượng/thành tiền cần gọn gàng hơn.
     - `Profile` cần căn chỉnh khoảng cách avatar & nút đăng xuất hợp lý trên mobile.
     - `AiChatBox` mở trên mobile cần dùng `dvh` (`max-h-[78dvh]`) để không bị thanh trình duyệt hoặc bàn phím ảo che khuất phần nhập liệu.

---

## User Stories

### US-01: Điều hướng Navbar đầy đủ ở mọi kích thước màn hình (Mobile, Split-Screen `768px–1023px`, Desktop)
Là người dùng truy cập Velaro ở chế độ chia đôi màn hình (`768px–1023px`) hoặc trên điện thoại (`< 768px`), tôi muốn luôn nhìn thấy đầy đủ các nút điều hướng (**Trang chủ**, **Sản phẩm**, danh mục/Combo), **Tìm kiếm**, **Giỏ hàng**, **Chuyển giao diện Sáng/Tối** và **Tài khoản** mà không bị ẩn mất ở bất kỳ breakpoint nào.

**Acceptance Scenarios**:
1. **Given** cửa sổ trình duyệt ở độ rộng chia đôi màn hình (`768px–1023px`), **When** xem thanh Navbar, **Then**:
   - Hiển thị rõ ràng **Trang chủ** và **Sản phẩm** (kèm dropdown danh mục & Combo nằm gọn trong viewport, không tràn mép).
   - Có cách truy cập **Tìm kiếm** (ô tìm kiếm gọn hoặc nút bật thanh tìm kiếm) ngay trên header.
   - Các nút Tài khoản (hoặc Đăng nhập/Đăng ký), Giỏ hàng và Đổi giao diện hiển thị cân đối trên một hàng, không tràn ngang, không đè chữ.
2. **Given** thiết bị di động (`< 768px`), **When** xem thanh Navbar, **Then**:
   - Header hiển thị Logo gọn gàng bên trái; bên phải có nút **Tìm kiếm nhanh** (hoặc trong drawer), **Giỏ hàng** (kèm badge số lượng) và nút **Hamburger Menu**.
   - Khi mở Mobile Drawer, hiển thị đầy đủ: Tìm kiếm, Trang chủ, Sản phẩm (kèm accordion Danh mục & Combo), nút chuyển **Giao diện Sáng/Tối**, các liên kết tài khoản theo vai trò (Hồ sơ, Kho voucher, Đơn hàng, Dashboard), và nút **Đăng xuất** (nếu đã đăng nhập) hoặc **Đăng nhập / Đăng ký** (nếu là Guest).

### US-02: Tối ưu hiển thị Trang chủ trên Mobile & Split-screen
Là khách hàng xem trang chủ Velaro trên điện thoại hoặc màn hình hẹp, tôi muốn phần Hero, Sản phẩm nổi bật, Danh mục, Chế tác, Combo, Đối tác thương hiệu và Liên hệ có tỷ lệ vừa mắt, khoảng cách hợp lý, chữ và hình ảnh sắc nét, không bị tràn ngang hay khoảng trống thừa.

**Acceptance Scenarios**:
1. **Given** người dùng mở trang chủ trên viewport `375x812` hoặc `768x900`, **When** cuộn từ đầu đến cuối trang, **Then**:
   - Phần `HeroSection` hiển thị trọn vẹn tiêu đề, mô tả ngắn, 2 nút CTA và hình ảnh showroom cân đối, không quá cao.
   - `BrandStory` sử dụng padding hợp lý, các thẻ logo đối tác gọn gàng và nhìn rõ logo ngay trên màn hình cảm ứng (không cần hover).
   - Không có hiện tượng tràn ngang (`scrollWidth <= innerWidth`) ở toàn bộ trang.

### US-03: Tối ưu trải nghiệm Mua sắm Mobile (Sản phẩm, Chi tiết, Giỏ hàng, Đơn hàng, Hồ sơ, AI Chat)
Là khách hàng thao tác mua sắm trên điện thoại, tôi muốn thẻ sản phẩm lưới 2 cột dễ đọc, trang chi tiết cho phép chạm đổi ảnh thumbnail, danh sách đơn hàng hiển thị dạng thẻ dễ xem trên mobile, giỏ hàng và khung chat AI thao tác thoải mái bằng một tay.

**Acceptance Scenarios**:
1. **Given** người dùng mở trang `/products` trên mobile (`375px`), **When** xem danh sách sản phẩm và bộ lọc, **Then** lưới 2 cột cân đối, thông tin giá/sao/tên sản phẩm không bị chèn ép, thanh tìm kiếm và sắp xếp dễ chạm.
2. **Given** người dùng mở trang chi tiết `/products/:id` trên mobile, **When** sản phẩm có nhiều ảnh, **Then** hiển thị dải thumbnail cuộn ngang ngay dưới ảnh chính để chạm chuyển ảnh; cụm nút Thêm vào giỏ & Mua ngay dễ bấm.
3. **Given** người dùng mở `/orders` trên mobile (`< 768px`), **When** có đơn hàng, **Then** hiển thị danh sách dạng thẻ (card) trực quan đầy đủ Mã đơn, Ngày đặt, Tổng tiền, Trạng thái, đồng hồ đếm ngược (nếu có) và các nút hành động mà không cần cuộn ngang bảng.
4. **Given** người dùng mở `AiChatBox` trên mobile, **When** trò chuyện, **Then** khung chat co giãn theo `dvh`, không vượt quá chiều rộng màn hình và không che mất nút đóng.

---

## Functional Requirements

- **FR-01 (Navbar Adaptive Breakpoints)**:
  - Loại bỏ hoàn toàn vùng chết `768px–1023px` trong `Navbar.jsx`: hiển thị `<nav>` chính (`Trang chủ`, `Sản phẩm` + MegaMenu) từ breakpoint `md` (`>= 768px`) với `gap-5 lg:gap-8 xl:gap-10` và bố cục Right Controls tinh gọn để vừa khít ở `768px`.
  - Hỗ trợ tìm kiếm cho dải `md`–`lg` (`768px–1279px`) bằng nút icon Tìm kiếm mở thanh SearchBar gọn ngay dưới header (hoặc inline expandable) để người dùng split-screen luôn tìm kiếm được ngay.
  - Đảm bảo MegaMenu dropdown có vị trí & chiều rộng an toàn (`max-w-[calc(100vw-2rem)]`) ở `md` để không tràn mép màn hình.
- **FR-02 (Mobile Header & Drawer Completeness)**:
  - Hiển thị nút **Giỏ hàng** (với badge `guestCartCount`) và nút **Menu** ngay trên thanh header `< md`.
  - Thêm nút **Chuyển giao diện Sáng/Tối** và nút **Đăng xuất** (khi `user` tồn tại) vào Mobile Drawer; thu gọn kích thước logo một chút trên `< sm` để tránh chật chội.
- **FR-03 (Homepage Mobile & Split-screen Tuning)**:
  - Sửa thẻ `<main>` lồng nhau trong `HomePage.jsx` thành `<div>`, chuẩn hóa padding/spacing responsive cho `HomePage.jsx`, `HeroSection.jsx`, `BenefitsStrip.jsx`, `FeaturedProduct.jsx`, `CategorySection.jsx`, `CraftsmanshipShowcase.jsx`, `ComboSection.jsx`, `BrandStory.jsx`, `ContactSection.jsx` và `Footer.jsx`.
- **FR-04 (Catalog, Detail, Cart, Orders, Profile & AI Chat Mobile Polish)**:
  - Tối ưu responsive cho `ProductCard.jsx`, `ProductGrid.jsx`, `ProductTopFilters.jsx`, `ProductDetail.jsx` (bổ sung dải thumbnail ngang cho mobile `< md`, cân chỉnh kích thước khung ảnh & nút CTA).
  - Tối ưu `CartPage.jsx` trên `< sm`, bổ sung card view `< md` cho `OrderPage.jsx`, tinh chỉnh `Profile.jsx` và kích thước `AiChatBox.jsx` (`max-h-[78dvh]`) trên mobile.
- **FR-05 (Bounded Change & Preservation)**:
  - Chỉ chỉnh sửa mã nguồn trong `velaro-frontend/src/`. Không thay đổi Backend, API endpoints, routes hay logic nghiệp vụ hiện có.

---

## Success Criteria

- **SC-01**: Tại độ rộng `768px`, `820px`, `960px` (chia đôi màn hình): các nút **Trang chủ**, **Sản phẩm** (kèm dropdown danh mục), **Tìm kiếm**, **Tài khoản/Đăng nhập-Đăng ký**, **Giỏ hàng** và **Đổi theme** đều hiển thị, click được và không bị tràn ngang (`document.documentElement.scrollWidth <= window.innerWidth`).
- **SC-02**: Tại độ rộng mobile `375px` và `390px`: header hiển thị gọn với Giỏ hàng + Hamburger; Mobile Drawer có đủ Trang chủ, Sản phẩm/Danh mục, Combo, Đổi theme, Tài khoản/Đăng xuất (hoặc Đăng nhập/Đăng ký); toàn bộ các trang công khai và khách hàng không có lỗi tràn ngang.
- **SC-03**: Trên trang chi tiết sản phẩm ở mobile (`375px`), người dùng xem và chuyển đổi được thumbnail ảnh; trên `/orders`, đơn hàng hiển thị dạng card dễ đọc.
- **SC-04**: `npm --prefix velaro-frontend run build` kết thúc với exit code `0`, không có lỗi bundling hoặc cú pháp.
