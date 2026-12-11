# Implementation Plan: Bottom-Right Toast Notification Placement & Compact Styling

**Feature**: `023-toast-position-and-styling`
**Spec**: [spec.md](./spec.md)

## Approach (Frontend-only)
1. **`velaro-frontend/src/App.jsx`**:
   - Đổi `position="top-right"` thành `position="bottom-right"` trên `<ToastContainer />`.
   - Bổ sung `limit={3}`, giữ `autoClose={3000}`, `newestOnTop`, `closeOnClick`, `pauseOnHover`.
   - Thêm `className="velaro-toast-container"` và `toastClassName="velaro-toast"` (hoặc dùng selector chuẩn `.Toastify__toast-container--bottom-right` trong `index.css` để áp dụng đồng nhất cho cả success/error/info/warning).
2. **`velaro-frontend/src/index.css`**:
   - Custom biến CSS và class của `react-toastify` theo design token hiện có (`--bg-primary`, `--border-color`, `--text-primary`, `--accent-gold`):
     - Container `.Toastify__toast-container--bottom-right`: đặt `bottom: 1.25rem; right: 1.25rem; width: auto; max-width: 340px; z-index: 9999;` (trên mobile `< 480px`: `left: auto; right: 0.75rem; bottom: 0.75rem; max-width: calc(100vw - 1.5rem);`).
     - Item `.Toastify__toast`: `min-width: 240px; max-width: 320px; min-height: 44px; padding: 10px 14px; border-radius: 12px; font-size: 13px; line-height: 1.4; font-family: var(--font-body); background: var(--bg-primary); color: var(--text-primary); border: 1px solid var(--border-color); box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);`.
     - Dark mode `.dark .Toastify__toast`: bóng đổ sâu hơn và nút đóng `.Toastify__close-button` đồng bộ `--text-muted` / `--text-primary`.
     - Thanh progress bar tinh tế (`height: 2.5px`).

## Verification
- Chạy `npm --prefix velaro-frontend run lint`, `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build`.
- Kiểm tra trực tiếp trên browser (Vite dev server đang chạy) ở trạng thái lưu tùy chọn thông báo trong Profile (cả Light & Dark mode) để xác nhận vị trí và kích thước thực tế.
