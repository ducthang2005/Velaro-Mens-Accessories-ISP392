# Implementation Plan: Modern Manager Product Create/Edit Modal UI

**Feature**: `030-manager-product-edit-modal-ui`
**Spec**: [spec.md](./spec.md)

## Design (Frontend-only)
1. **Tạo component tách riêng `velaro-frontend/src/components/manager/ProductFormModal.jsx`**:
   - Nhận state & handlers từ `ProductList.jsx` (`isOpen`, `editingId`, `form`, `setForm`, `formError`, `categories`, `brands`, `existingImages`, `thumbnailPreview`, `galleryPreviews`, `variants`, `submitting`, `onClose`, `onSubmit`, `onDeleteExistingImage`, `onThumbnailChange`, `onClearThumbnail`, `onGalleryChange`, `onRemoveNewGallery`, `onUpdateVariant`, `onAddVariantRow`, `onRemoveVariantRow`).
   - Overlay `fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6`, hỗ trợ nhấn `Escape` để đóng khi không đang `submitting`.
   - Shell `max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-primary border border-borderColor shadow-2xl`.
   - **Sticky Header** + **Scrollable Body** (`lg:grid-cols-12`: 7 cột Thông tin cơ bản + 5 cột Hình ảnh với dropzone upload & preview, phía dưới là Card Biến thể 12 cột có tiêu đề cột & hậu tố `₫`) + **Sticky Footer**.
2. **Cập nhật `velaro-frontend/src/pages/manager/ProductList.jsx`**:
   - Thay khối JSX modal cũ (dòng 440–651) bằng `<ProductFormModal ... />`.
   - Sửa tooltip nút xóa dòng 408 từ `"Xóa khách hàng"` thành `"Xóa sản phẩm"`.

## Verification
- `npm --prefix velaro-frontend run lint`
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`
