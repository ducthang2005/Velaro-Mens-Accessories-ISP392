# Tasks: Cleanup Unused Source Code & Assets

- [x] [T001] [US1] Xóa 4 file Java không sử dụng tại Backend (`CreateShipmentRequest.java`, `ShipmentFeeRequest.java`, `DeliveryChannel.java`, `DeliveryStatus.java`)
- [x] [T002] [US2] Xóa 13 file JS/JSX thừa (cùng thư mục rỗng `src/api/`, `src/components/support/`) và cập nhật barrel `velaro-frontend/src/components/shipment/index.jsx`
- [x] [T003] [US3] Xóa 13 file ảnh không sử dụng trong `velaro-frontend/src/assets/images/` (~12.7 MB) và thư mục rỗng `node_modules/` ở root
- [x] [T004] [VERIFY] Chạy kiểm chứng `mvnw test-compile`, `mvnw test`, `npm run lint`, `vitest`, `vite build` và đánh dấu `[x]`
