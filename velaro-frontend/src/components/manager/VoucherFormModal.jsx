import { AlertCircle, CalendarClock, Loader2, Save, TicketPercent } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "./ManagerModalShell";

export default function VoucherFormModal({
    isOpen,
    editId,
    form,
    setForm,
    errors,
    submitting,
    onClose,
    onSubmit,
}) {
    const isPercentage = form.discountType === "percentage";

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                <span className="text-red-500">*</span> Mã voucher sẽ tự động viết hoa khi lưu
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
                    type="button"
                    onClick={onSubmit}
                    disabled={submitting}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{submitting ? "Đang lưu..." : editId ? "Lưu thay đổi" : "Tạo voucher"}</span>
                </button>
            </div>
        </>
    );

    return (
        <ManagerModalShell
            isOpen={isOpen}
            onClose={onClose}
            submitting={submitting}
            maxWidthClass="max-w-3xl"
            icon={<TicketPercent className="w-5 h-5" />}
            title={editId ? "Chỉnh sửa Voucher" : "Tạo Voucher mới"}
            subtitle={
                editId
                    ? `Mã khuyến mãi #${editId} · Cập nhật mức giảm, điều kiện và thời hạn`
                    : "Thiết lập mã giảm giá, hạn mức áp dụng và đối tượng sử dụng"
            }
            footer={footer}
        >
            {/* Card 1: Basic Info */}
            <div className={MANAGER_CARD_CLASS}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary pb-2.5 border-b border-borderColor/70">
                    Thông tin Voucher
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className={MANAGER_LABEL_CLASS}>
                            Mã voucher <span className="text-red-500">*</span>
                        </label>
                        <input
                            className={`${MANAGER_INPUT_CLASS} font-mono font-semibold uppercase tracking-wider`}
                            placeholder="VD: SALE10"
                            value={form.voucherCode}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, voucherCode: e.target.value.toUpperCase() }))
                            }
                        />
                        {errors.voucherCode && (
                            <p className="text-red-500 text-xs mt-1">{errors.voucherCode}</p>
                        )}
                    </div>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>
                            Tên voucher <span className="text-red-500">*</span>
                        </label>
                        <input
                            className={MANAGER_INPUT_CLASS}
                            placeholder="VD: Giảm 10% đơn hàng"
                            value={form.voucherName}
                            onChange={(e) => setForm((p) => ({ ...p, voucherName: e.target.value }))}
                        />
                        {errors.voucherName && (
                            <p className="text-red-500 text-xs mt-1">{errors.voucherName}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Card 2: Discount Value & Conditions */}
            <div className={MANAGER_CARD_CLASS}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary pb-2.5 border-b border-borderColor/70">
                    Mức giảm & Điều kiện áp dụng
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className={MANAGER_LABEL_CLASS}>
                            Loại giảm giá <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-primary border border-borderColor">
                            {[
                                { value: "percentage", label: "Phần trăm (%)" },
                                { value: "fixed", label: "Cố định (₫)" },
                            ].map((opt) => {
                                const selected = form.discountType === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                            setForm((p) => ({
                                                ...p,
                                                discountType: opt.value,
                                                maxDiscount: "",
                                            }))
                                        }
                                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            selected
                                                ? "bg-[#c2a45a]/15 text-[#a77d45] dark:text-[#cca43b] border border-[#c2a45a]/40"
                                                : "text-textSecondary hover:text-textPrimary border border-transparent"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>
                            Giá trị giảm {isPercentage ? "(%)" : "(₫)"}{" "}
                            <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                min="0"
                                className={`${MANAGER_INPUT_CLASS} pr-8 font-semibold`}
                                placeholder={isPercentage ? "10" : "50000"}
                                value={form.discountValue}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, discountValue: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                    if (e.key === "-" || e.key === "e") e.preventDefault();
                                }}
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-textMuted pointer-events-none">
                                {isPercentage ? "%" : "₫"}
                            </span>
                        </div>
                        {errors.discountValue && (
                            <p className="text-red-500 text-xs mt-1">{errors.discountValue}</p>
                        )}
                    </div>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Đơn tối thiểu (₫)</label>
                        <div className="relative">
                            <input
                                type="number"
                                min="0"
                                className={`${MANAGER_INPUT_CLASS} pr-8`}
                                placeholder="0 = không giới hạn"
                                value={form.minOrderValue}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, minOrderValue: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                    if (e.key === "-" || e.key === "e") e.preventDefault();
                                }}
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-textMuted pointer-events-none">
                                ₫
                            </span>
                        </div>
                        {errors.minOrderValue && (
                            <p className="text-red-500 text-xs mt-1">{errors.minOrderValue}</p>
                        )}
                    </div>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Số lượng SP tối thiểu</label>
                        <input
                            type="number"
                            min="1"
                            className={MANAGER_INPUT_CLASS}
                            placeholder="Mặc định = 1"
                            value={form.minItemQuantity}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, minItemQuantity: e.target.value }))
                            }
                            onKeyDown={(e) => {
                                if (e.key === "-" || e.key === "e") e.preventDefault();
                            }}
                        />
                        {errors.minItemQuantity && (
                            <p className="text-red-500 text-xs mt-1">{errors.minItemQuantity}</p>
                        )}
                    </div>

                    {isPercentage && (
                        <div className="sm:col-span-2">
                            <label className={MANAGER_LABEL_CLASS}>Giảm tối đa (₫)</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    min="0"
                                    className={`${MANAGER_INPUT_CLASS} pr-8`}
                                    placeholder="Để trống = không giới hạn mức giảm tối đa"
                                    value={form.maxDiscount}
                                    onChange={(e) =>
                                        setForm((p) => ({ ...p, maxDiscount: e.target.value }))
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "-" || e.key === "e") e.preventDefault();
                                    }}
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-textMuted pointer-events-none">
                                    ₫
                                </span>
                            </div>
                            {errors.maxDiscount && (
                                <p className="text-red-500 text-xs mt-1">{errors.maxDiscount}</p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Card 3: Schedule, Limit & Scope */}
            <div className={MANAGER_CARD_CLASS}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary pb-2.5 border-b border-borderColor/70 flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-[#c2a45a]" />
                    Thời hạn, Trạng thái & Phạm vi
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Ngày bắt đầu</label>
                        <input
                            type="datetime-local"
                            className={MANAGER_INPUT_CLASS}
                            value={form.startDate}
                            onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Ngày kết thúc</label>
                        <input
                            type="datetime-local"
                            className={MANAGER_INPUT_CLASS}
                            value={form.endDate}
                            onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                        />
                        {errors.endDate && <p className="text-red-500 text-xs mt-1">{errors.endDate}</p>}
                    </div>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Giới hạn số lần dùng</label>
                        <input
                            type="number"
                            min="1"
                            className={MANAGER_INPUT_CLASS}
                            placeholder="Để trống = không giới hạn"
                            value={form.usageLimit}
                            onChange={(e) => setForm((p) => ({ ...p, usageLimit: e.target.value }))}
                            onKeyDown={(e) => {
                                if (e.key === "-" || e.key === "e") e.preventDefault();
                            }}
                        />
                        {errors.usageLimit && (
                            <p className="text-red-500 text-xs mt-1">{errors.usageLimit}</p>
                        )}
                    </div>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Trạng thái</label>
                        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-primary border border-borderColor">
                            {[
                                { value: "active", label: "Hoạt động" },
                                { value: "inactive", label: "Ngưng dùng" },
                            ].map((opt) => {
                                const selected = form.status === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setForm((p) => ({ ...p, status: opt.value }))}
                                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            selected
                                                ? opt.value === "active"
                                                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                                    : "bg-tertiary text-textPrimary border border-borderHover"
                                                : "text-textSecondary hover:text-textPrimary border border-transparent"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="sm:col-span-2">
                        <label className={MANAGER_LABEL_CLASS}>Phạm vi áp dụng</label>
                        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-primary border border-borderColor">
                            {[
                                { value: "public", label: "Công khai (ai cũng dùng được)" },
                                { value: "targeted", label: "Chỉ định riêng (theo khách hàng)" },
                            ].map((opt) => {
                                const selected = form.scope === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setForm((p) => ({ ...p, scope: opt.value }))}
                                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            selected
                                                ? opt.value === "targeted"
                                                    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                                                    : "bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30"
                                                : "text-textSecondary hover:text-textPrimary border border-transparent"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>

                        {form.scope === "targeted" && (
                            <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-400">
                                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                <span>
                                    Voucher chỉ định riêng cần được gán cho khách hàng cụ thể (qua hệ thống tự động, VD: voucher sinh nhật) mới sử dụng được.
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ManagerModalShell>
    );
}
