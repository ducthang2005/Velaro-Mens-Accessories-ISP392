# Tasks: Prioritize Database Brand Logo Across Buyer & Manager Views

- [x] [T001] [US1/US2] Cập nhật `velaro-frontend/src/components/common/BrandLogo.jsx`: ưu tiên `serverLogoUrl` hợp lệ từ DB trước, tự động fallback về SVG vector khi rỗng/placeholder/`onError` (dùng `failedUrl` state)
- [x] [T002] [US1] Chuẩn hóa `velaro-frontend/src/components/manager/BrandTable.jsx` dùng chung `<BrandLogo />` với khung `object-contain` và bỏ `BrandLogoCell` trùng lặp
- [x] [T003] [VERIFY] Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build` và đánh dấu `[x]`
