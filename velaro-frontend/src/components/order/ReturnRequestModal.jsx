import { useState } from "react";
import returnService from "../../services/returnService";

const REASONS = [
    "Sản phẩm bị lỗi/hư hỏng",
    "Giao sai sản phẩm",
    "Không đúng như mô tả",
    "Không còn nhu cầu sử dụng",
    "Lý do khác",
];

export default function ReturnRequestModal({ order, onClose, onSuccess }) {
    const items = order.items || order.orderItems || [];
    const [selectedItems, setSelectedItems] = useState({}); // { orderItemId: quantity }
    const [reason, setReason] = useState(REASONS[0]);
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const toggleItem = (item) => {
        setSelectedItems((prev) => {
            const next = { ...prev };
            if (next[item.orderItemId]) {
                delete next[item.orderItemId];
            } else {
                next[item.orderItemId] = 1;
            }
            return next;
        });
    };

    const updateQty = (orderItemId, qty, max) => {
        const clamped = Math.max(1, Math.min(qty, max));
        setSelectedItems((prev) => ({ ...prev, [orderItemId]: clamped }));
    };

    const handleSubmit = async () => {
        const itemIds = Object.keys(selectedItems);
        if (itemIds.length === 0) {
            alert("Vui lòng chọn ít nhất 1 sản phẩm để trả hàng");
            return;
        }
        if (!reason) {
            alert("Vui lòng chọn lý do trả hàng");
            return;
        }

        setSubmitting(true);
        try {
            const { toast } = await import("react-toastify");
            await returnService.create({
                orderId: order.orderId,
                reason,
                description,
                items: itemIds.map((id) => ({
                    orderItemId: Number(id),
                    quantity: selectedItems[id],
                    imageUrls: "",
                })),
            });
            toast.success("Đã gửi yêu cầu trả hàng. Chờ nhân viên xét duyệt.");
            onSuccess?.();
            onClose();
        } catch (e) {
            const { toast } = await import("react-toastify");
            toast.error(e.message || "Gửi yêu cầu thất bại");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-secondary border border-borderColor rounded-xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b border-borderColor">
                    <h2 className="text-lg font-semibold text-textPrimary">
                        Yêu cầu trả hàng — #{order.orderCode}
                    </h2>
                    <button onClick={onClose} className="text-textMuted hover:text-textPrimary text-sm">
                        ✕
                    </button>
                </div>

                <div className="p-4 space-y-4">
                    <div>
                        <p className="text-xs font-medium text-textSecondary mb-2">Chọn sản phẩm cần trả</p>
                        <div className="space-y-2">
                            {items.map((item) => {
                                const checked = !!selectedItems[item.orderItemId];
                                return (
                                    <div
                                        key={item.orderItemId}
                                        className={`flex items-center gap-3 p-2 rounded-lg border ${checked ? "border-[#c2a45a] bg-[#c2a45a]/5" : "border-borderColor"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleItem(item)}
                                            className="accent-[#c2a45a]"
                                        />
                                        {item.imageUrl && (
                                            <img
                                                src={item.imageUrl}
                                                alt=""
                                                className="w-10 h-10 rounded object-cover border border-borderColor"
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-textPrimary line-clamp-1">
                                                {item.productName}
                                            </p>
                                            <p className="text-xs text-textMuted">Đã mua: {item.quantity}</p>
                                        </div>
                                        {checked && (
                                            <input
                                                type="number"
                                                min={1}
                                                max={item.quantity}
                                                value={selectedItems[item.orderItemId]}
                                                onChange={(e) =>
                                                    updateQty(item.orderItemId, Number(e.target.value), item.quantity)
                                                }
                                                className="w-14 bg-tertiary border border-borderColor rounded px-1 py-1 text-sm text-center text-textPrimary"
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-textSecondary mb-2">Lý do trả hàng</p>
                        <select
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-sm text-textPrimary"
                        >
                            {REASONS.map((r) => (
                                <option key={r} value={r}>{r}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-textSecondary mb-2">Mô tả thêm (tùy chọn)</p>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Mô tả chi tiết vấn đề bạn gặp phải..."
                            className="w-full bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-sm resize-none text-textPrimary placeholder:text-textMuted"
                        />
                    </div>
                </div>

                <div className="p-4 border-t border-borderColor flex gap-2 justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg text-sm border border-borderColor text-textSecondary hover:bg-tertiary"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-500 text-neutral-900 disabled:opacity-50"
                    >
                        {submitting ? "Đang gửi..." : "Gửi yêu cầu"}
                    </button>
                </div>
            </div>
        </div>
    );
}