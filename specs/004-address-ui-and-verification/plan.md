# Plan 004 — Tinh Gọn Giao Diện Địa Chỉ, Gợi Ý Địa Chỉ Chi Tiết & Kiểm Tra Trùng Khớp Khu Vực

**Feature**: 004-address-ui-and-verification  
**Updated**: 2026-11-22  
**Tech Stack**: Spring Boot 3.3.5 (Java 17) · React 19 · Tailwind CSS · Axios · ArcGIS Suggest / OpenStreetMap Nominatim / Photon · `vn-admin-2025.json`

---

## 1. Kiến Trúc Tổng Thể (Architecture)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          FRONTEND (React 19 + Tailwind)                      │
│  AddressBook.jsx / CheckoutPage.jsx                                          │
│   ├─ UI Tinh gọn: Bỏ [Cũ], bỏ mô tả 34 Tỉnh/Thành, bỏ hẳn "Gộp từ: ..."      │
│   ├─ AddressDetailInput.jsx (gợi ý sau khi đã chọn Tỉnh/TP + Phường/Xã)      │
│   │    └─ Debounce 300ms + AbortController ──▶ GET /api/shipment/suggest-address
│   ├─ Lưu địa chỉ / Đặt hàng (hoặc chọn gợi ý) ─▶ POST /api/shipment/verify-address
│   └─ AddressMismatchModal.jsx (Popup cảnh báo chuẩn Ảnh 4 & Soft Warning)    │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     │ REST API (Axios)
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                       BACKEND (Spring Boot 3 / Java 17)                      │
│  ShipmentController                                                          │
│   ├─ GET  /api/shipment/suggest-address                                      │
│   │    └─ Ward Centroid Cache + ArcGIS Suggest (+ Photon fallback)           │
│   │       + Parse cleanDetailAddress + Gắn cờ inSelectedArea                 │
│   └─ POST /api/shipment/verify-address                                       │
│        ├─ Fast path (nếu có magicKey): ArcGIS findAddressCandidates          │
│        ├─ Layer 1 (0ms): Local Admin Contradiction Check (vn-admin-2025)     │
│        └─ Layer 2: Nominatim (+ Photon fallback) + Strict Token Filter       │
│                    + TTL Cache 24h + Throttle 1.05s + Fail-open              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Thiết Kế Backend (`velaro-backend/velaro-backend/`)

### 2.1 Dữ liệu hành chính nội bộ
- **File mới**: `src/main/resources/data/vn-admin-2025.json`
  - Sao chép từ `velaro-frontend/public/data/vn-admin-2025.json` (34 Tỉnh/Thành mới + 3.321 Phường/Xã/Đặc khu kèm `oldUnits`, `oldProvinces`, `DistrictID`, `WardCode`, `DistrictName`, `ProvinceName`).

### 2.2 DTOs (`dto/request` & `dto/response`)
- **`dto/request/AddressVerifyRequest.java`**:
  - `provinceId` (`String`)
  - `provinceName` (`String`)
  - `wardCode` (`String`)
  - `wardName` (`String`)
  - `detailAddress` (`String`)
  - `magicKey` (`String`, optional — truyền lên khi user chọn từ gợi ý để verify nhanh)
  - `suggestedFullText` (`String`, optional)
- **`dto/response/AddressVerifyResponse.java`**:
  - `status` (`String`): `MATCH` | `MISMATCH` | `NOT_FOUND` | `SERVICE_UNAVAILABLE`
  - `valid` (`boolean`)
  - `source` (`String`): `LOCAL_RULE` | `ARCGIS_MAGIC_KEY` | `NOMINATIM` | `PHOTON` | `NONE`
  - `selectedProvince` (`String`), `selectedWard` (`String`)
  - `detectedProvince` (`String`), `detectedProvinceId` (`String`)
  - `detectedWard` (`String`), `detectedWardCode` (`String`)
  - `matchedDisplayName` (`String`)
  - `lat` (`String`), `lon` (`String`)
  - `message` (`String`)
- **`dto/response/AddressSuggestionResponse.java`**:
  - `primaryText` (`String`, ví dụ: `"Chùa Linh Sơn Hải Hội"`)
  - `secondaryText` (`String`, ví dụ: `"13/81 Đường Số 44"`)
  - `detailAddress` (`String`, chuỗi sạch điền vào ô input, đã cắt bỏ Phường/Xã, Tỉnh/TP, mã bưu chính, `, VNM`)
  - `fullText` (`String`, chuỗi đầy đủ từ provider)
  - `magicKey` (`String`, khóa giải mã chi tiết khi người dùng chọn)
  - `inSelectedArea` (`boolean`, `true` nếu thuộc đúng Phường/Xã – Tỉnh/TP đã chọn)
  - `detectedWard` (`String`), `detectedWardCode` (`String`)
  - `detectedProvince` (`String`), `detectedProvinceId` (`String`)

