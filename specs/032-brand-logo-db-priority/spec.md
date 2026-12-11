# Feature Specification: Prioritize Database Brand Logo Across Buyer & Manager Views

**Feature Branch**: `032-brand-logo-db-priority`  
**Created**: 2026-12-11  
**Status**: Draft  
**Scope**: Frontend-only (`velaro-frontend/src/components/common/BrandLogo.jsx`, `velaro-frontend/src/components/manager/BrandTable.jsx`)

## Problem Statement

Hiện tại màn hình Manager (`BrandTable.jsx`) ưu tiên hiển thị `brand.logoUrl` từ Database, trong khi màn hình Buyer (`ProductTopFilters.jsx` ➔ `BrandLogo.jsx`) lại ưu tiên hiển thị SVG hardcode theo tên thương hiệu và bỏ qua `logoUrl` từ Database cho 12 thương hiệu phổ biến. Điều này dẫn đến:
1. Logo thương hiệu giữa trang Quản lý và trang Mua hàng bị lệch nhau.
2. Khi Manager cập nhật hoặc thay đổi logo mới cho thương hiệu (VD: Gucci, Lacoste, Fossil...), trang Buyer không phản ánh thay đổi đó.

## User Stories

### US1 — Đồng bộ nguồn hiển thị logo từ Database là nguồn chính (Priority: P1)
Là Manager & Buyer, tôi muốn mọi nơi hiển thị logo thương hiệu (cả bảng Quản lý Thương hiệu và thanh lọc/bộ lọc trang Sản phẩm) đều **ưu tiên hiển thị `serverLogoUrl` lấy từ Database** trước.

### US2 — Tự động Fallback về SVG Vector khi chưa có logo hoặc ảnh lỗi (Priority: P1)
Là Manager & Buyer, khi một thương hiệu chưa được upload logo (`logoUrl` rỗng/null, là URL placeholder, hoặc ảnh tải lỗi 404), hệ thống phải **tự động chuyển sang logo SVG vector sắc nét** (hoặc ký tự đầu tên thương hiệu nếu không nằm trong danh sách 12 hãng) thay vì hiển thị ảnh vỡ hay khoảng trống.

## Functional Requirements

- **FR-001**: Cập nhật `BrandLogo.jsx` để kiểm tra `serverLogoUrl` hợp lệ (`http`/`https` hoặc path ảnh hợp lệ, không chứa `placeholder`) **trước** danh sách SVG hardcode.
- **FR-002**: Xử lý lỗi tải ảnh `onError` bằng state theo URL (`failedUrl === serverLogoUrl`, không dùng `setState` trong `useEffect`) để tự động fallback mượt mà sang SVG tương ứng nếu ảnh DB bị hỏng/404.
- **FR-003**: Chuẩn hóa `BrandTable.jsx` dùng chung `<BrandLogo brandName={brand.brandName} serverLogoUrl={brand.logoUrl} />` với khung `object-contain` gọn gàng (không cắt mất chữ logo ngang như `object-cover rounded-full` trước đây), loại bỏ logic `BrandLogoCell` trùng lặp.
- **FR-004**: Giữ nguyên Backend (`BrandServiceImpl.updateBrand` đã hỗ trợ lưu `logoUrl` mới hoặc `null` khi gỡ ảnh, xóa ảnh cũ trên Cloudflare R2 và tự động `@CacheEvict("brands")`).

## Success Criteria

- **SC-001**: Trang Manager (`BrandTable`) và trang Buyer (`ProductTopFilters`) hiển thị **đồng nhất 100%** cùng một logo cho mọi thương hiệu.
- **SC-002**: Khi Manager upload logo mới hoặc bấm `"Gỡ ảnh"` trong `BrandModal`, trang Buyer ngay lập tức phản ánh logo mới (hoặc fallback về SVG sắc nét nếu đã gỡ ảnh) sau khi fetch lại danh sách brand.
- **SC-003**: `npm --prefix velaro-frontend run lint` (`0 errors`), `npm --prefix velaro-frontend test` (pass 100%), và `npm --prefix velaro-frontend run build` thành công.
