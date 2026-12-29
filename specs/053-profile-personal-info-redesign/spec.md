# Feature Specification: Thiết kế lại UI trang thông tin cá nhân

**Feature Branch**: `053-profile-personal-info-redesign`  
**Created**: 2026-12-28  
**Status**: Draft (Awaiting Review Gate)  
**Input**: User request: *"sửa lại UI frontend chỗ hiển thị thông tin cá nhân cho đẹp đẹp chuẩn hiện đại tí nhé"* (kèm ảnh màn hình `/customer/profile`).

## Problem Observed from Current UI

1. **Avatar bị cắt đầu**: Ảnh đại diện dùng `absolute -top-12 sm:-top-16` nên bị thanh Navbar sticky (`72px`) che/cắt phần đầu ảnh; ảnh chân dung thiếu `object-top`.
2. **Bố cục 1 cột thiếu hiện đại**: Quá nhiều khoảng trống thừa ở hai bên và giữa các phần, tiêu đề `"HỒ SƠ CỦA TÔI"` chung chung thay vì tôn vinh tên khách hàng, nút `"Đăng xuất"` đặt trơ trọi góc phải.
3. **Khu vực `ProfileView` đơn điệu**: 4 trường dữ liệu hiển thị text trần không có icon, nền hay phân cấp thị giác; ngày sinh hiển thị nguyên chuỗi ISO `YYYY-MM-DD` (VD: `2005-04-11` thay vì `11/04/2005`); nút `Chỉnh sửa thông tin` và liên kết gạch chân `Đổi mật khẩu` chưa đồng bộ với phong cách luxury gold/ivory & dark mode của Velaro.
4. **Form chỉnh sửa & đổi mật khẩu chưa đồng bộ**: `ProfileEditForm` và `ChangePasswordForm` dùng input viền dưới và nút khác phong cách so với `NotificationPreferencesPanel`; `ProfileEditForm` dùng `grid-cols-2` dễ chật trên màn hình nhỏ.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Bố cục 2 cột hiện đại & avatar hiển thị trọn vẹn (Priority: P1)

Là khách hàng (Buyer), tôi muốn trang `/customer/profile` có bố cục 2 cột hiện đại, gọn gàng và avatar hiển thị trọn vẹn khuôn mặt không bị Navbar che khuất.

**Why this priority**: Sửa trực tiếp lỗi thị giác nghiêm trọng nhất (cắt đầu avatar) và nâng cấp trải nghiệm tổng thể ngay khi mở trang hồ sơ.

**Independent Test**: Mở `/customer/profile` trên cả desktop (`>= 1024px`) và mobile (`< 640px`), xác nhận avatar nằm gọn bên trong thẻ Sidebar, không bị Navbar che; thử tải lên ảnh đại diện mới và thấy trạng thái loading.

**Acceptance Scenarios**:

1. **Given** người dùng đã đăng nhập và vào `/customer/profile`, **When** trang hiển thị trên desktop, **Then** Sidebar (avatar, tên, email, badge `Thành viên Velaro`, menu 3 tab, nút `Đăng xuất`) nằm bên trái (sticky) và nội dung chính nằm bên phải, avatar không bị Navbar cắt.
2. **Given** người dùng nhấn nút biểu tượng `Camera` trên avatar để đổi ảnh, **When** đang tải ảnh lên server, **Then** nút upload hiển thị trạng thái loading/disabled để tránh bấm lặp.
3. **Given** người dùng mở trang trên mobile, **When** thu hẹp màn hình, **Then** bố cục tự động xếp dọc gọn gàng, thanh tab dễ thao tác không tràn khung.

---

### User Story 2 - Hiển thị Thông tin cá nhân rõ ràng & khu vực Bảo mật tách biệt (Priority: P1)

Là khách hàng, tôi muốn xem đầy đủ thông tin cá nhân dưới dạng các ô thông tin có icon, nhãn rõ ràng, ngày sinh định dạng Việt Nam (`DD/MM/YYYY`), và khu vực `Bảo mật tài khoản` tách biệt cho thao tác `Đổi mật khẩu`.

**Why this priority**: Đáp ứng trực tiếp yêu cầu *"chỗ hiển thị thông tin cá nhân cho đẹp đẹp chuẩn hiện đại"*.

**Independent Test**: Vào tab **Thông tin cá nhân**, xác nhận 5 trường (`Họ và tên`, `Số điện thoại`, `Giới tính`, `Ngày sinh` `DD/MM/YYYY`, `Địa chỉ email` kèm badge `Email đăng nhập`) hiển thị rõ ràng, nút `Chỉnh sửa` mở form sửa, nút `Đổi mật khẩu` mở form đổi mật khẩu.

**Acceptance Scenarios**:

1. **Given** `profile.dateOfBirth` là `2005-04-11`, **When** hiển thị trong `ProfileView`, **Then** người dùng thấy `11/04/2005`.
2. **Given** một trường thông tin chưa có dữ liệu, **When** hiển thị, **Then** hiện chữ `Chưa cập nhật` với màu nhạt (`text-textMuted`) dễ phân biệt.
3. **Given** người dùng xem khu vực bên dưới thông tin cá nhân, **When** cần đổi mật khẩu, **Then** có thẻ `Bảo mật tài khoản` gọn gàng chứa nút `Đổi mật khẩu`.