### 2.3 Service 3 lớp (`service/AddressVerificationService.java` + `service/impl/AddressVerificationServiceImpl.java`)
1. **Khởi tạo chỉ mục (`@PostConstruct`)**:
   - Đọc `classpath:data/vn-admin-2025.json` bằng Jackson `ObjectMapper`.
   - Đánh chỉ mục 34 Tỉnh/Thành mới và 3.321 Phường/Xã mới kèm `oldUnits`, `oldProvinces`, `DistrictName`, `ProvinceName`.
2. **Chuẩn hóa chuỗi (`normalizeVN` & Date-Road Normalization)**:
   - Hạ chữ thường, bỏ dấu tiếng Việt (`NFD` + `đ -> d`), chuẩn hóa khoảng trắng.
   - Chuẩn hóa tên đường dạng ngày tháng hai chiều: `30/4` ↔ `30 thang 4`, `3/2` ↔ `3 thang 2`, `2/9` ↔ `2 thang 9`, `19/5` ↔ `19 thang 5`, `23/9` ↔ `23 thang 9`, `26/3` ↔ `26 thang 3`, v.v.
   - Tách **core tokens** của `detailAddress`: bỏ số nhà đầu chuỗi (`258`, `454 - 456`, `Lô E2a-7`, `13/81`) và tiền tố phổ thông (`duong`, `ngo`, `hem`, `khu pho`, `to`, `ap`, `thon`, `so nha`).
3. **Chức năng Gợi ý Địa chỉ Chi tiết (`suggestAddresses(query, provinceId, provinceName, wardCode, wardName)`)**:
   - **Bước 1 — Lấy tọa độ tâm `(lat, lon)` của Phường/Xã đã chọn**:
     - Cache lâu dài in-memory theo `wardCode`.
     - Tra cứu qua Nominatim `"{wardName}, {provinceName}, Việt Nam"` có kiểm tra khớp tên tỉnh/phường; nếu chưa có thì fallback `"{oldDistrictName}, {oldProvinceName}, Việt Nam"` (tránh lỗi nhầm tên như `Bình Long` ↔ `Long Bình` trên ArcGIS).
   - **Bước 2 — Gọi API gợi ý theo vị trí ưu tiên**:
     - Primary: **ArcGIS World Geocoder `suggest`** (`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest?text={q}&countryCode=VNM&location={lon},{lat}&maxSuggestions=8&f=json`, timeout `3000ms`, cache in-memory TTL `15 phút`).
     - Fallback: **Photon API** (`https://photon.komoot.io/api/?q={q}&lat={lat}&lon={lon}&limit=8`) nếu ArcGIS gặp lỗi/timeout.
   - **Bước 3 — Làm sạch & gắn cờ khu vực**:
     - Tách chuỗi gợi ý thành `primaryText`, `secondaryText` và `detailAddress` sạch (loại bỏ tên Phường/Xã, Quận/Huyện, Tỉnh/TP, mã bưu chính 5 chữ số, `VNM`/`Việt Nam` ở cuối chuỗi để không bị lặp khi ghép với dropdown).
     - Ánh xạ thành phần hành chính của gợi ý qua `vn-admin-2025.json` để xác định `detectedWard`, `detectedWardCode`, `detectedProvince`, `detectedProvinceId` và gắn `inSelectedArea = true/false`.
     - Sắp xếp các gợi ý `inSelectedArea == true` lên đầu danh sách, giới hạn tối đa 6 mục.
