import { Loader2, Save, UserCheck, UserPlus } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "./ManagerModalShell";

const STATUS_OPTIONS = [
    {
        value: "active",
        label: "Hoạt động",
        activeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    },
    {
        value: "pending",
        label: "Chờ xử lý",
        activeClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    },
    {
        value: "suspended",
        label: "Tạm khóa",
        activeClass: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
    },
];

export default function CustomerFormModal({
    isOpen,
    mode = "add",
    selectedCustomer,
    formData,
    setFormData,
    formError,
    submitting,
    formatVND,
    onClose,
    onSubmit,
}) {
    const isEdit = mode === "edit" && Boolean(selectedCustomer);

    const handleFormSubmit = (e) => {
        e.preventDefault();
        onSubmit();
    };

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                <span className="text-red-500">*</span> Trường thông tin bắt buộc
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className={MANAGER_CANCEL_BTN_CLASS}
                >
                    {isEdit ? "Đóng" : "Hủy"}
                </button>
                <button
                    type="submit"
                    form="customer-form"
                    disabled={submitting}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>
                        {submitting ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm mới"}
                    </span>
                </button>
            </div>
        </>
    );

    return (
        <ManagerModalShell
            isOpen={isOpen}
            onClose={onClose}
            submitting={submitting}
            maxWidthClass="max-w-lg"
            icon={isEdit ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            title={isEdit ? "Hồ sơ khách hàng" : "Thêm khách hàng mới"}
            subtitle={
                isEdit
                    ? `Tài khoản #${selectedCustomer.accountId} · Cập nhật liên hệ và trạng thái hoạt động`
                    : "Tạo tài khoản khách hàng mới trong hệ thống Velaro"
            }
            error={formError}
            footer={footer}
        >
            {isEdit && (
                <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-borderColor bg-secondary/50 px-3 py-2.5">
                        <p className="text-[11px] text-textMuted">ID Hệ thống</p>
                        <p className="text-sm font-bold text-textPrimary mt-0.5 font-mono">
                            #{selectedCustomer.accountId}
                        </p>
                    </div>
                    <div className="rounded-xl border border-borderColor bg-secondary/50 px-3 py-2.5">
                        <p className="text-[11px] text-textMuted">Số đơn đã mua</p>
                        <p className="text-sm font-bold text-textPrimary mt-0.5">
                            {selectedCustomer.totalOrders || 0} đơn
                        </p>
                    </div>
                    <div className="rounded-xl border border-borderColor bg-secondary/50 px-3 py-2.5">
                        <p className="text-[11px] text-textMuted">Tổng chi tiêu</p>
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                            {formatVND(selectedCustomer.totalSpent)}
                        </p>
                    </div>
                </div>
            )}

            <form id="customer-form" onSubmit={handleFormSubmit} className={MANAGER_CARD_CLASS}>
                <div>
                    <label className={MANAGER_LABEL_CLASS}>
                        Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                        className={MANAGER_INPUT_CLASS}
                        placeholder="Nhập họ và tên khách hàng"
                    />
                </div>

                <div>
                    <label className={MANAGER_LABEL_CLASS}>
                        Email <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        className={MANAGER_INPUT_CLASS}
                        placeholder="example@email.com"
                    />
                </div>

                <div>
                    <label className={MANAGER_LABEL_CLASS}>Số điện thoại</label>
                    <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                        className={MANAGER_INPUT_CLASS}
                        placeholder="Nhập số điện thoại liên hệ"
                    />
                </div>

                {isEdit && (
                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Trạng thái tài khoản</label>
                        <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-primary border border-borderColor">
                            {STATUS_OPTIONS.map((opt) => {
                                const selected = formData.status === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({ ...prev, status: opt.value }))
                                        }
                                        className={`py-2 px-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                            selected
                                                ? opt.activeClass
                                                : "text-textSecondary hover:text-textPrimary border-transparent"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </form>
        </ManagerModalShell>
    );
}
