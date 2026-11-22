# Tasks 004 — Tinh Gọn Giao Diện Địa Chỉ, Gợi Ý Địa Chỉ Chi Tiết & Kiểm Tra Trùng Khớp Khu Vực

**Feature**: 004-address-ui-and-verification  
**Updated**: 2026-11-22  
**Status**: Implemented (Pending Manual Verification)

---

## Phase 1 — Setup & Dữ Liệu Hành Chính Backend

- [x] [T001] [Setup] Copy `velaro-frontend/public/data/vn-admin-2025.json` sang `velaro-backend/velaro-backend/src/main/resources/data/vn-admin-2025.json` để Backend sử dụng làm nguồn dữ liệu hành chính chuẩn 2 cấp.
- [x] [T002] [Setup] Khai báo endpoint `SHIPMENT_SUGGEST_ADDRESS: "/shipment/suggest-address"` và `SHIPMENT_VERIFY_ADDRESS: "/shipment/verify-address"` trong `velaro-frontend/src/constants/apiEndpoints.js`.

---

## Phase 2 — Backend Suggest & Verify Address APIs

- [x] [T003] [US-02][US-03] Tạo `AddressVerifyRequest.java` (gồm optional `magicKey`, `suggestedFullText`) trong `dto/request/` và `AddressVerifyResponse.java`, `AddressSuggestionResponse.java` trong `dto/response/`.
- [x] [T004] [US-02] Cài đặt ward centroid resolver (cache in-memory theo `wardCode`, tra cứu Nominatim ưu tiên + fallback `oldDistrictName`/`oldProvinceName`) và hàm `suggestAddresses(...)` (ArcGIS `suggest` + Photon fallback, parse `primaryText`/`secondaryText`/`detailAddress` sạch không lặp phường/tỉnh/postcode/VNM, gắn `inSelectedArea` và ưu tiên đúng phường lên đầu) trong `AddressVerificationService.java` và `AddressVerificationServiceImpl.java`.
- [x] [T005] [US-03] Cài đặt hàm `verifyAddress(...)` trong `AddressVerificationServiceImpl.java`: hỗ trợ fast path qua `magicKey` (ArcGIS `findAddressCandidates`) và kiến trúc 2 tầng (Layer 1 local administrative contradiction check + Layer 2 Nominatim/Photon fallback với Strict Token Relevance Filter ≥ 75% / ≥ 80%, chuẩn hóa tên đường dạng ngày tháng, in-memory TTL cache 24h, throttle ≥ 1.05s, timeout 4s, fail-open `SERVICE_UNAVAILABLE`).
- [x] [T006] [US-02][US-03] Bổ sung `@GetMapping("/suggest-address")` và `@PostMapping("/verify-address")` vào `ShipmentController.java`; mở quyền `permitAll()` tương ứng trong `SecurityConfig.java`.
- [x] [T007] [US-02][US-03] Viết unit test `AddressVerificationServiceImplTest.java` kiểm thử chuẩn hóa chuỗi/ngày tháng, parse & làm sạch chuỗi gợi ý, Layer 1 contradiction check và Strict Token Relevance Filter (bao gồm các case `258 Nguyễn Văn Quá`, `Đại học FPT`, `Chùa Lam Sơn Tịnh Độ`, `"123 Lê Lợi, Phường Bến Thành"`).

---

## Phase 3 — Frontend UI Cleanup, Detail Address Autocomplete & Mismatch Modal