4. **Chức năng Xác minh Địa chỉ (`verifyAddress(AddressVerifyRequest)`)**:
   - **Fast path khi có `magicKey`**: Gọi ArcGIS `findAddressCandidates` theo `SingleLine` + `magicKey` (outFields `PlaceName,StAddr,Nbrhd,District,City,Subregion,Region,Match_addr`, timeout `3000ms`), ánh xạ kết quả về `vn-admin-2025.json` để kết luận `MATCH` hoặc `MISMATCH` tức thì (~150–250ms).
   - **Tầng 1 — Local Administrative Contradiction Check (0ms)**: Quét xem trong `detailAddress` có ghi tên Phường/Xã/Tỉnh rõ ràng thuộc khu vực khác không (có kiểm tra `oldUnits`/`oldProvinces` hợp lệ để không báo nhầm). Nếu mâu thuẫn → trả ngay `MISMATCH` (`source = "LOCAL_RULE"`).
   - **Tầng 2 — Nominatim + Fallback Photon với Strict Token Relevance Filter**:
     - Cache in-memory TTL `24 giờ` theo key `(provinceId|wardCode|normalizedDetail)`; khóa throttle `>= 1050ms` giữa các lần gọi Nominatim chưa cache; timeout `4000ms`; header `User-Agent: VelaroEcommerceApp/1.0 (+https://velaro-mens-accessories.vercel.app)`.
     - Query A kiểm tra trực tiếp trong khu vực đã chọn: `"{coreStreetOrPOI}, {selectedWard}, {selectedProvince}"`. Nếu có kết quả đạt Strict Token Relevance Filter và khớp khu vực → `MATCH` ngay.
     - Query B (nếu Query A không khớp trong phường): tìm trong Tỉnh/TP hoặc toàn Việt Nam để xác định khu vực thực tế (`MISMATCH`).
     - **Strict Token Relevance Filter**: Yêu cầu tỷ lệ khớp `>= 0.75` (`>= 0.80` khi có `>= 3` core tokens) trên tên địa điểm/tên đường chính của candidate để ngăn false positive (ví dụ `Chùa Lam Sơn Tịnh Độ` không bị nhận nhầm thành `Chùa Lam Sơn` ở Lâm Đồng, `Nguyễn Chí Thanh` không nhận nhầm sang `Nguyễn Trãi`).
     - **Xử lý tuyến đường dài**: Chỉ cần có ≥ 1 đoạn khớp nằm trong Phường/Xã & Tỉnh/TP đang chọn → trả về `MATCH`.
     - **Fail-open**: Nếu tất cả dịch vụ bản đồ ngoài timeout/lỗi → trả về `SERVICE_UNAVAILABLE` (`valid = true`) để không làm gián đoạn đặt hàng.

### 2.4 Controller & Security
- **`controller/ShipmentController.java`**:
  - Thêm `@GetMapping("/suggest-address")` nhận `@RequestParam` (`q`, `provinceId`, `provinceName`, `wardCode`, `wardName`).
  - Thêm `@PostMapping("/verify-address")` nhận `@RequestBody AddressVerifyRequest`.
- **`config/SecurityConfig.java`**:
  - Thêm `"/api/shipment/suggest-address"` vào khối `HttpMethod.GET ... permitAll()`.
  - Thêm `"/api/shipment/verify-address"` vào khối `HttpMethod.POST ... permitAll()`.

---

## 3. Thiết Kế Frontend (`velaro-frontend/`)

### 3.1 API Constants & Service
- **`src/constants/apiEndpoints.js`**:
  - Thêm `SHIPMENT_SUGGEST_ADDRESS: "/shipment/suggest-address"`
  - Thêm `SHIPMENT_VERIFY_ADDRESS: "/shipment/verify-address"`
- **`src/services/shipmentService.js`**:
  - Thêm `suggestAddress({ q, provinceId, provinceName, wardCode, wardName }, signal)` gọi `api.get(API_ENDPOINTS.SHIPMENT_SUGGEST_ADDRESS, { params, signal })`.
  - Thêm `verifyAddress(payload)` gọi `api.post(API_ENDPOINTS.SHIPMENT_VERIFY_ADDRESS, payload)`.
  - Trong `getWardsByMergedProvince`: làm sạch `label` không nối chuỗi `Gộp: ...` vào hiển thị (giữ `oldUnits`, `mergerDetails` trong `searchText` & object nội bộ cho tìm kiếm ngầm / GHN).

