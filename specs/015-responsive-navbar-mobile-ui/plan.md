# Implementation Plan: Tối ưu Navbar khi chia đôi màn hình & Giao diện Responsive Mobile

**Branch**: `015-responsive-navbar-mobile-ui` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

## Summary

Khắc phục triệt để lỗi mất nút điều hướng (**Trang chủ**, **Sản phẩm**, tìm kiếm) khi chia đôi màn hình (`768px–1023px`) trong `Navbar.jsx`, đồng thời tối ưu hóa toàn diện trải nghiệm giao diện responsive cho thiết bị di động (`< 768px`) và màn hình hẹp trên các trang công khai và khách hàng (`HomePage`, `HeroSection`, `BrandStory`, `FeaturedProduct`, `CategorySection`, `ComboSection`, `ContactSection`, `Footer`, `ProductsPage`/`ProductCard`/`ProductTopFilters`, `ProductDetail`, `CartPage`, `OrderPage`, `Profile`, `AiChatBox`).

## Technical Context

- **Language / Framework**: React 19, Vite, Tailwind CSS (`@tailwindcss/vite`), React Router v7, `lucide-react`
- **Layout & Styling**: Semantic CSS variables (`--bg-primary`, `--bg-secondary`, `--text-primary`, `--accent-gold`, ...) trong `velaro-frontend/src/index.css` hỗ trợ Light & Dark mode
- **Routing Constants**: `ROUTES` (`src/constants/routes.js`), `PATHS` (`src/constants/paths.js`)
- **Backend Impact**: Không có (0 thay đổi phía Spring Boot / Database / API)
- **Scope (Bounded Change)**: Chỉ chỉnh sửa các component và page UI trong `velaro-frontend/src/`

## Constitution Check

| Nguyên tắc | Đánh giá |
|---|---|
| Frontend Tech Stack (React 19, Tailwind CSS, React Router v7) | Đạt — sử dụng Tailwind responsive utilities (`sm`, `md`, `lg`, `xl`), `ROUTES` và `PATHS`. |
| Không hardcode URL / API | Đạt — không thay đổi lời gọi API hay URL Backend. |
| Bounded Change & Bảo toàn logic nghiệp vụ cũ | Đạt — bảo toàn 100% logic giỏ hàng, lọc/tìm kiếm, đặt hàng, đánh giá, phân quyền (`013`, `014`) và dữ liệu cũ. |
| Verification Gate | Chạy `npm --prefix velaro-frontend run build` thành công với exit code `0`. |

## Architecture & Component Design

### 1. Navbar Adaptive Responsive (`velaro-frontend/src/components/layout/Navbar.jsx`)
- **Brand Logo**: Thu gọn nhẹ kích thước trên `< sm` (`h-8 sm:h-10`, `text-lg sm:text-2xl`, `tracking-[0.18em] sm:tracking-[0.24em]`, `text-[8px] sm:text-[9px]`) và padding container `px-4 sm:px-6 lg:px-10` để dư không gian trên 360px–375px và 768px.
- **Loại bỏ vùng chết `768px–1023px` (`md` → `lg`)**:
  - Đổi `<nav>` từ `hidden items-center gap-10 lg:flex` thành `hidden md:flex items-center gap-5 lg:gap-8 xl:gap-10` với `whitespace-nowrap` cho `"Trang chủ"` và `"Sản phẩm"`.
  - Hỗ trợ mở MegaMenu bằng cả hover (desktop) và click chevron/toggle trên màn hình hẹp hoặc cảm ứng (`md`), đồng thời đặt `left-0 md:left-1/2 md:-translate-x-[35%] w-[min(500px,calc(100vw-2rem))]` để MegaMenu không bao giờ tràn khỏi viewport `768px`.
  - Bổ sung nút icon **Search** (`md:flex xl:hidden`) mở một thanh `SearchBar` trượt gọn ngay dưới header khi màn hình nằm trong khoảng `768px–1279px`, còn `>= 1280px` (`xl:block`) giữ nguyên `SearchBar` inline.
  - Ở khu vực Right Controls (`md:flex items-center gap-3 lg:gap-5`): rút gọn `max-w-[96px] lg:max-w-[140px]` cho `userDisplayName`, giữ `shrink-0` cho nút Đăng nhập / Đăng ký, Giỏ hàng và Theme toggle để vừa vặn ở `768px`.
