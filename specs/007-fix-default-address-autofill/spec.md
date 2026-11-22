# Spec 007 — Sửa Lỗi Tự Động Điền Địa Chỉ Mặc Định Từ Sổ Địa Chỉ & Profile

**Feature ID**: 007-fix-default-address-autofill  
**Created**: 2026-11-23  
**Status**: Draft (Pending Approval)  
**Target User**: Khách hàng (Customer) khi mở trang Thanh toán (`CheckoutPage`) hoặc Sổ địa chỉ (`AddressBook`)

---

## 1. Bối Cảnh & Nguyên Nhân Lỗi Đã Xác Định

Qua ảnh thực tế (Ảnh 1, 2, 3) và mã nguồn tại `addressService.js`, `AddressBook.jsx`, `CheckoutPage.jsx`, `shipmentService.js`:

1. **Tạo bản ghi lỗi từ `profile.address` khi Sổ địa chỉ rỗng**:
   - Khi `AddressBook.jsx` tạo bản ghi khởi tạo từ `profile.address` (chuỗi dạng `"Chùa Lam Sơn Tịnh Độ, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam"`), bản ghi không có `province`/`ward` object.
   - Hàm `upgradeAddressRecord()` trong `addressService.js` tạo `mergedProvince = { id: "p_custom", name: "Tỉnh " }` và `ward.WardName = ""`, rồi ghép thành chuỗi lặp `"..., Việt Nam, Tỉnh , Việt Nam"`.
2. **Khớp nhầm sang `"Tỉnh An Giang"` / `"Xã An Biên"` trên Checkout**:
   - Trong `shipmentService.js` (`getWardsByMergedProvince`), điều kiện `pName.includes(normTargetName)` với `normTargetName = "tinh"` khớp ngay vào tỉnh đầu tiên trong danh sách là `Tỉnh An Giang`.
   - Trong `CheckoutPage.jsx` (`applyAddressToCheckout`) và `AddressBook.jsx` (`openEditModal`), khi `normW = ""` (rỗng), biểu thức `(w.oldUnits || []).some(u => normalizeVN(u).includes(normW))` trả về `true` cho phần tử đầu tiên của tỉnh đó là **`Xã An Biên`**.
3. **Thiếu fallback từ `profile.address` khi `localStorage` của Checkout chưa có địa chỉ**:
   - Nếu khách chưa từng mở tab Sổ địa chỉ (chỉ mới có `profile.address` từ Backend), `CheckoutPage.jsx` cần tự phân tách `profile.address` thành đúng `mergedProvince`, `ward` và `detailAddress` để sổ sẵn như Ảnh 3.

---

## 2. User Stories & Acceptance Criteria

### US-01 — Tự Động Khôi Phục & Phân Tách Chuỗi Địa Chỉ Chuẩn Xác
> **As a** Customer, **I want** địa chỉ mặc định của tôi (kể cả địa chỉ đồng bộ từ `profile.address` hay bản ghi bị lỗi trước đó) tự động hiển thị đúng **Tỉnh/TP**, **Phường/Xã** và **Địa chỉ chi tiết** khi vào `CheckoutPage` hoặc `AddressBook`, **so that** tôi không phải chọn lại thủ công và không bị hiển thị sai sang `"Tỉnh"` / `"Xã An Biên"`.

**Acceptance Criteria:**
- [ ] Xây dựng hàm phân tách chuỗi địa chỉ (`parseFullAddressWithDataset` trong `addressService.js` / `shipmentService.js`) sử dụng `vn-admin-2025.json`:
  - Tách phần đuôi `Việt Nam`, đối chiếu tên Tỉnh/TP (mới & cũ) → gán đúng `mergedProvince` (`id`, `name`).
  - Đối chiếu tên Phường/Xã (mới & `oldUnits`) trong phạm vi Tỉnh/TP đó → gán đúng `ward` (`code`, `WardName`, `DistrictID`, `WardCode`).
  - Phần còn lại ở đầu giữ làm `detailAddress` sạch (không chứa lặp `, Phường..., Tỉnh..., Việt Nam`).
- [ ] **Tự động sửa (Auto-heal)** các bản ghi lỗi đã lưu trong `localStorage` (ví dụ `mergedProvince.id === "p_custom"`, `mergedProvince.name.trim() === "Tỉnh"`, `!ward.WardName`, hoặc `newAddressText` chứa `", Tỉnh ,"`).
- [ ] **Chặn lỗi khớp rỗng**:
  - `upgradeAddressRecord()` không bao giờ sinh ra `name: "Tỉnh "` khi không có tên tỉnh.
  - `CheckoutPage.jsx` và `AddressBook.jsx` phải kiểm tra `if (normW)` trước khi gọi `.includes(normW)`.
  - `shipmentService.js` (`getWardsByMergedProvince`) phải loại bỏ tiền tố `"tinh "` / `"thanh pho "` hoặc yêu cầu `normTargetName` hợp lệ trước khi so sánh `includes`.
- [ ] Khi vào `CheckoutPage.jsx`:
  - Nếu `defaultAddr` tồn tại trong `addressService` → tự động phục hồi (nếu lỗi) và đổ đầy đủ vào `Tỉnh/Thành phố`, `Phường/Xã`, `Địa chỉ chi tiết`, hộp Preview sạch sẽ và tự tính phí ship GHN chuẩn xác (giống Ảnh 3).
  - Nếu `localStorage` chưa có địa chỉ nhưng `user.address` có dữ liệu → tự parse và tạo/áp dụng địa chỉ mặc định chuẩn 2 cấp ngay trên Checkout.

---

## 3. Success Criteria

- Địa chỉ mặc định `"Chùa Lam Sơn Tịnh Độ, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam"` tự động hiển thị:
  - **Tỉnh / Thành phố**: `Tỉnh Đồng Nai`
  - **Phường / Xã**: `Phường Bình Long`
  - **Địa chỉ chi tiết**: `Chùa Lam Sơn Tịnh Độ`
  - **Preview**: `Chùa Lam Sơn Tịnh Độ, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam` (không lặp `, Tỉnh , Việt Nam`).
- Địa chỉ `"Hẻm 105/5 Đường Cầu Xây 2, Phường Tăng Nhơn Phú, Thành phố Hồ Chí Minh, Việt Nam"` sổ sẵn đúng `Thành phố Hồ Chí Minh` / `Phường Tăng Nhơn Phú` / `Hẻm 105/5 Đường Cầu Xây 2`.
- `npm --prefix velaro-frontend run build` kết thúc với exit code `0`.