### 3.2 Component Nhập Địa Chỉ Chi Tiết Có Gợi Ý: `src/components/shipment/AddressDetailInput.jsx`
- **Props**: `{ value, onChange, onSelectSuggestion, selectedProvince, selectedWard, placeholder, className, disabled }`
- **Hành vi UI/UX (theo ảnh mẫu Shopee)**:
  - Ô input hiển thị icon xóa nhanh `X` ở góc phải khi `value` không rỗng.
  - Khi đã chọn đủ `selectedProvince` và `selectedWard`, gõ từ ≥ 2 ký tự (debounce `300ms`), gọi `shipmentService.suggestAddress(..., abortController.signal)`.
  - Dropdown gợi ý nổi bên dưới ô input:
    - Header nhỏ: *"Các địa điểm được đề xuất dựa trên địa chỉ bạn nhập vào"* (kèm trạng thái tải nhẹ khi đang fetch).
    - Mỗi dòng gợi ý có icon `MapPin`, **`primaryText` in đậm**, `secondaryText` cỡ chữ nhỏ nhạt hơn; nếu `!item.inSelectedArea && item.detectedWard` có badge nhỏ tinh tế ghi tên phường thực tế để minh bạch cho khách.
    - Hỗ trợ phím `ArrowDown`, `ArrowUp`, `Enter`, `Escape` và click ra ngoài để đóng dropdown.
  - Khi click chọn một item:
    - Gọi `onChange(item.detailAddress)` để điền chuỗi sạch.
    - Gọi `onSelectSuggestion(item)` để form cha lưu metadata (`magicKey`, `fullText`) **và kích hoạt kiểm tra hợp lệ khu vực ngay** (nếu ngoài khu vực sẽ bật ngay `AddressMismatchModal`).
  - Khi người dùng sửa text bằng bàn phím sau khi đã chọn gợi ý → form cha tự xóa metadata gợi ý cũ để đảm bảo lúc bấm Lưu/Đặt hàng sẽ chạy `verifyAddress` đầy đủ.

### 3.3 Component Cảnh Báo Không Khớp Khu Vực: `src/components/shipment/AddressMismatchModal.jsx`
- **Props**: `{ isOpen, result, detailAddress, onClose, onApplySuggestedArea, onForceProceed }`
- **Chế độ 1 — `status === "MISMATCH"` (Chuẩn Ảnh 4 Demo)**:
  - Tiêu đề: `Ui, địa điểm này không nằm trong khu vực bạn đã chọn`
  - Dòng 1: `Địa điểm này: {detectedWard}` *(kèm `, {detectedProvince}` nếu khác Tỉnh/TP)*
  - Dòng 2: `Khu vực bạn đã chọn: {selectedWard}` *(kèm `, {selectedProvince}` nếu khác Tỉnh/TP)*
  - Dòng 3: `Bạn hãy kiểm tra lại khu vực đã chọn hoặc địa chỉ chi tiết nhé!`
  - Nút chính: **`Đồng ý`** (đóng modal, giữ nguyên form để khách hàng chỉnh sửa).
  - Nút phụ tiện ích (chỉ hiện khi `detectedProvinceId` và `detectedWardCode` có trong `vn-admin-2025.json`): **`Đổi sang {detectedWard}`** (cập nhật tự động dropdown Tỉnh/TP + Phường/Xã).
- **Chế độ 2 — `status === "NOT_FOUND"` (Cảnh báo mềm cho hẻm nhỏ / địa danh địa phương)**:
  - Tiêu đề: `Chưa xác định được vị trí trên bản đồ`
  - Nội dung thông báo nhẹ nhàng: hệ thống chưa tìm thấy `"{detailAddress}"` trên bản đồ tại `{selectedWard}, {selectedProvince}`. Khuyên kiểm tra lại hoặc xác nhận nếu đây là hẻm nhỏ/địa điểm mới.
  - 2 nút: **`Kiểm tra lại`** (đóng modal) và **`Địa chỉ đúng, vẫn lưu`** (`onForceProceed`).

### 3.4 Tinh Gọn UI & Tích Hợp Đầy Đủ Tại `AddressBook.jsx` và `CheckoutPage.jsx`
- **`src/components/profile/AddressBook.jsx`**:
  - Dòng 256: Rút gọn subtitle header Sổ địa chỉ thành *"Quản lý các địa chỉ nhận hàng của bạn."*
  - Dòng 310–318: Xóa hoàn toàn khối badge `[Cũ]` ở từng thẻ địa chỉ.
  - Dòng 371–373: Xóa hoàn toàn đoạn mô tả sáp nhập 34 Tỉnh/Thành → 3.321 Phường/Xã dưới tiêu đề modal.
  - Dòng 462–466: **Bỏ hẳn dòng `"Gộp từ: {w.mergerDetails}"`** trong `formatOptionLabel` của dropdown Phường/Xã.
  - Dòng 502 & 512–523: Đổi `"Địa chỉ mới:"` → `"Địa chỉ:"` và xóa khối badge `[Cũ]` trong hộp preview.
  - Thay `<input>` địa chỉ chi tiết (dòng 484–490) bằng `<AddressDetailInput />`, lưu `suggestionMeta` (`magicKey`, `fullText`), kiểm tra hợp lệ khi chọn gợi ý và khi bấm `Lưu địa chỉ`, gắn `<AddressMismatchModal />` hỗ trợ 1-click đổi khu vực và `onForceProceed`.
