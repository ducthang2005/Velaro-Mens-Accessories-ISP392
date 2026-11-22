# Tasks 005 — Nâng Cấp Giao Diện AI Chatbot Chuẩn Luxury Boutique & Gợi Ý Câu Hỏi Nhanh

**Feature**: 005-luxury-chatbot-ui  
**Updated**: 2026-11-22  
**Status**: Implemented (Pending Visual Check)

---

## Phase 1 — Thiết Kế Luxury UI & Tokens Đồng Bộ (`US-01`)

- [x] [T001] [US-01] Cập nhật import icon từ `lucide-react` (`Sparkles`, `Send`, `X`, `Headset`, `ArrowRight`, `Briefcase`, `Gift`, `Crown`, `Watch`, `Package`, `ShieldCheck`, `ChevronUp`, `ChevronDown`) vào `velaro-frontend/src/components/ai/AiChatBox.jsx`.
- [x] [T002] [US-01] Tái thiết kế khung chat chính (`w-[calc(100vw-2rem)] sm:w-[380px] h-[560px] max-h-[82vh] rounded-2xl border border-borderColor bg-primary shadow-[0_20px_60px_rgba(0,0,0,0.22)]`) và Header luxury (`bg-[#181613]`, monogram `V`, chấm online, font serif `font-luxury`, nút `"Gặp nhân viên"` viền vàng, nút đóng `X`).
- [x] [T003] [US-01] Nâng cấp `MessageBubble` hỗ trợ Light/Dark theme theo token hệ thống (`bg-primary`, `bg-secondary`, `border-borderColor`, `text-textPrimary`, `accentGold`), nhãn *"Velaro AI"* và hiệu ứng typing 3 chấm nhịp nhàng khi `loading = true`.
- [x] [T004] [US-01] Nâng cấp `ProductCard` và `ComboCard` theo phong cách Luxury Boutique: bỏ viền/badge màu tím, chuyển sang viền và badge vàng đồng `accentGold`, cải thiện bố cục ảnh, thương hiệu, giá và nút xem chi tiết.
- [x] [T005] [US-01] Tinh chỉnh ô nhập liệu & nút Gửi bằng `accentGold`, đồng thời thiết kế lại nút mở chat (Floating Launcher) dạng **Luxury Concierge Pill** viền vàng ánh kim, huy hiệu tròn gradient vàng đồng (`Sparkles`), chấm online tinh gọn và nhãn *"Velaro AI · Tư vấn ngay"*.

---

## Phase 2 — Bộ Câu Gợi Ý Nhanh (`US-02`)

- [x] [T006] [US-02] Khai báo danh sách `QUICK_SUGGESTIONS` (6 gợi ý thực tế: phụ kiện công sở dưới 1 triệu, quà tặng sinh nhật cho nam, thắt lưng & ví da bò, combo ưu đãi, phối đồ dự tiệc, đồng hồ & kính mát).
- [x] [T007] [US-02] Mở rộng `sendMessage(customText)` nhận chuỗi tùy chọn từ chip gợi ý để click là gửi ngay lập tức tới `/api/ai/chat`, đồng thời giữ nguyên tương thích khi nhấn Enter hoặc bấm nút Gửi.
- [x] [T008] [US-02] Render khối **"Gợi ý dành cho bạn"** khi mới mở hội thoại (`messages.length === 1`) và thanh gợi ý nhanh cuộn ngang thu gọn/mở rộng phía trên ô nhập liệu khi đang trò chuyện.

---

## Phase 3 — Verification

- [x] [T009] [Verify] Chạy `npm --prefix velaro-frontend run build` đảm bảo exit code `0`, không có lỗi bundling hay cảnh báo undefined.
- [ ] [T010] [Verify] Kiểm tra trực quan giao diện chatbot trên cả Light Mode & Dark Mode và bấm thử chip gợi ý nhanh để xác nhận AI trả lời kèm `ProductCard` / `ComboCard`.
