# Spec 005 — Nâng Cấp Giao Diện AI Chatbot Chuẩn Luxury Boutique & Gợi Ý Câu Hỏi Nhanh

**Feature ID**: 005-luxury-chatbot-ui  
**Created**: 2026-11-22  
**Status**: Draft (Pending Approval)  
**Target User**: Khách hàng (Customer) và khách vãng lai đang xem sản phẩm trên website Velaro Men's Accessories

---

## 1. Bối Cảnh & Mục Tiêu Nghiệp Vụ

1. **Đồng bộ nhận diện Luxury Boutique**:
   - Component `AiChatBox.jsx` hiện tại sử dụng bảng màu mặc định (`bg-white`, `bg-neutral-50`, `text-amber-500`, `border-l-purple-500`) thiếu tinh tế và không đồng nhất với hệ thống thiết kế thương hiệu Velaro (Warm Champagne `#fbf9f5` / `#f4efe7`, Charcoal `#181613` / `#25282b`, Accent Gold `#a77d45` / `#cca43b`, hỗ trợ Light/Dark theme qua CSS variables trong `index.css`, kết hợp font serif `font-luxury`).
2. **Bổ sung gợi ý câu hỏi nhanh (Common Quick-Reply Suggestions)**:
   - Khách hàng lần đầu mở khung chat thường chưa biết nên hỏi gì để AI tư vấn hiệu quả. Cần bổ sung bộ **chip gợi ý câu hỏi nhanh** (tư vấn theo ngân sách, dịp tặng quà, phối đồ công sở/dự tiệc, gợi ý combo ưu đãi, chọn kích cỡ/chất liệu da) giúp khách bấm 1 chạm để gửi ngay và khơi gợi nhu cầu mua sắm.

---

## 2. User Stories & Acceptance Criteria

### US-01 — Giao Diện Chatbot Chuẩn Luxury Boutique Velaro (Hỗ Trợ Light/Dark Theme)
> **As a** Customer, **I want** khung chat Velaro AI mang phong cách sang trọng, tinh tế đồng bộ với giao diện website Velaro, **so that** trải nghiệm tư vấn liền mạch và đẳng cấp như tại boutique.

**Acceptance Criteria:**
- [ ] **Header sang trọng**: Nền tối `#181613` (hoặc `bg-neutral-950`) với đường viền vàng mảnh `#a77d45`/30, hiển thị biểu tượng/monogram Velaro kèm badge trạng thái online, tiêu đề `font-luxury` *"Velaro Concierge"* (hoặc *"Tư vấn cùng Velaro AI"*), phụ đề nhỏ *"Chuyên viên tư vấn phụ kiện quý ông"*, nút *"Gặp nhân viên"* tinh gọn và nút đóng `X`.
- [ ] **Khung hội thoại & Bong bóng chat**:
  - Sử dụng token màu của hệ thống (`bg-primary`, `bg-secondary`, `border-borderColor`, `text-textPrimary`) để tương thích cả Light Mode (Warm Champagne `#fbf9f5`) và Dark Mode (`#111111`).
  - Tin nhắn của khách: nền tối sang trọng (`#1f1c18` ở Light Mode / `#cca43b` chữ đen ở Dark Mode), bo góc tinh tế.
  - Tin nhắn của AI: nền thẻ `bg-primary` viền `border-borderColor` mảnh, kèm avatar/icon nhỏ thương hiệu Velaro.
  - Hiệu ứng typing indicator 3 chấm nhịp nhàng thay cho text tĩnh đơn điệu khi `loading = true`.
- [ ] **Thẻ Sản Phẩm & Combo Gợi Ý (`ProductCard` & `ComboCard`)**:
  - Đồng bộ hoàn toàn theo phong cách luxury (bỏ viền tím `border-l-purple-500` và badge tím), thay bằng viền/nhãn vàng đồng `accentGold`, hiển thị ảnh, tên sản phẩm/combo, thương hiệu, giá nổi bật và nút *"Xem chi tiết →"* / *"Xem Combo →"* thanh lịch.
- [ ] **Khu vực nhập liệu & Nút mở chat**:
  - Ô nhập liệu bo tròn mềm mại, nút gửi nổi bật bằng `accentGold`, kích thước khung chat cân đối (`w-[calc(100vw-2rem)] sm:w-[380px] h-[560px] max-h-[82vh]`).
  - Nút mở chat (Floating Launcher) thiết kế dạng **Luxury Concierge Pill** (`rounded-full`) viền vàng ánh kim `accentGold/50`, bên trong có huy hiệu tròn gradient vàng đồng (`Sparkles` icon), chấm online tinh gọn và nhãn serif *"Velaro AI · Tư vấn ngay"* (trên desktop/tablet, thu gọn thành nút tròn trên mobile) kèm hiệu ứng ánh sáng lướt khi hover.

### US-02 — Gợi Ý Câu Hỏi Nhanh (Common Suggest Ideas) Cho Khách Hàng
> **As a** Customer, **I want** thấy các gợi ý câu hỏi phổ biến ngay trong khung chat để bấm chọn nhanh, **so that** tôi dễ dàng bắt đầu hội thoại và khám phá sản phẩm/combo phù hợp mà không cần gõ nhiều.

**Acceptance Criteria:**
- [ ] Hiển thị nhóm **gợi ý câu hỏi nhanh (Quick Suggestions)** ngay dưới lời chào ban đầu (khi chưa có nhiều tin nhắn hoặc luôn có nút thu gọn/mở rộng *"Gợi ý nhanh"* trên thanh nhập liệu để khách dùng lại bất cứ lúc nào).
- [ ] Bộ gợi ý đa dạng, bám sát danh mục phụ kiện nam & combo của Velaro (6–8 gợi ý có icon nhỏ):
  - *"Tư vấn phụ kiện công sở dưới 1 triệu"*
  - *"Gợi ý set quà tặng sinh nhật cho nam"*
  - *"Tìm thắt lưng & ví da bò thật"*
  - *"Xem các Combo đang có giá ưu đãi"*
  - *"Phối phụ kiện dự tiệc sang trọng"*
  - *"Tư vấn chọn đồng hồ / kính mát phù hợp"*
- [ ] Khi click vào một chip gợi ý: tự động gửi tin nhắn đó tới `POST /api/ai/chat` ngay lập tức (không chỉ điền vào ô text), đồng thời vô hiệu hóa khi AI đang trả lời (`loading = true`).
- [ ] Sau khi AI trả lời xong, vẫn hỗ trợ gợi ý tiếp theo (ví dụ các chip thu gọn dạng cuộn ngang phía trên ô nhập liệu) để khách tiếp tục đào sâu nhu cầu.

---

## 3. Non-Functional Requirements & Constraints

- **Giữ nguyên toàn bộ API contract**: Không thay đổi endpoint `/api/ai/chat`, `/api/ai/request-support`, `/api/products/preview`, `/api/combos/preview` hay logic parse `productIds` / `comboIds` ở Backend.
- **Responsive**: Hiển thị gọn gàng trên cả Desktop và Mobile (`w-[calc(100vw-2rem)] sm:w-[380px]`), không tràn viền màn hình.
- **Build Verification**: `npm --prefix velaro-frontend run build` phải kết thúc với exit code `0`.