- **`src/pages/customer/CheckoutPage.jsx`**:
  - Dòng 625–629 & 1064–1068: **Bỏ hẳn dòng `"Gộp từ: {w.mergerDetails}"`** trong `formatOptionLabel` của cả dropdown Phường/Xã trên form Checkout chính lẫn modal Thêm địa chỉ mới.
  - Dòng 664–675, 1111–1122, 1207–1214: Xóa toàn bộ khối `[Cũ]` ở hộp preview form chính, hộp preview modal Thêm địa chỉ mới và danh sách sổ địa chỉ; đổi `"Địa chỉ mới:"` → `"Địa chỉ:"` (dòng 1101).
  - Thay cả 2 ô nhập địa chỉ chi tiết (form chính dòng 644 và modal thêm địa chỉ dòng 1087–1092) bằng `<AddressDetailInput />`.
  - Tích hợp `verifyAddress` + `<AddressMismatchModal />` cho cả `handleSaveNewAddressFromCheckout()` và `handlePayment()` (cache key `verifiedAddressKey` để không gọi lặp khi khách không sửa địa chỉ, và tự tính lại phí ship GHN khi dùng nút đổi khu vực gợi ý).

---

## 4. Bảng Đối Chiếu Thay Đổi & Cổng Xác Minh

| Thành phần | Loại thay đổi | Mục đích |
|---|---|---|
| `velaro-backend/.../resources/data/vn-admin-2025.json` | Thêm mới | Dữ liệu 34 Tỉnh/TP & 3.321 Phường/Xã làm chuẩn đối chiếu Layer 1 & ánh xạ bản đồ |
| `AddressVerifyRequest.java`, `AddressVerifyResponse.java`, `AddressSuggestionResponse.java` | Thêm mới | Request/Response DTOs cho gợi ý & xác minh địa chỉ |
| `AddressVerificationService.java`, `AddressVerificationServiceImpl.java` | Thêm mới | Ward centroid cache, `suggestAddresses` (ArcGIS + Photon), `verifyAddress` (magicKey + Layer 1 + Layer 2 Nominatim/Photon + Strict Token Filter + Cache) |
| `ShipmentController.java`, `SecurityConfig.java` | Chỉnh sửa | Expose `GET /api/shipment/suggest-address` và `POST /api/shipment/verify-address` với `permitAll()` |
| `AddressVerificationServiceImplTest.java` | Thêm mới | Unit test cho chuẩn hóa chuỗi/ngày tháng, làm sạch chuỗi gợi ý, Layer 1 và Strict Token Relevance Filter |
| `apiEndpoints.js`, `shipmentService.js` | Chỉnh sửa | Khai báo & gọi `SHIPMENT_SUGGEST_ADDRESS`, `SHIPMENT_VERIFY_ADDRESS`; dọn label phường/xã |
| `AddressDetailInput.jsx` | Thêm mới | Ô nhập địa chỉ chi tiết tích hợp dropdown gợi ý kiểu Shopee + nút xóa nhanh `X` |
| `AddressMismatchModal.jsx` | Thêm mới | Popup cảnh báo sai khu vực chuẩn Ảnh 4 & cảnh báo mềm `NOT_FOUND` |
| `AddressBook.jsx`, `CheckoutPage.jsx` | Chỉnh sửa | Bỏ `[Cũ]`, bỏ mô tả 34 Tỉnh/Thành, bỏ hẳn `"Gộp từ:"`, tích hợp autocomplete + verify |

### Cổng Xác Minh Bắt Buộc (Verification Gates)
- **Backend Compile & Unit Tests**:
  - `mvn -f "velaro-backend/velaro-backend/pom.xml" test-compile` và chạy unit test `AddressVerificationServiceImplTest` kiểm chứng:
    1. Parse & làm sạch chuỗi gợi ý không lặp tên phường/tỉnh/mã bưu chính/VNM.
    2. `258 Nguyễn Văn Quá` + chọn `Phường An Hội Tây` → `MISMATCH` phát hiện `Phường Đông Hưng Thuận`.
    3. `Đại học FPT` + chọn `Phường Tăng Nhơn Phú` → `MATCH`.
    4. `Chùa Lam Sơn Tịnh Độ` + chọn `Phường Bình Long, Tỉnh Đồng Nai` → `NOT_FOUND` (không báo nhầm sang Lâm Đồng).
    5. `123 Lê Lợi, Phường Bến Thành` + chọn `Phường Tăng Nhơn Phú` → `MISMATCH` tức thì từ Layer 1.
- **Frontend Build**:
  - `npm --prefix velaro-frontend run build` kết thúc với exit code `0`.
