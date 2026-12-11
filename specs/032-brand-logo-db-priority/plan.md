# Implementation Plan: Prioritize Database Brand Logo Across Buyer & Manager Views

**Branch**: `032-brand-logo-db-priority` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Technical Context
- **Frontend**: `velaro-frontend/src/components/common/BrandLogo.jsx`, `velaro-frontend/src/components/manager/BrandTable.jsx`.
- **Backend**: Không cần chỉnh sửa (`BrandServiceImpl.updateBrand` đã hỗ trợ cập nhật trực tiếp `brand.setLogoUrl(request.getLogoUrl())` kể cả khi `null`, xóa file cũ trên Cloudflare R2 và evict `@CacheEvict("brands")`).

## Architecture Changes

1. **`velaro-frontend/src/components/common/BrandLogo.jsx`**:
   - Dùng `useState(null)` lưu `failedUrl` (thay vì `useEffect` reset state để đạt 0 cảnh báo React Compiler).
   - Kiểm tra hợp lệ `serverLogoUrl`: chuỗi không rỗng, khác `failedUrl`, không chứa `placeholder` (hỗ trợ cả URL `http(s)://` và đường dẫn tương đối `/...`).
   - Nếu hợp lệ: render `<img src={serverLogoUrl} alt={brandName} className={`${className} object-contain`} onError={() => setFailedUrl(serverLogoUrl)} />`.
   - Nếu không có hoặc `onError`: tiếp tục chạy xuống nhánh SVG vector của 12 thương hiệu (`gucci`, `louis-vuitton`, `chanel`, `christian-dior`, `hermes`, `burberry`, `prada`, `lacoste`, `timberland`, `fossil`, `lecos`, `velaro`), cuối cùng là badge chữ cái đầu.

2. **`velaro-frontend/src/components/manager/BrandTable.jsx`**:
   - Bỏ `BrandLogoCell` nội bộ (vốn có `object-cover rounded-full` cắt logo và `useEffect` `setState` gây cảnh báo).
   - Dùng trực tiếp `<BrandLogo brandName={brand.brandName} serverLogoUrl={brand.logoUrl} className="max-w-full max-h-full w-auto h-5 object-contain text-textPrimary" />` trong khung vuông bo góc gọn đẹp (`w-10 h-10 rounded-lg border border-borderColor bg-tertiary p-1.5 flex items-center justify-center overflow-hidden`).

## Verification Plan
- Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`.
- Kiểm tra trên trình duyệt: trang Manager Thương hiệu và trang Sản phẩm (Buyer) hiển thị đồng nhất; thử upload hoặc gỡ logo trong Manager để xác nhận đồng bộ.