- **Mobile Top Bar (`< md`)**:
  - Hiển thị cụm action gọn bên phải gồm: Nút **Tìm kiếm** (mở drawer và focus/cuộn tới SearchBar), **Giỏ hàng** (với badge `guestCartCount` khi phù hợp theo role) và nút **Hamburger** (`min-h-[40px] min-w-[40px]`).
- **Mobile Navigation Drawer (`< md`)**:
  - Bổ sung nút **Chuyển giao diện Sáng/Tối** (`Sun`/`Moon` + nhãn `"Giao diện Sáng"` / `"Giao diện Tối"`) và nút **Đăng xuất** (khi `user !== null`).
  - Bảo toàn đầy đủ link Dashboard theo role, Kho voucher, Đơn hàng, Hồ sơ, hoặc cụm 2 nút Đăng nhập / Đăng ký cho Guest.

### 2. Homepage & Footer Mobile Optimization
- **`velaro-frontend/src/layouts/MainLayout.jsx`**: Đổi `min-h-[800px]` thành `min-h-[calc(100vh-72px)]` để trang ngắn (như Giỏ hàng trống/Login) không tạo khoảng trống thừa trên mobile.
- **`velaro-frontend/src/pages/public/HomePage.jsx`**: Đổi thẻ `<main>` lồng nhau thành `<div>` (`space-y-12 sm:space-y-16 lg:space-y-24 bg-primary py-10 sm:py-16 lg:py-20`), padding wrapper `px-4 sm:px-6 md:px-12 lg:px-20`.
- **`velaro-frontend/src/components/home/HeroSection.jsx`**:
  - Mobile/Split-screen: `min-h-0 lg:min-h-[600px]`, padding `px-5 py-10 sm:px-10 sm:py-14 lg:px-[clamp(3.5rem,6vw,7.5rem)] lg:py-20`.
  - Tiêu đề `h1`: `text-[2.25rem] sm:text-5xl lg:text-[clamp(3.2rem,4.8vw,6rem)] leading-[1.02]`.
  - Ảnh Hero: `h-[260px] sm:h-[360px] lg:h-auto lg:min-h-full` để cân đối trên mobile và không đẩy ảnh quá sâu.
- **`velaro-frontend/src/components/home/BenefitsStrip.jsx`**: Chuyển `grid-cols-1 sm:grid-cols-3` với padding gọn `py-3.5 sm:py-5`, `gap-3 sm:gap-5`.
- **`velaro-frontend/src/components/home/FeaturedProduct.jsx` & `CategorySection.jsx`**: Tinh chỉnh padding dọc (`py-10 sm:py-14 lg:py-16`), grid responsive (`sm:grid-cols-2 lg:grid-cols-3` cho FeaturedProduct, `grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6` cho CategorySection với card padding gọn trên mobile).
- **`velaro-frontend/src/components/home/ComboSection.jsx`**: Đồng bộ negative margin `-mx-4 sm:-mx-6 md:-mx-12 lg:-mx-20 px-4 sm:px-6 md:px-12 lg:px-20` khớp với `HomePage.jsx` để tránh lệch/tràn ngang; tinh chỉnh heading size mobile (`text-2xl sm:text-3xl lg:text-4xl`).
- **`velaro-frontend/src/components/home/CraftsmanshipShowcase.jsx`**: Tinh chỉnh kích thước chữ, step tabs cuộn ngang mượt trên mobile (`overflow-x-auto no-scrollbar`) nếu chật, ảnh chiều cao hợp lý trên `< lg`.
- **`velaro-frontend/src/components/home/BrandStory.jsx`**: Bỏ padding lặp (`px-0 sm:px-4`), chiều cao thẻ `h-28 sm:h-40 lg:h-52`, `p-4 sm:p-6 lg:p-8`, mặc định `opacity-75 md:opacity-40` trên logo để nhìn rõ trên màn hình cảm ứng không có hover.
- **`velaro-frontend/src/components/home/ContactSection.jsx` & `Footer.jsx`**: Tinh chỉnh padding mobile (`p-4 sm:p-6`, `px-4 sm:px-6`), grid 2 cột gọn cho footer links trên mobile khi cần hoặc căn lề sạch sẽ.

