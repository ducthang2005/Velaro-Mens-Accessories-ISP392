# Implementation Plan: Ảnh ghép Bento Collage cho Combo & Modal đóng yêu cầu hỗ trợ

**Branch**: `055-combo-collage-and-support-close-modal` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Giải quyết gọn cả 2 vấn đề theo **Ponytail mode** (0 DB migration, 0 dependency mới, không phát sinh N+1 query):
1. **Backend** trả kèm `itemImages` (mảng URL ảnh các sản phẩm thuộc từng combo) bằng batch query; **Frontend** tạo component `ComboCollageImage.jsx` ghép ảnh Bento hiện đại (1/2/3/4+ món) dùng làm ảnh primary cho `ComboSection`, `ComboPage` và `ComboDetail`.
2. Nâng cấp `ConfirmModal.jsx` + nút `Kết thúc & đóng yêu cầu` trong `MySupportTickets.jsx` để hiển thị rõ nét, hỏi xác nhận bằng modal căn giữa màn hình và thay toàn bộ `window.alert` / `window.confirm` bằng `toast` & `ConfirmModal`.

## Technical Context

- **Backend**: Spring Boot 3.3.5, JPA (`velaro-backend/velaro-backend`)
- **Frontend**: React 19, Vite 8, Tailwind CSS v4, `lucide-react`, `react-toastify` (`velaro-frontend`)

## Design Changes

### 1. Backend (3 files)
1. **`Combo.java`**: Thêm `@Transient private List<String> itemImages;`.
2. **`ComboItemRepository.java`**: Thêm `List<ComboItem> findByCombo_ComboIdIn(List<Integer> comboIds);`.
3. **`ComboServiceImpl.java`**: Inject `ProductImageRepository`; thêm helper `populateItemImages(List<Combo> combos)`:
   - Truy vấn batch toàn bộ `ComboItem` theo `comboIds`.
   - Truy vấn batch toàn bộ `ProductImage` theo `productIds` (`findByProductProductIdIn`).
   - Với mỗi sản phẩm, ưu tiên ảnh `isThumbnail = true`, fallback ảnh đầu tiên hoặc `product.imageUrl`.
   - Gọi trong `getAllCombos()`, `getActiveCombos()`, và `getComboById()`.

### 2. Frontend (6 files)
1. **`velaro-frontend/src/components/common/ComboCollageImage.jsx`** *(mới)*:
   - Props: `{ images = [], fallbackImage, alt = "", className = "" }`.
   - Loại bỏ URL rỗng/trùng.
   - Bố cục Bento:
     - 0 ảnh → hiển thị `fallbackImage` (full).
     - 1 ảnh → full 1 ảnh.
     - 2 ảnh → 2 cột đối xứng 50/50 (`grid-cols-2 gap-[2px]`).
     - 3 ảnh → Bento 12 cột (`col-span-7` ảnh lớn bên trái + `col-span-5` gồm 2 ảnh nhỏ xếp chồng bên phải).
     - 4+ ảnh → lưới 2×2 (`grid-cols-2 grid-rows-2 gap-[2px]`), ô thứ 4 hiện overlay `+N` nếu `unique.length > 4`.
   - Hiệu ứng hover zoom nhẹ mượt mà từng ô (`group-hover:scale-105`), lớp phủ gradient tối nhẹ phía trên giúp badge `Tiết kiệm %` & `Set phối sẵn` luôn dễ đọc.
2. **`ComboSection.jsx`** (Trang chủ): Thay thẻ `<img>` đơn bằng `<ComboCollageImage images={combo.itemImages} fallbackImage={comboImage} alt={combo.comboName} />`.
3. **`ComboPage.jsx`** (`/combos`): Tương tự `ComboSection.jsx`.
4. **`ComboDetail.jsx`** (`/combos/:slug`):
   - Sửa lỗi đọc mảng URL chuỗi từ `productService.getImages(productId)` (hỗ trợ cả string lẫn object `{ imageUrl, isThumbnail }`).
   - Đặt slot đầu tiên trong gallery là sentinel `"__COLLAGE__"` hiển thị `<ComboCollageImage>` ở khung xem chính và bản thu nhỏ ở cột thumbnail đầu tiên; click vào ảnh sản phẩm khác vẫn xem & zoom ảnh đơn bình thường.
5. **`ConfirmModal.jsx`**:
   - Nâng cấp sang `rounded-2xl bg-primary border border-borderColor shadow-2xl`, hỗ trợ đóng khi bấm nền mờ backdrop, `confirmVariant` (`"danger"` mặc định hoặc `"gold"`), `disabled`/`loading`, Typography tiếng Việt (`text-balance`, `text-pretty`, `whitespace-nowrap`).
6. **`MySupportTickets.jsx`**:
   - Nâng cấp nút `Kết thúc & đóng yêu cầu` thành button rõ nét có icon, viền và nền mềm tông rose (dễ nhận biết ở cả Light & Dark Mode).
   - Thay `window.confirm(...)` trong `closeTicket()` bằng state `showCloseConfirm` + `<ConfirmModal>` căn giữa màn hình.
   - Thay các `alert(...)` còn sót bằng `toast.error(...)` / `toast.success(...)`.

### 3. Live Backend Note
Sau khi sửa Java, cần khởi động lại tiến trình Backend Spring Boot đang chạy trên cổng `8080` để API `/api/combos` trả `itemImages`.

## Non-Goals (Ponytail Discipline)
- Không đổi DB schema, không thêm Flyway migration.
- Không thêm dependency mới.
- Không tự render ảnh ghép bằng canvas/upload file lên R2 (giữ linh hoạt theo thời gian thực khi sản phẩm/ảnh thay đổi).
