# Feature Specification: Responsive Mobile Card Views & Unified Luxury UI Across All 11 Manager Tabs

**Feature Branch**: `042-manager-all-tabs-responsive-ui`  
**Created**: 2026-12-16  
**Status**: Draft (Pending Review Gate)  
**Scope**: Frontend-only (`velaro-frontend/src/pages/manager/*`, `velaro-frontend/src/components/manager/*`) — Giữ nguyên toàn bộ logic nghiệp vụ, API và phân trang hiện có.

---

## 1. Problem Statement

Qua kiểm tra thực tế trên viewport điện thoại (`iPhone 16 Pro Max · 440px`) và rà soát toàn bộ 11 tab quản lý nghiệp vụ bên thanh điều hướng Manager (`Đơn hàng`, `Trả hàng / Hoàn tiền`, `Vận chuyển`, `Sản phẩm`, `Danh mục`, `Combo / Bộ sưu tập`, `Thương hiệu`, `Kho hàng`, `Khách hàng`, `Voucher`, `Chiến dịch thông báo`), giao diện hiện tại gặp 4 vấn đề lớn trên Mobile & Tablet:

1. **Bảng bị ép nát & chồng chữ trên Mobile/Tablet**: 9/11 trang đang dùng `<table className="w-full table-fixed">` không có `min-w-[...]`, nhồi toàn bộ 5–10 cột vào ~360px chiều rộng khiến mã đơn gãy 3 dòng, badge trạng thái bẹp dọc, nhãn phương thức thanh toán đè lên cột Tổng tiền và số tiền bị cắt mép.
2. **Thiếu giao diện Mobile Card View**: Chưa có chế độ thẻ trực quan dành riêng cho màn hình `< 768px` (`md:hidden`) ở bất kỳ trang quản lý nào trong 11 tab.
3. **Panel chi tiết bị kẹt ngang (`flex gap-4` + `w-80`)**: Tại `OrderList` và `ReturnManagement`, khung chi tiết mở ngay bên cạnh bảng trên cùng một hàng flex, khiến trên mobile/tablet bảng bị co hẹp hoặc đẩy khung chi tiết tràn ra ngoài.
4. **Thanh công cụ & nút CTA chưa đồng bộ Light/Dark Luxury**: Nhiều trang vẫn giữ nút `bg-white text-black shadow-lg` bị nhạt/chìm trên nền card trắng ở Light mode; thanh tìm kiếm + filter của `ReturnManagement` xếp ngang cố định gây chật chội trên mobile; `VoucherManagePage` đặt `max-w-6xl mx-auto` lệch lề so với Shell mới; padding `p-6` quá dày trên màn hình nhỏ.

---

## 2. User Stories & Priorities

### US1 — Mobile Card View & Responsive Detail Drawers for Sales Operations Tabs (`Đơn hàng`, `Trả hàng / Hoàn tiền`, `Vận chuyển`) (Priority: P1)
Là **Manager**, tôi muốn khi mở các tab bán hàng (`Đơn hàng`, `Trả hàng / Hoàn tiền`, `Vận chuyển`) trên điện thoại hoặc tablet, mỗi đơn hàng / yêu cầu hoàn trả / vận đơn hiển thị gọn gàng dạng **Card dễ đọc** và panel chi tiết mở thành **Sheet/Modal trượt tiện thao tác** thay vì ép bảng và panel cạnh nhau.

**Acceptance Criteria**:
- Trên `< md` (`< 768px`), hiển thị danh sách Card (`md:hidden`) rõ ràng: dòng đầu gồm Mã đơn + Badge trạng thái (`whitespace-nowrap`), phần thân hiển thị ngày đặt / lý do / mã GHN / phương thức thanh toán / tổng tiền theo lưới 2 cột cân đối.
- Trên `< lg` (`< 1024px`), khi bấm vào đơn hàng (`OrderList`) hoặc yêu cầu hoàn trả (`ReturnManagement`), chi tiết mở dưới dạng modal/drawer nổi (`fixed inset-0 z-40`) có nút đóng rõ ràng và cuộn mượt bên trong; trên `>= lg` giữ nguyên panel phải sticky gọn gàng.
- Trên `>= md`, bảng dữ liệu đặt trong vùng cuộn ngang an toàn với `min-w-[680px]`–`min-w-[720px]` và `whitespace-nowrap` cho badge, ngày, tiền tệ.

---

### US2 — Mobile Card View & Unified Luxury Controls for Catalog & Inventory Tabs (`Sản phẩm`, `Danh mục`, `Combo / Bộ sưu tập`, `Thương hiệu`, `Kho hàng`) (Priority: P1)
Là **Manager**, tôi muốn cả 5 tab danh mục & kho hàng hiển thị rõ nét trên điện thoại bằng Card trực quan, không cắt chữ, không tràn nút Sửa/Xóa/Nhập-Xuất kho.