- [x] [T008] [US-02][US-03] Thêm `suggestAddress(...)` (hỗ trợ `AbortSignal`) và `verifyAddress(...)` vào `velaro-frontend/src/services/shipmentService.js`; làm sạch `label` trong `getWardsByMergedProvince` không kèm chuỗi `"Gộp: ..."`.
- [x] [T009] [US-02] Tạo component tái sử dụng `velaro-frontend/src/components/shipment/AddressDetailInput.jsx` (chỉ gợi ý sau khi đã chọn Tỉnh/TP + Phường/Xã và gõ ≥ 2 ký tự, debounce 300ms, `AbortController`, nút xóa nhanh `X`, dropdown kiểu Shopee với tiêu đề *"Các địa điểm được đề xuất dựa trên địa chỉ bạn nhập vào"* + icon `MapPin`, hỗ trợ phím mũi tên/Enter/Esc, callback `onSelectSuggestion`).
- [x] [T010] [US-04] Tạo component tái sử dụng `velaro-frontend/src/components/shipment/AddressMismatchModal.jsx` hỗ trợ `MISMATCH` (giao diện chuẩn Ảnh 4 demo: *"Ui, địa điểm này không nằm trong khu vực bạn đã chọn"*, *"Địa điểm này:"*, *"Khu vực bạn đã chọn:"*, nút **`Đồng ý`** và nút phụ **`Đổi sang {detectedWard}`** khi có gợi ý hợp lệ) và `NOT_FOUND` (cảnh báo mềm **`Kiểm tra lại`** / **`Địa chỉ đúng, vẫn lưu`**).
- [x] [T011] [US-01] Tinh gọn `velaro-frontend/src/components/profile/AddressBook.jsx`: xóa đoạn mô tả sáp nhập 34 Tỉnh/Thành → 3.321 Phường/Xã ở header modal, rút gọn subtitle header Sổ địa chỉ thành *"Quản lý các địa chỉ nhận hàng của bạn."*, xóa toàn bộ khối badge `[Cũ]` ở danh sách địa chỉ & hộp preview, đổi nhãn `"Địa chỉ mới:"` → `"Địa chỉ:"`, và **bỏ hẳn dòng `"Gộp từ: ..."`** trong dropdown chọn Phường/Xã.
- [x] [T012] [US-02][US-04] Tích hợp `AddressDetailInput`, `verifyAddress` (lưu `suggestionMeta`, xóa meta khi sửa tay, kiểm tra ngay khi chọn gợi ý ngoài khu vực và kiểm tra đầy đủ khi bấm `Lưu địa chỉ`) và `AddressMismatchModal` (hỗ trợ 1-click đổi khu vực gợi ý và `onForceProceed`) vào `AddressBook.jsx`.
- [x] [T013] [US-01] Tinh gọn `velaro-frontend/src/pages/customer/CheckoutPage.jsx`: xóa toàn bộ khối badge `[Cũ]` tại hộp preview form Checkout chính, hộp preview modal Thêm địa chỉ mới, và danh sách sổ địa chỉ trong modal; đổi `"Địa chỉ mới:"` → `"Địa chỉ:"`; và **bỏ hẳn dòng `"Gộp từ: ..."`** trong cả 2 dropdown chọn Phường/Xã.
- [x] [T014] [US-02][US-04] Tích hợp `AddressDetailInput`, `verifyAddress` và `AddressMismatchModal` vào form Checkout chính (`handlePayment`) và modal Thêm địa chỉ mới (`handleSaveNewAddressFromCheckout`) trong `CheckoutPage.jsx` (tự tính lại phí ship GHN khi đổi khu vực gợi ý và ghi nhớ `verifiedAddressKey` tránh gọi lặp).

---

## Phase 4 — Verification & Quality Gates

- [x] [T015] [Verify] Chạy Backend verification: `mvn -f "velaro-backend/velaro-backend/pom.xml" test-compile` và chạy unit test `AddressVerificationServiceImplTest` đạt `BUILD SUCCESS`.
- [x] [T016] [Verify] Chạy Frontend verification: `npm --prefix velaro-frontend run build` đảm bảo exit code `0`, không có lỗi bundling.
- [ ] [T017] [Verify] Kiểm thử thủ công toàn bộ kịch bản thực tế: không còn dòng `[Cũ]`, không còn `"Gộp từ:"`, không còn mô tả 34 Tỉnh/Thành; gõ `"Chùa"` sau khi chọn `Phường An Hội Tây, Thành phố Hồ Chí Minh` hiện gợi ý đúng kiểu Shopee; chọn gợi ý/nhập địa chỉ ngoài phường bật popup Ảnh 4; `Chùa Lam Sơn Tịnh Độ` ở `Phường Bình Long, Tỉnh Đồng Nai` không bị báo nhầm Lâm Đồng; tính phí GHN và tạo đơn hoạt động bình thường.
