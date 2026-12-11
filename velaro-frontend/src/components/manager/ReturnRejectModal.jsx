import { useState } from "react";
import { Loader2, XCircle } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
} from "./ManagerModalShell";

const PRESET_REASONS = [
    "Sản phẩm đã qua sử dụng hoặc mất tem mác",
    "Quá thời hạn hỗ trợ đổi / trả hàng",
    "Thiếu hình ảnh hoặc video bằng chứng sản phẩm lỗi",
    "Lỗi phát sinh do quá trình bảo quản của khách hàng",
];

function ReturnRejectInner({ returnItem, submitting, onClose, onConfirm }) {
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = reason.trim();
        if (!trimmed) {
            setError("Vui lòng chọn hoặc nhập lý do từ chối yêu cầu trả hàng.");
            return;
        }
        setError("");
        onConfirm(trimmed);
    };

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                Lý do từ chối sẽ hiển thị cho khách hàng xem
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className={MANAGER_CANCEL_BTN_CLASS}
                >
                    Hủy
                </button>
                <button
                    type="submit"
                    form="return-reject-form"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60"
                >
                    {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <XCircle className="w-4 h-4" />
                    )}
                    <span>{submitting ? "Đang xử lý..." : "Xác nhận từ chối"}</span>
                </button>
            </div>
        </>
    );

    return (
        <ManagerModalShell
            isOpen
            onClose={onClose}
            submitting={submitting}
            maxWidthClass="max-w-lg"
            icon={<XCircle className="w-5 h-5 text-red-500" />}
            title="Từ chối yêu cầu trả hàng"
            subtitle={
                returnItem
                    ? `Yêu cầu #${returnItem.returnId} · Đơn hàng ${returnItem.orderCode || ""}`
                    : "Nhập lý do từ chối để thông báo tới khách hàng"
            }
            error={error}
            footer={footer}
        >
            <form id="return-reject-form" onSubmit={handleSubmit} className={MANAGER_CARD_CLASS}>
                <div>
                    <label className={MANAGER_LABEL_CLASS}>Chọn nhanh lý do phổ biến</label>
                    <div className="flex flex-wrap gap-2">
                        {PRESET_REASONS.map((preset) => {
                            const active = reason.trim() === preset;
                            return (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => {
                                        setReason(preset);
                                        setError("");
                                    }}
                                    className={`text-left rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                                        active
                                            ? "border-red-500/50 bg-red-500/15 text-red-600 dark:text-red-400 font-medium"
                                            : "border-borderColor bg-primary text-textSecondary hover:text-textPrimary hover:border-borderHover"
                                    }`}
                                >
                                    {preset}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
                            Lý do chi tiết <span className="text-red-500">*</span>
                        </label>
                        <span className="text-[11px] text-textMuted">{reason.length} ký tự</span>
                    </div>
                    <textarea
                        rows={4}
                        autoFocus
                        value={reason}
                        onChange={(e) => {
                            setReason(e.target.value);
                            setError("");
                        }}
                        placeholder="Nhập lý do cụ thể gửi cho khách hàng..."
                        className={`${MANAGER_INPUT_CLASS} resize-y min-h-[100px]`}
                    />
                </div>
            </form>
        </ManagerModalShell>
    );
}

export default function ReturnRejectModal({
    isOpen,
    returnItem,
    submitting = false,
    onClose,
    onConfirm,
}) {
    if (!isOpen) return null;

    return (
        <ReturnRejectInner
            key={returnItem?.returnId ?? "reject"}
            returnItem={returnItem}
            submitting={submitting}
            onClose={onClose}
            onConfirm={onConfirm}
        />
    );
}
