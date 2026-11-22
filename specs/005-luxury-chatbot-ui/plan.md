# Plan 005 — Nâng Cấp Giao Diện AI Chatbot Chuẩn Luxury Boutique & Gợi Ý Câu Hỏi Nhanh

**Feature**: 005-luxury-chatbot-ui  
**Updated**: 2026-11-22  
**Tech Stack**: React 19 · Tailwind CSS v4 (Velaro CSS Variables) · Lucide Icons · React Router v7

---

## 1. Kiến Trúc & Bố Cục Giao Diện (`AiChatBox.jsx`)

```
┌─────────────────────────────────────────────────┐
│ HEADER (#181613 + viền dưới accentGold/30)      │
│  [V] Velaro Concierge · Online                  │
│      Chuyên viên tư vấn phụ kiện quý ông        │
│                    [Gặp nhân viên]  [X]         │
├─────────────────────────────────────────────────┤
│ MESSAGES AREA (bg-secondary/50, custom scroll)  │
│  ┌───────────────────────────────────────────┐  │
│  │ [AI] Chào bạn! Mình là Velaro Concierge...│  │
│  └───────────────────────────────────────────┘  │
│  [Gợi ý bắt đầu - Grid/Wrap chips sang trọng]   │
│   ✦ Phụ kiện công sở dưới 1 triệu               │
│   ✦ Quà tặng sinh nhật sang trọng               │
│   ✦ Thắt lưng & ví da bò thật                   │
│   ✦ Xem Combo ưu đãi hiện có                    │
│                                                 │
│                            [User Bubble] ──────▶│
│  ┌───────────────────────────────────────────┐  │
│  │ [AI] Gợi ý trả lời + ProductCard/ComboCard│  │
│  └───────────────────────────────────────────┘  │
├─────────────────────────────────────────────────┤
│ QUICK SUGGEST BAR (cuộn ngang thu gọn được)     │
│  [💡 Gợi ý:] [Phối đồ dự tiệc] [Đồng hồ/Kính]  │
├─────────────────────────────────────────────────┤
│ INPUT BAR (bg-primary + border-borderColor)     │
│  [ Nhắn cho Velaro AI...             ]  [Gửi ➤] │
└─────────────────────────────────────────────────┘
```

---

## 2. Chi Tiết Thiết Kế Từng Thành Phần

### 2.1 Hệ thống màu sắc & Typography (Đồng bộ `index.css`)
- Sử dụng hoàn toàn các token của Velaro (`bg-primary`, `bg-secondary`, `bg-tertiary`, `border-borderColor`, `text-textPrimary`, `text-textSecondary`, `text-textMuted`, `text-accentGold`, `bg-accentGold`, `font-luxury`) để hỗ trợ mượt mà cả **Light Mode** (Warm Champagne `#fbf9f5`) và **Dark Mode** (`#111111`).
- Khung chat tổng thể: `w-[calc(100vw-2rem)] sm:w-[380px] h-[560px] max-h-[82vh] rounded-2xl border border-borderColor bg-primary shadow-[0_20px_60px_rgba(0,0,0,0.22)]`.

### 2.2 Header & Floating Launcher
- **Header**: Nền `bg-[#181613]` với viền dưới `border-b border-accentGold/30`:
  - Avatar monogram `V` nền `bg-accentGold/15 border border-accentGold/40 text-accentGold font-luxury` kèm chấm xanh online.
  - Tiêu đề `font-luxury text-sm font-semibold tracking-wide text-[#fbf9f5]` + phụ đề `text-[10px] text-[#c9a368] uppercase tracking-[0.14em]` (*"Velaro AI Concierge"*).
  - Nút `"Gặp nhân viên"` bo góc `rounded-lg border border-accentGold/35 text-[#e6d5b8] hover:bg-accentGold hover:text-black`.
- **Floating Launcher**: Nút **Luxury Concierge Pill** (`rounded-full`) nền gradient `#1c1915` → `#181613`, viền `border-accentGold/50 hover:border-accentGold`, bên trong gồm huy hiệu tròn gradient vàng đồng (`#c9a368` → `#8d6637`) chứa icon `Sparkles`, chấm online nhỏ tinh gọn, nhãn *"Velaro AI"* + *"Tư vấn ngay"* (ẩn chữ trên mobile để gọn), và hiệu ứng sheen lướt nhẹ khi hover.

### 2.3 Message Bubbles, Typing Indicator, ProductCard & ComboCard
- **User Bubble**: `bg-[#1f1c18] text-[#fbf9f5] dark:bg-accentGold dark:text-black rounded-2xl rounded-br-sm px-3.5 py-2.5 text-[13px] shadow-xs`.
- **AI Bubble**: `bg-primary border border-borderColor text-textPrimary rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-[13px] shadow-2xs` kèm nhãn nhỏ phía trên *"Velaro AI"*.
- **Typing Indicator**: 3 chấm `animate-bounce` màu `bg-accentGold` trong bong bóng AI khi `loading = true`.
- **`ProductCard` & `ComboCard`**:
  - Nền `bg-primary border border-borderColor hover:border-accentGold/60 transition rounded-xl overflow-hidden shadow-xs`.
  - Bỏ hoàn toàn viền tím / badge tím ở `ComboCard`; dùng badge vàng sang trọng `bg-accentGold/15 text-accentGold border border-accentGold/30` cho Combo.
  - Giá hiển thị `text-accentGold font-bold`, link *"Xem chi tiết →"* / *"Xem Combo →"* màu `text-textPrimary hover:text-accentGold`.

### 2.4 Bộ Câu Gợi Ý Nhanh (Common Suggest Ideas)
- Khai báo hằng số `QUICK_SUGGESTIONS` (6–8 gợi ý có `icon`, `label`, `prompt`):
  1. `Tư vấn phụ kiện công sở dưới 1 triệu`
  2. `Gợi ý quà tặng sinh nhật cho nam`
  3. `Tìm thắt lưng & ví da bò thật`
  4. `Xem các Combo đang có ưu đãi`
  5. `Phối phụ kiện dự tiệc sang trọng`
  6. `Gợi ý đồng hồ & kính mát nam`
- Tái cấu trúc `sendMessage(customText)` nhận optional `customText` để khi click chip gợi ý có thể gửi trực tiếp tới `/api/ai/chat` mà không cần set state chờ render.
- **Vị trí hiển thị**:
  - Khi `messages.length === 1` (khách mới mở chat): hiển thị khối **"Gợi ý dành cho bạn"** dạng các thẻ/chip thanh lịch ngay trong khung chat.
  - Khi đã bắt đầu hội thoại (`messages.length > 1`): giữ một thanh chip cuộn ngang nhỏ gọn (có nút bật/ẩn `Sparkles`) ngay phía trên ô nhập liệu để khách có thể đổi chủ đề bất cứ lúc nào.

---

## 3. Phạm Vi Thay Đổi & Cổng Xác Minh

| File | Loại thay đổi | Mô tả |
|---|---|---|
| `velaro-frontend/src/components/ai/AiChatBox.jsx` | Chỉnh sửa | Tái thiết kế UI Luxury Boutique, nâng cấp `ProductCard`/`ComboCard`, thêm `QUICK_SUGGESTIONS` & `sendMessage(customText)` |

- **Cổng xác minh bắt buộc**:
  - `npm --prefix velaro-frontend run build` đạt exit code `0`.
  - Kiểm tra thực tế giao diện chatbot trên Light/Dark mode và gửi thử ít nhất 1 chip gợi ý nhanh để đảm bảo trả về câu trả lời + Product/Combo card chính xác.
