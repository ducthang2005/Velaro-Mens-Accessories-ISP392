# Plan 007 — Sửa Lỗi Tự Động Điền Địa Chỉ Mặc Định Từ Sổ Địa Chỉ & Profile

**Feature**: 007-fix-default-address-autofill  
**Updated**: 2026-11-23  
**Tech Stack**: React 19 · `vn-admin-2025.json` · `addressService.js` · `shipmentService.js`

---

## 1. Kiến Trúc Khắc Phục & Auto-Heal

```
[Chuỗi địa chỉ thô hoặc bản ghi lỗi trong localStorage]
   ("Chùa Lam Sơn Tịnh Độ, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam"
    hoặc mergedProvince = { id: "p_custom", name: "Tỉnh " })
         │
         ▼
[shipmentService.parseAddressString(rawText)]  ── (dùng vn-admin-2025.json)
   ├─ Cắt ", Việt Nam" ở cuối (kể cả phần bị lặp ", Tỉnh , Việt Nam")
   ├─ Match Tỉnh/TP cuối chuỗi -> mergedProvince = { id: "75", name: "Tỉnh Đồng Nai" }
   ├─ Match Phường/Xã trong Tỉnh -> ward = { code: "25326", WardName: "Phường Bình Long", DistrictID, WardCode }
   └─ Phần còn lại -> detailAddress = "Chùa Lam Sơn Tịnh Độ"
         │
         ▼
[addressService.healAddresses(email)]
   └─ Tự động sửa & lưu lại bản ghi sạch vào localStorage
         │
         ▼
[CheckoutPage.jsx & AddressBook.jsx]
   └─ Đổ đúng Tỉnh/TP, Phường/Xã, Địa chỉ chi tiết, Preview sạch & tính phí GHN
```

---

## 2. Chi Tiết Thay Đổi Theo Từng File

### 2.1 `velaro-frontend/src/services/shipmentService.js`
1. **Bảo vệ `getWardsByMergedProvince(mergedProvince)`**:
   - Trước khi so sánh tên tỉnh, loại bỏ tiền tố `"tinh "` / `"thanh pho "` khỏi `normTargetName` (hoặc kiểm tra `strippedTargetName.length >= 2`) để chuỗi lỗi `"Tỉnh "` không bao giờ khớp vào `Tỉnh An Giang`.
2. **Thêm helper `parseAddressString(rawAddress)`**:
   - Đọc `loadAdmin2025Dataset()`.
   - Tách theo dấu `,`, loại bỏ các đoạn rác ở cuối (`Việt Nam`, `VNM`, `"Tỉnh"`, `"Thành phố"`, chuỗi rỗng).
   - Quét từ cuối lên:
     - Tìm `ProvinceEntry` khớp với `name` / `shortName` / `oldProvinces` → loại bỏ phần tử đó.
     - Nếu tìm được tỉnh, quét tiếp 1–2 phần tử cuối để tìm `WardEntry` trong tỉnh đó (khớp `name` hoặc `oldUnits`) → loại bỏ phần tử đó (nếu kèm tên quận/huyện cũ dư thừa cũng bỏ gọn).
   - Phần còn lại ghép thành `detailAddress` sạch.
   - Trả về `{ mergedProvince, ward, detailAddress }` (nếu không tách được tỉnh/phường thì trả về `null`).

### 2.2 `velaro-frontend/src/services/addressService.js`
1. **Sửa `upgradeAddressRecord(addr)`**:
   - Không bao giờ gán `name: "Tỉnh "` khi `oldProvName` rỗng. Nếu không có tỉnh hợp lệ thì giữ `mergedProvince: addr.mergedProvince?.id && addr.mergedProvince.id !== "p_custom" ? addr.mergedProvince : null`.
   - Làm sạch trường hợp `detailAddress` bị lặp sẵn `, Phường..., Tỉnh..., Việt Nam` trước khi ghép `formatTwoTierAddress`.
2. **Thêm `healAddresses(email, fallbackProfile)`**:
   - Đọc danh sách từ `getAddresses(email)`.
   - Nếu danh sách rỗng và `fallbackProfile?.address` có dữ liệu → tạo bản ghi mặc định và phân tách ngay bằng `shipmentService.parseAddressString(fallbackProfile.address)`.
   - Với mọi bản ghi đang bị lỗi (`!a.mergedProvince || a.mergedProvince.id === "p_custom" || (a.mergedProvince.name || "").trim() === "Tỉnh" || !a.ward?.WardName || (a.newAddressText || "").includes(", Tỉnh ,")`):
     - Tự động gọi `shipmentService.parseAddressString(a.newAddressText || a.fullAddressText || a.detailAddress || a.address)` để khôi phục đầy đủ `mergedProvince`, `ward`, `detailAddress`, `newAddressText`, `fullAddressText` và ghi đè lại vào `localStorage`.

### 2.3 `velaro-frontend/src/components/profile/AddressBook.jsx`
1. Trong `loadAddresses()`:
   - Gọi `await addressService.healAddresses(userEmail, profile)` để bất kỳ địa chỉ nào (kể cả địa chỉ khởi tạo từ `profile.address` hay bản ghi cũ bị lỗi) đều được phục hồi sạch sẽ ngay khi mở Sổ địa chỉ.
2. Trong `openEditModal(addr)`:
   - Chỉ đối chiếu `oldUnits.some(...includes(normW))` khi `normW` khác rỗng (`if (normW)`), tránh khớp nhầm vào phường đầu tiên (`Xã An Biên`).

### 2.4 `velaro-frontend/src/pages/customer/CheckoutPage.jsx`
1. Trong `useEffect` `fetchData()`:
   - Gọi `const addresses = await addressService.healAddresses(user.email, user)` thay cho `getAddresses` thuần, đảm bảo cả bản ghi cũ bị lỗi lẫn trường hợp khách chưa mở `AddressBook` bao giờ đều có `defaultAddr` chuẩn 2 cấp để sổ sẵn ngay khi vào Checkout.
2. Trong `applyAddressToCheckout(addr, customAmount)`:
   - Nếu `addr` chưa có `ward?.WardName` hoặc `mergedProvince?.id === "p_custom"`, tự gọi `shipmentService.parseAddressString(...)` làm lớp bảo vệ thứ 2.
   - Kiểm tra `if (normW)` trước khi chạy `.includes(normW)` ở dòng tìm `matchedW` để không bao giờ chọn nhầm phường đầu tiên khi `normW === ""`.

---

## 3. Cổng Xác Minh (Verification Gates)

- `npm --prefix velaro-frontend run build` kết thúc với exit code `0`.
- Kiểm thử thực tế trên `http://localhost:3000/customer/checkout` và tab **Sổ địa chỉ**:
  - Bản ghi lỗi `"Chùa Lam Sơn Tịnh Độ, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam, Tỉnh , Việt Nam"` tự động phục hồi thành `Tỉnh Đồng Nai` / `Phường Bình Long` / `Chùa Lam Sơn Tịnh Độ`.
  - Khi mở Checkout, `Tỉnh/Thành phố`, `Phường/Xã`, `Địa chỉ chi tiết` và `Phí vận chuyển` tự động sổ sẵn đúng địa chỉ mặc định (chuẩn Ảnh 3).