**Acceptance Criteria**:
- Mỗi trang có **Mobile Card View (`md:hidden`)** hiển thị đầy đủ tên, ảnh/logo (nếu có), danh mục/thương hiệu/SKU/tồn kho/giá, badge trạng thái và cụm nút thao tác chạm thuận tiện (`min-h-[36px]`).
- Tablet/Desktop (`hidden md:block`) dùng bảng có `min-w-[...]` phù hợp (`640px`–`760px`) bên trong `overflow-x-auto`, không ép `table-fixed` làm gãy chữ badge hay đè cột.

---

### US3 — Mobile Card View & Responsive Layout for Customer & Marketing Tabs (`Khách hàng`, `Voucher`, `Chiến dịch thông báo`) (Priority: P1)
Là **Manager**, tôi muốn các tab `Khách hàng`, `Voucher` và `Chiến dịch thông báo` đọc được đầy đủ thông tin trên mobile mà không cần cuộn ngang khổ sở giữa 10 cột nhỏ xíu.

**Acceptance Criteria**:
- `CustomerList`, `VoucherManagePage` (gỡ `max-w-6xl mx-auto` để đồng bộ chiều rộng Shell) và `NotificationCampaignPage` đều có Mobile Card View (`md:hidden`) hiển thị đầy đủ thông tin cốt lõi, thanh tiến độ (chiến dịch) và nút Sửa/Xóa/Hủy.
- Bảng trên `>= md` có `min-w-[720px]`–`min-w-[980px]` sạch sẽ, không chồng chữ.

---

### US4 — Unified Luxury Header, Search Toolbar & Primary/Secondary CTA Buttons Across All 11 Tabs (Priority: P2)
Là **Manager**, tôi muốn toàn bộ 11 tab con đều dùng chung chuẩn thẩm mỹ Luxury Velaro hài hòa trên cả Light mode và Dark mode.

**Acceptance Criteria**:
- Chuẩn hóa padding `p-4 sm:p-6`, tiêu đề `text-xl sm:text-2xl`, ô tìm kiếm `w-full sm:max-w-sm`.
- Thay toàn bộ nút `bg-white text-black shadow-lg` sang nút chuẩn hệ thống token (`bg-textPrimary text-primary rounded-xl` cho nút tạo mới/CTA chính, `border border-borderColor bg-primary text-textPrimary hover:border-accentGold rounded-xl` cho nút phụ như `Làm mới` / `Nạp nhanh +20`).
- Bộ lọc tìm kiếm + filter status của `ReturnManagement` tự động xếp dọc trên mobile (`flex-col lg:flex-row`) và chip filter cuộn ngang mượt.

---

## 3. Functional Requirements

- **FR-001**: Nâng cấp responsive UI (Mobile Card View + Tablet-safe Table + Mobile Detail Sheet) cho nhóm Bán hàng: `OrderList.jsx`, `ReturnManagement.jsx`, `ShipmentPage.jsx`.
- **FR-002**: Nâng cấp responsive UI (Mobile Card View + Tablet-safe Table + Luxury CTA) cho nhóm Sản phẩm & Danh mục: `ProductList.jsx`, `CategoryList.jsx`, `ComboManagePage.jsx`.
- **FR-003**: Nâng cấp responsive UI (Mobile Card View + Tablet-safe Table + Luxury CTA) cho nhóm Thương hiệu & Kho: `BrandListPage.jsx`, `BrandTable.jsx`, `InventoryPage.jsx`.
- **FR-004**: Nâng cấp responsive UI (Mobile Card View + Tablet-safe Table + Luxury CTA) cho nhóm Khách hàng & Marketing: `CustomerList.jsx`, `VoucherManagePage.jsx`, `NotificationCampaignPage.jsx`.
- **FR-005**: Bảo toàn 100% logic gọi API, state, filter, modal, export CSV và `<ManagerPagination />` trên cả 11 trang.

---

## 4. Measurable Success Criteria

- **SC-001**: Toàn bộ 11/11 tab con Manager hiển thị rõ ràng, không vỡ chữ, không chồng đè cột, không tràn ngang trang ở viewport Mobile (`375px–440px`), Tablet (`768px–1024px`) và Desktop (`>= 1280px`).
- **SC-002**: Mọi nút CTA, badge trạng thái và thanh tìm kiếm trên cả 11 tab có độ tương phản sắc nét ở cả Light mode lẫn Dark mode.
- **SC-003**: Panel chi tiết của `OrderList` và `ReturnManagement` mở và thao tác được đầy đủ trên mobile (`< lg`) lẫn desktop (`>= lg`).
- **SC-004**: `npm --prefix velaro-frontend run lint` (`0 errors`), `npm --prefix velaro-frontend test`, và `npm --prefix velaro-frontend run build` thành công với exit code `0`.
