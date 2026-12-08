# Tasks: Tối ưu Navbar khi chia đôi màn hình & Giao diện Responsive Mobile

**Input**: Design documents from `/specs/015-responsive-navbar-mobile-ui/`
**Prerequisites**: `plan.md`, `spec.md`

---

## Phase 1: Setup & Layout Foundation

- [x] [T001] Rà soát breakpoints và layout gốc trong `velaro-frontend/src/layouts/MainLayout.jsx` (`min-h-[calc(100vh-72px)]`) và `velaro-frontend/src/components/layout/Footer.jsx` để đảm bảo không tạo khoảng trống dư hoặc tràn ngang trên mobile.

---

## Phase 2: User Story 1 — Navbar Đầy Đủ Ở Split-Screen (`768px–1023px`) & Mobile (`< 768px`) (Priority: P1)

- [x] [T002] [US1] Cập nhật `velaro-frontend/src/components/layout/Navbar.jsx`: loại bỏ vùng chết `768px–1023px` bằng cách hiển thị `<nav>` chính (`Trang chủ`, `Sản phẩm` + MegaMenu) từ `md:flex` với khoảng cách thích ứng (`gap-5 lg:gap-8 xl:gap-10`), giữ MegaMenu không tràn mép màn hình (`w-[min(500px,calc(100vw-2rem))]`) và hỗ trợ mở/đóng mượt khi click/hover.
- [x] [T003] [US1] Thêm nút tìm kiếm gọn (`md:flex xl:hidden`) trong `Navbar.jsx` kích hoạt thanh `SearchBar` ngay dưới header cho dải màn hình `768px–1279px` (split-screen & laptop nhỏ), đồng thời tinh chỉnh kích thước logo và Right Controls để không tràn dòng ở `768px`.
- [x] [T004] [US1] Nâng cấp Mobile Header & Mobile Navigation Drawer (`< md`) trong `Navbar.jsx`: hiển thị icon **Giỏ hàng** (kèm badge số lượng) và nút **Tìm kiếm nhanh** cạnh nút Hamburger trên top bar; bổ sung nút **Chuyển giao diện Sáng/Tối** và nút **Đăng xuất** (khi đã đăng nhập) vào Mobile Drawer, giữ nguyên logic tài khoản `013` và Guest Auth `014`.

---

## Phase 3: User Story 2 — Tối ưu Responsive Trang Chủ trên Mobile & Split-Screen (Priority: P2)

- [x] [T005] [P] [US2] Tối ưu `velaro-frontend/src/pages/public/HomePage.jsx` và `velaro-frontend/src/components/home/HeroSection.jsx`: bỏ thẻ `<main>` lồng nhau, thu gọn khoảng cách dọc giữa các section trên mobile (`space-y-12 md:space-y-20 lg:space-y-24`), tối ưu kích thước chữ và chiều cao ảnh Hero trên mobile & `md`.
- [x] [T006] [P] [US2] Tối ưu `velaro-frontend/src/components/home/BenefitsStrip.jsx`, `FeaturedProduct.jsx`, `CategorySection.jsx` và `ComboSection.jsx`: chuẩn hóa padding/grid responsive trên `< sm` & `md`, đồng bộ negative margin của `ComboSection` với `HomePage` để không tràn ngang.
- [x] [T007] [P] [US2] Tối ưu `velaro-frontend/src/components/home/BrandStory.jsx`, `CraftsmanshipShowcase.jsx` và `ContactSection.jsx`: loại bỏ padding ngang lặp 3 lớp ở `BrandStory`, thu gọn chiều cao thẻ đối tác trên mobile (`h-28 sm:h-40 lg:h-52`) và tăng độ rõ logo trên thiết bị cảm ứng (`opacity-75 md:opacity-40`); tinh chỉnh stepper & form liên hệ trên mobile.

---

## Phase 4: User Story 3 — Tối ưu Trải Nghiệm Mua Sắm Mobile (Sản phẩm, Chi tiết, Giỏ hàng, Đơn hàng, Hồ sơ, AI Chat) (Priority: P3)

- [x] [T008] [P] [US3] Tối ưu `velaro-frontend/src/components/product/ProductGrid.jsx`, `ProductCard.jsx` và `ProductTopFilters.jsx`: điều chỉnh lưới 2 cột mobile (`gap-3 sm:gap-5`), padding/typography thẻ gọn hơn trên màn hình 360px–390px, bỏ `console.log` thừa trong `ProductCard.jsx`, và đảm bảo modal bộ lọc vừa khít viewport mobile.
- [x] [T009] [P] [US3] Tối ưu `velaro-frontend/src/pages/public/ProductDetail.jsx`: tinh chỉnh chiều cao khung ảnh chính trên mobile (`h-[320px] sm:h-[420px] md:h-[500px]`), bổ sung dải thumbnail cuộn ngang cho `< md` để chọn ảnh trên điện thoại, và cân đối cụm nút Số lượng / Thêm vào giỏ / Mua ngay cùng dải cam kết dịch vụ.
- [x] [T010] [P] [US3] Tối ưu `velaro-frontend/src/pages/public/CartPage.jsx`, `velaro-frontend/src/pages/customer/OrderPage.jsx`, `velaro-frontend/src/pages/customer/Profile.jsx` và `velaro-frontend/src/components/ai/AiChatBox.jsx`: gọn bố cục item giỏ hàng trên `< sm`, bổ sung card layout `< md` cho danh sách đơn hàng (`OrderPage`), căn chỉnh avatar/nút đăng xuất trên `Profile`, và dùng `max-h-[78dvh]` cho khung `AiChatBox` trên mobile.

---

## Phase 5: Verification & Quality Gate

- [x] [T011] Chạy `npm --prefix velaro-frontend run build` xác minh không có lỗi bundling/cú pháp (exit code `0`) và kiểm tra đối chiếu hiển thị responsive tại các breakpoint `375px`, `768px`, `1024px`, `1440px`.
