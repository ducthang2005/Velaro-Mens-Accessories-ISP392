# Implementation Plan: Order Detail Button & Status Row Polish

**Feature**: `027-order-detail-button-polish`
**Spec**: [spec.md](./spec.md)

## Design (`velaro-frontend/src/pages/customer/OrderDetail.jsx`)
1. **Extract `handleRetryPayment` + `retryingPayment` state**:
   - Đưa logic retry thanh toán ra hàm dùng chung cho cả Quick Action Strip và cụm trạng thái (nếu giữ nút ở một hoặc cả hai vị trí phù hợp), có `setRetryingPayment(true/false)` tránh click liên tiếp và hiển thị `"Đang chuyển hướng..."`.
2. **Polish Header Button**:
   - Đổi `Link` `"Lịch sử mua hàng"` từ `rounded-none` sang `rounded-lg` kèm icon `<ArrowLeft className="w-3.5 h-3.5" />`.
3. **Polish Quick Action Strip**:
   - Bổ sung icon `lucide-react` (`CreditCard`, `Star`, `Truck`, `RotateCcw`, `MessageCircle`), đặt nút **"Thanh toán lại"** nổi bật ngay trên thanh thao tác nhanh khi đơn đủ điều kiện retry (`(pending || failed)` không phải COD và chưa hết hạn).
4. **Fix `"Trạng thái đơn hàng"` Row inside Shipping Card**:
   - Đổi `flex flex-row items-stretch gap-2 overflow-x-auto custom-scrollbar pb-1` thành `flex flex-wrap items-center gap-2.5`.
   - Badge trạng thái dùng `rounded-full px-3.5 py-1.5 text-[11px] font-semibold`.
   - Badge đếm ngược dùng `rounded-full px-3.5 py-1.5 text-[11px] font-medium` kèm icon `<Clock className="w-3.5 h-3.5" />`, hỗ trợ Dark mode.
   - Nút **"Thử thanh toán lại"** dùng `rounded-lg px-4 py-2 bg-[#c2a45a] hover:bg-accentHover text-white dark:text-black text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-all cursor-pointer`.

## Verification
- `npm --prefix velaro-frontend run lint`
- `npm --prefix velaro-frontend test`
- `npm --prefix velaro-frontend run build`
