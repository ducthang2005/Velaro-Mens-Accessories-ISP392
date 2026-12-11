import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Loader2, Package, Warehouse } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "./ManagerModalShell";

const QUICK_QUANTITIES = [5, 10, 20, 50];

function InventoryAdjustInner({ selectedVariant, initialMode, submitting, onClose, onConfirm }) {
    const [mode, setMode] = useState(initialMode);
    const [qtyInput, setQtyInput] = useState("");
    const [localError, setLocalError] = useState("");

    const currentQty = Number(selectedVariant?.quantity ?? 0);
    const parsedQty = Number(qtyInput);
    const hasValidQty = qtyInput !== "" && !Number.isNaN(parsedQty) && parsedQty > 0;
    const signedDelta = hasValidQty ? (mode === "subtract" ? -parsedQty : parsedQty) : 0;
    const nextQty = currentQty + signedDelta;
    const wouldBeNegative = hasValidQty && nextQty < 0;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!hasValidQty) {
            setLocalError("Vui lòng nhập số lượng lớn hơn 0.");
            return;
        }
        if (wouldBeNegative) {
            setLocalError("Số lượng tồn kho sau cập nhật không được nhỏ hơn 0.");
            return;
        }
        setLocalError("");
        onConfirm(signedDelta);
    };

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                Thay đổi được ghi nhận trực tiếp vào tồn kho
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
                    form="inventory-adjust-form"
                    disabled={submitting || wouldBeNegative}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>{submitting ? "Đang cập nhật..." : "Xác nhận"}</span>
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
            icon={<Warehouse className="w-5 h-5" />}
            title="Cập nhật tồn kho"
            subtitle="Chọn thao tác nhập hoặc xuất/hủy và xem trước số lượng tồn"
            error={localError}
            footer={footer}
        >
            {/* Variant Summary Card */}
            <div className={`${MANAGER_CARD_CLASS} space-y-2`}>
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-textMuted">
                            Sản phẩm
                        </p>
                        <p className="text-sm font-bold text-textPrimary mt-0.5 flex items-center gap-1.5">
                            <Package className="w-4 h-4 text-[#c2a45a] shrink-0" />
                            <span className="truncate">{selectedVariant?.productName}</span>
                        </p>
                    </div>
                    <span className="shrink-0 rounded-lg border border-borderColor bg-primary px-2.5 py-1 text-xs font-mono text-textSecondary">
                        {selectedVariant?.variantSku || "N/A"}
                    </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-borderColor/70 text-xs">
                    <span className="text-textSecondary">
                        Phân loại:{" "}
                        <span className="font-semibold text-textPrimary">
                            {[selectedVariant?.variantColor, selectedVariant?.variantSize]
                                .filter(Boolean)
                                .join(" · ") || "Mặc định"}
                        </span>
                    </span>
                    <span className="text-textSecondary">
                        Tồn hiện tại:{" "}
                        <span className="font-bold text-textPrimary">{currentQty}</span>
                    </span>
                </div>
            </div>

            <form id="inventory-adjust-form" onSubmit={handleSubmit} className="space-y-4">
                {/* Mode Toggle */}
                <div>
                    <label className={MANAGER_LABEL_CLASS}>Loại thao tác</label>
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-secondary border border-borderColor">
                        <button
                            type="button"
                            onClick={() => {
                                setMode("add");
                                setLocalError("");
                            }}
                            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                mode === "add"
                                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-xs"
                                    : "text-textSecondary hover:text-textPrimary border border-transparent"
                            }`}
                        >
                            <ArrowDownLeft className="w-4 h-4" />
                            Nhập kho (+)
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setMode("subtract");
                                setLocalError("");
                            }}
                            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                mode === "subtract"
                                    ? "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 shadow-xs"
                                    : "text-textSecondary hover:text-textPrimary border border-transparent"
                            }`}
                        >
                            <ArrowUpRight className="w-4 h-4" />
                            Xuất / Hủy kho (-)
                        </button>
                    </div>
                </div>

                {/* Quantity Input + Quick Select */}
                <div>
                    <label className={MANAGER_LABEL_CLASS}>
                        Số lượng {mode === "add" ? "nhập thêm" : "xuất / hủy"}{" "}
                        <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        min="1"
                        autoFocus
                        value={qtyInput}
                        onChange={(e) => {
                            setQtyInput(e.target.value);
                            setLocalError("");
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "-" || e.key === "+" || e.key === "e") {
                                e.preventDefault();
                            }
                        }}
                        className={`${MANAGER_INPUT_CLASS} text-base font-semibold`}
                        placeholder="Nhập số lượng (VD: 10)"
                    />

                    <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        <span className="text-[11px] text-textMuted">Chọn nhanh:</span>
                        {QUICK_QUANTITIES.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                    setQtyInput(String(preset));
                                    setLocalError("");
                                }}
                                className={`px-2.5 py-1 rounded-md border text-xs font-semibold transition cursor-pointer ${
                                    Number(qtyInput) === preset
                                        ? "border-[#c2a45a] bg-[#c2a45a]/15 text-[#a77d45] dark:text-[#cca43b]"
                                        : "border-borderColor bg-secondary text-textSecondary hover:text-textPrimary hover:border-borderHover"
                                }`}
                            >
                                {mode === "add" ? `+${preset}` : `-${preset}`}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Live Stock Preview */}
                <div
                    className={`rounded-xl border px-4 py-3 flex items-center justify-between text-xs ${
                        wouldBeNegative
                            ? "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400"
                            : "border-borderColor bg-secondary/60 text-textSecondary"
                    }`}
                >
                    <span>
                        {wouldBeNegative ? "Vượt quá tồn kho hiện tại" : "Tồn kho dự kiến sau cập nhật"}
                    </span>
                    <div className="flex items-center gap-2 font-mono text-sm font-bold">
                        <span className="text-textPrimary">{currentQty}</span>
                        <span className="text-textMuted">→</span>
                        <span
                            className={
                                wouldBeNegative
                                    ? "text-red-600 dark:text-red-400"
                                    : mode === "add" && hasValidQty
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : hasValidQty
                                            ? "text-amber-600 dark:text-amber-400"
                                            : "text-textPrimary"
                            }
                        >
                            {nextQty}
                        </span>
                    </div>
                </div>
            </form>
        </ManagerModalShell>
    );
}

export default function InventoryAdjustModal({
    isOpen,
    selectedVariant,
    initialMode = "add",
    submitting = false,
    onClose,
    onConfirm,
}) {
    if (!isOpen || !selectedVariant) return null;

    return (
        <InventoryAdjustInner
            key={`${selectedVariant.variantId}-${initialMode}`}
            selectedVariant={selectedVariant}
            initialMode={initialMode}
            submitting={submitting}
            onClose={onClose}
            onConfirm={onConfirm}
        />
    );
}