### 3. Catalog, Product Detail, Cart, Orders, Profile & Floating Widgets
- **`ProductGrid.jsx` & `ProductCard.jsx`**: Mobile 2 cột `gap-3 sm:gap-5 lg:gap-6`, card padding `p-3 sm:p-5`, badge `top-2.5 left-2.5` / `right-2.5`, font tiêu đề `text-sm sm:text-[17px]`, sao đánh giá `text-sm sm:text-lg`, giá `text-sm sm:text-[17px]`, và gỡ `console.log("ProductCard:", product)` gây spam console (thấy rõ trong ảnh screenshot của user!).
- **`ProductTopFilters.jsx`**: Hàng Search + Sort `flex-col xs:flex-row sm:flex-row`, ô tìm kiếm full-width trên mobile, modal bộ lọc `max-h-[88dvh]` để cuộn thoải mái trên mobile.
- **`ProductDetail.jsx`**:
  - Container padding `px-4 sm:px-6 md:px-12 py-5 md:py-8`.
  - Khung ảnh chính `h-[320px] sm:h-[420px] md:h-[500px]`, đồng thời bổ sung dải thumbnail cuộn ngang (`flex md:hidden gap-2.5 overflow-x-auto pb-1`) ngay dưới ảnh chính để người dùng mobile chạm chuyển ảnh dễ dàng.
  - Cụm nút số lượng + Thêm vào giỏ hàng + Mua ngay: trên `< sm` xếp hàng 1 là bộ đếm số lượng + Mua ngay (hoặc 2 nút full-width cân đối) để không bị vỡ khi chữ nút dài.
  - Cam kết dịch vụ 3 cột: `grid-cols-1 sm:grid-cols-3` hoặc `gap-2` gọn không bị ép chữ xuống 3 dòng.
- **`CartPage.jsx`**: Trên `< sm`, hiển thị Ảnh + Tên/Variant ở hàng trên, và Bộ đếm số lượng + Thành tiền ở một hàng cân đối phía dưới; trên `>= lg` giữ nguyên sticky summary.
- **`OrderPage.jsx`**: Giữ `<table>` cho `hidden md:block`, bổ sung danh sách Card (`md:hidden space-y-3.5`) hiển thị đầy đủ Mã đơn, Ngày đặt, Tổng tiền, Badge trạng thái, Timer đếm ngược, link Viết đánh giá và các nút Xem chi tiết / Hủy / Trả hàng.
- **`Profile.jsx`**: Tinh chỉnh container `mt-20 sm:mt-28 mb-12 sm:mb-20 px-4 sm:px-10 pt-20 sm:pt-24`, kích thước avatar `w-24 h-24 sm:w-32 sm:h-32 -top-12 sm:-top-16` và khoảng cách nút Đăng xuất ở góc phải không chạm tiêu đề trên màn hình 360px.
- **`AiChatBox.jsx`**: Dùng `bottom-4 right-4 sm:bottom-5 sm:right-5` và khung mở `h-[520px] max-h-[78dvh] w-[calc(100vw-2rem)] sm:w-[380px]` để tương thích chiều cao thanh địa chỉ & bàn phím mobile.

## Verification Plan

1. Chạy `npm --prefix velaro-frontend run build` kiểm tra biên dịch Vite/Tailwind không lỗi (exit code `0`).
2. Kiểm tra trực quan (hoặc bằng trình duyệt Chrome DevTools / Playwright nếu chạy dev server) ở các viewport:
   - Mobile: `375x812`
   - Split-screen / Tablet: `768x900`, `860x900`, `1024x900`
   - Desktop: `1440x900`
   Xác nhận:
   - Không có `horizontal overflow` (`scrollWidth <= innerWidth`).
   - Nút **Trang chủ**, **Sản phẩm**, **Tìm kiếm**, **Giỏ hàng**, **Theme toggle**, **Tài khoản / Đăng nhập-Đăng ký** hiển thị và thao tác được ở tất cả các breakpoint.
