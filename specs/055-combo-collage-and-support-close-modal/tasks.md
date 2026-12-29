# Tasks: Ảnh ghép Bento Collage cho Combo & Modal đóng yêu cầu hỗ trợ

**Input**: Design documents from `specs/055-combo-collage-and-support-close-modal/`  
**Prerequisites**: `spec.md`, `plan.md`

- [x] [T001] [US1] Cập nhật Backend (`Combo.java`, `ComboItemRepository.java`, `ComboServiceImpl.java`) để nạp danh sách ảnh sản phẩm `itemImages` cho từng combo bằng truy vấn batch (không N+1).
- [x] [T002] [US1] Tạo component `velaro-frontend/src/components/common/ComboCollageImage.jsx` ghép ảnh sản phẩm theo bố cục Bento hiện đại (1/2/3/4+ món) và tích hợp vào `ComboSection.jsx`, `ComboPage.jsx`, `ComboDetail.jsx` (kèm sửa đọc ảnh chuỗi từ `/api/products/{id}/images`).
- [x] [T003] [US2] Nâng cấp `ConfirmModal.jsx` và cập nhật `MySupportTickets.jsx`: hiển thị nút `Kết thúc & đóng yêu cầu` rõ ràng dễ thấy, thay `window.confirm(...)` bằng `ConfirmModal` căn giữa màn hình và thay các `alert(...)` bằng `toast`.
- [x] [T004] [US1] Chạy kiểm tra build Backend (`mvnw.cmd test-compile`) và Frontend (`npm run build`), sau đó khởi động lại Backend để nạp `itemImages` mới.
