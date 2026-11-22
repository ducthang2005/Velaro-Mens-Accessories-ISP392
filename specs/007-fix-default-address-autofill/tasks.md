# Tasks 007 — Sửa Lỗi Tự Động Điền Địa Chỉ Mặc Định Từ Sổ Địa Chỉ & Profile

**Feature**: 007-fix-default-address-autofill  
**Updated**: 2026-11-23  
**Status**: Implemented (Pending Visual Check)

---

## Phase 1 — Phân Tách Chuỗi Địa Chỉ & Chặn Lỗi Khớp Rỗng (`US-01`)

- [x] [T001] [US-01] Trong `velaro-frontend/src/services/shipmentService.js`, sửa `getWardsByMergedProvince` không cho phép chuỗi rỗng/`"Tỉnh"` khớp vào tên tỉnh (`Tỉnh An Giang`) và bổ sung hàm `parseAddressString(rawAddress)` sử dụng `vn-admin-2025.json` để tách chính xác `mergedProvince`, `ward`, `detailAddress`.
- [x] [T002] [US-01] Trong `velaro-frontend/src/services/addressService.js`, sửa `upgradeAddressRecord` không tạo `name: "Tỉnh "` khi thiếu tỉnh và thêm hàm `healAddresses(email, fallbackProfile)` để tự động phục hồi các bản ghi lỗi trong `localStorage` hoặc tạo từ `fallbackProfile.address`.

---

## Phase 2 — Tích Hợp Auto-Heal Vào `AddressBook` & `CheckoutPage` (`US-01`)

- [x] [T003] [US-01] Cập nhật `loadAddresses` và `openEditModal` trong `velaro-frontend/src/components/profile/AddressBook.jsx`: dùng `addressService.healAddresses(userEmail, profile)` và thêm guard `if (normW)` trước khi dùng `.includes(normW)`.
- [x] [T004] [US-01] Cập nhật `fetchData` và `applyAddressToCheckout` trong `velaro-frontend/src/pages/customer/CheckoutPage.jsx`: dùng `addressService.healAddresses(user.email, user)` để luôn sổ sẵn địa chỉ mặc định chuẩn 2 cấp (kể cả khi bản ghi trước đó bị lỗi hoặc chưa mở `AddressBook`), đồng thời thêm guard `if (normW)` trước `.includes(normW)`.

---

## Phase 3 — Verification

- [x] [T005] [Verify] Chạy `npm --prefix velaro-frontend run build` đảm bảo exit code `0`.
- [ ] [T006] [Verify] Kiểm tra trực quan trên `CheckoutPage` & `AddressBook`: bản ghi lỗi `"Chùa Lam Sơn Tịnh Độ, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam, Tỉnh , Việt Nam"` tự động phục hồi và sổ sẵn đúng `Tỉnh Đồng Nai` / `Phường Bình Long` / `Chùa Lam Sơn Tịnh Độ`.