---

### User Story 3 - Đồng bộ hóa UI cho form Chỉnh sửa và Đổi mật khẩu (Priority: P2)

Là khách hàng, khi nhấn `Chỉnh sửa` hoặc `Đổi mật khẩu`, tôi muốn form có cùng ngôn ngữ thiết kế (input bo góc, focus ring vàng gold, responsive chuẩn) trong khi giữ nguyên toàn bộ logic validate và xác thực OTP.

**Why this priority**: Đảm bảo trải nghiệm xuyên suốt, không bị đứt gãy thẩm mỹ khi chuyển từ màn xem sang màn sửa.

**Independent Test**: Nhấn `Chỉnh sửa`, kiểm tra validation, lưu thông tin thành công; nhấn `Đổi mật khẩu`, kiểm tra validation, mở OTP modal và xác nhận giao diện đồng bộ ở cả Light Mode & Dark Mode.

**Acceptance Scenarios**:

1. **Given** người dùng mở `ProfileEditForm` trên mobile, **When** xem các trường `Số điện thoại` và `Giới tính`, **Then** tự xếp 1 cột gọn gàng không bị bóp hẹp.
2. **Given** người dùng mở `ChangePasswordForm` và modal OTP, **When** bật/tắt Dark Mode, **Then** màu nền, viền, chữ và nút vẫn đạt độ tương phản tốt.

---

### Edge Cases

- Khách hàng chưa cập nhật tên (`fullName` rỗng): Sidebar hiển thị fallback `'Khách hàng Velaro'`, `ProfileView` hiển thị `'Chưa cập nhật'`.
- Khách hàng chưa có `avatarUrl`: hiển thị chữ cái đầu email căn giữa trong khung tròn màu trung tính.
- `dateOfBirth` sai định dạng hoặc rỗng: helper format trả về nguyên giá trị hợp lệ hoặc `'Chưa cập nhật'`, không ném lỗi runtime.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sửa triệt để lỗi cắt đầu avatar bằng cách đưa avatar vào trong thẻ Sidebar (bỏ `-top-*`), dùng `object-cover object-top`, vòng viền `ring-accentGold/35`, nút `Camera` (lucide-react) kèm trạng thái loading khi upload.
- **FR-002**: Áp dụng bố cục responsive `max-w-5xl` 2 cột (`lg:grid-cols-12`: 4 cột Sidebar sticky `lg:top-24`, 8 cột Main Content); mobile xếp dọc với thanh tab cuộn ngang/lưới gọn.
- **FR-003**: `ProfileView.jsx` hiển thị 5 thông tin (`fullName`, `phone`, `gender`, `dateOfBirth` định dạng `DD/MM/YYYY`, `email` full-width kèm badge `Email đăng nhập`) dạng card-tile nhẹ (`bg-secondary/40 border-borderColor/80`), kèm khu vực `Bảo mật tài khoản` riêng với nút `Đổi mật khẩu`.
- **FR-004**: `ProfileEditForm.jsx` và `ChangePasswordForm.jsx` dùng input bo góc `rounded-xl`, nút CTA vàng `bg-accentGold text-black` đồng bộ với `NotificationPreferencesPanel.jsx`, giữ nguyên mọi validation, `profileService` API và OTP modal; dọn import/hàm thừa (`useAuth` thừa trong `ProfileView.jsx`, `handleAvatarUpload` thừa trong `ProfileEditForm.jsx`).
- **FR-005**: Tương thích đầy đủ cả Light Mode & Dark Mode thông qua CSS tokens của Velaro (`bg-primary`, `bg-secondary`, `bg-tertiary`, `text-textPrimary`, `text-textSecondary`, `text-textMuted`, `border-borderColor`, `accentGold`).
- **FR-006**: Tuân thủ quy tắc Typography tiếng Việt (No Orphan Words): `text-balance` cho tiêu đề, `text-pretty` cho mô tả ngắn, `whitespace-nowrap` cho badge/tab/CTA, nối từ ghép cuối câu bằng `\u00A0` / `&nbsp;`.

### Key Entities / Files

- `velaro-frontend/src/pages/customer/Profile.jsx`: Trang khung hồ sơ khách hàng.
- `velaro-frontend/src/components/profile/ProfileView.jsx`: Màn hiển thị thông tin cá nhân.
- `velaro-frontend/src/components/profile/ProfileEditForm.jsx`: Form chỉnh sửa hồ sơ.
- `velaro-frontend/src/components/auth/ChangePasswordForm.jsx`: Form đổi mật khẩu + modal OTP.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Avatar hiển thị trọn vẹn ở mọi kích thước màn hình, không bị Navbar che khuất.
- **SC-002**: Toàn bộ 3 tab (`Thông tin cá nhân`, `Sổ địa chỉ`, `Thông báo`), chỉnh sửa hồ sơ, upload avatar, đổi mật khẩu + OTP và đăng xuất hoạt động không lỗi hồi quy.
- **SC-003**: Giao diện cân đối cả Light & Dark mode, ngày sinh hiển thị `DD/MM/YYYY`, không rớt chữ đơn tiếng Việt.
- **SC-004**: `npm run build` trong `velaro-frontend` PASS không lỗi.
