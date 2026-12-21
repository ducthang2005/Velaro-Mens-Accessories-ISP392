import { useCallback, useEffect, useState } from "react";
import {
    AlertTriangle,
    Bot,
    CheckCircle2,
    CreditCard,
    Loader2,
    RefreshCw,
    Save,
    ShieldCheck,
    Wrench,
} from "lucide-react";
import { toast } from "react-toastify";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "../../components/manager/ManagerModalShell";
import adminService from "../../services/adminService";
import { useSystemSettings } from "../../context/SystemSettingsContext";
import { formatLogTimestamp } from "../../utils/adminDashboardHelpers";

const SETTING_DESCRIPTIONS = {
    codEnabled: {
        label: "Thanh toán khi nhận hàng (COD)",
        onImpact: "Khách hàng có thể chọn thanh toán tiền mặt khi nhận hàng.",
        offImpact: "Ẩn phương thức thanh toán tiền mặt khỏi trang Thanh toán.",
    },
    vnpayEnabled: {
        label: "Cổng thanh toán VNPAY",
        onImpact: "Khách hàng có thể thanh toán qua thẻ ATM, VNPAY-QR hoặc thẻ quốc tế.",
        offImpact: "Ẩn cổng thanh toán VNPAY khỏi trang Thanh toán.",
    },
    sepayEnabled: {
        label: "Chuyển khoản tự động SePay (VietQR)",
        onImpact: "Khách hàng có thể quét mã VietQR để chuyển khoản tự động.",
        offImpact: "Ẩn phương thức chuyển khoản VietQR khỏi trang Thanh toán.",
    },
    maintenanceEnabled: {
        label: "Chế độ bảo trì cửa hàng",
        onImpact:
            "Khách vãng lai và khách hàng sẽ thấy màn hình thông báo bảo trì khi vào cửa hàng (Quản trị, Quản lý và Nhân viên vẫn truy cập bình thường).",
        offImpact: "Mở lại cửa hàng cho tất cả khách hàng mua sắm bình thường.",
    },
    aiChatboxEnabled: {
        label: "Trợ lý AI tư vấn khách hàng",
        onImpact: "Hiển thị nút Trợ lý tư vấn AI ở góc dưới Trang chủ cho khách hàng.",
        offImpact: "Tạm ẩn khung chat Trợ lý AI khỏi Trang chủ.",
    },
};

function ToggleSwitch({ checked, onChange, label, description, disabled = false }) {
    return (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-borderColor bg-primary/50 p-3.5 sm:p-4 dark:bg-[#141414]">
            <div className="min-w-0">
                <p className="text-sm font-semibold text-textPrimary">{label}</p>
                {description && (
                    <p className="mt-0.5 text-xs text-textMuted leading-relaxed">
                        {description}
                    </p>
                )}
            </div>
            <label
                className={`relative inline-flex shrink-0 items-center mt-0.5 ${
                    disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
            >
                <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={checked}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.checked)}
                />
                <div className="w-11 h-6 bg-zinc-300 dark:bg-zinc-700 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:bg-accentGold peer-checked:after:translate-x-5" />
            </label>
        </div>
    );
}

export default function SystemSettings() {
    const { refreshPublicSettings } = useSystemSettings();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [meta, setMeta] = useState({ updatedBy: null, updatedAt: null });

    const [form, setForm] = useState({
        codEnabled: true,
        vnpayEnabled: true,
        sepayEnabled: true,
        maintenanceEnabled: false,
        maintenanceMessage:
            "Hệ thống Velaro đang được bảo trì định kỳ để nâng cao trải nghiệm. Quý khách vui lòng quay lại sau ít phút.",
        aiChatboxEnabled: true,
    });

    const [savedMessage, setSavedMessage] = useState(form.maintenanceMessage);
    const [pendingChange, setPendingChange] = useState(null);

    const loadSettings = useCallback(async () => {
        setLoading(true);
        try {
            const data = await adminService.getSystemSettings();
            if (data) {
                const msg = data.maintenanceMessage || "";
                setForm({
                    codEnabled: Boolean(data.codEnabled),
                    vnpayEnabled: Boolean(data.vnpayEnabled),
                    sepayEnabled: Boolean(data.sepayEnabled),
                    maintenanceEnabled: Boolean(data.maintenanceEnabled),
                    maintenanceMessage: msg,
                    aiChatboxEnabled: Boolean(data.aiChatboxEnabled),
                });
                setSavedMessage(msg);
                setMeta({
                    updatedBy: data.updatedBy || null,
                    updatedAt: data.updatedAt || null,
                });
            }
        } catch (error) {
            console.error(error);
            toast.error("Không tải được cấu hình nền tảng");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadSettings();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadSettings]);

    const enabledGatewaysCount =
        (form.codEnabled ? 1 : 0) +
        (form.vnpayEnabled ? 1 : 0) +
        (form.sepayEnabled ? 1 : 0);

    const requestToggleChange = (key, nextValue) => {
        const nextForm = { ...form, [key]: nextValue };
        const nextGatewaysCount =
            (nextForm.codEnabled ? 1 : 0) +
            (nextForm.vnpayEnabled ? 1 : 0) +
            (nextForm.sepayEnabled ? 1 : 0);

        if (nextGatewaysCount === 0) {
            toast.error(
                "Phải giữ ít nhất một phương thức thanh toán đang bật (COD, VNPAY hoặc SePay)."
            );
            return;
        }

        const metaInfo = SETTING_DESCRIPTIONS[key];
        setPendingChange({
            title: `${nextValue ? "Bật" : "Tắt"} ${metaInfo.label}`,
            actionLabel: nextValue ? "Bật chế độ này" : "Tắt chế độ này",
            impact: nextValue ? metaInfo.onImpact : metaInfo.offImpact,
            isWarning: key === "maintenanceEnabled" && nextValue,
            nextForm,
        });
    };

    const handleRequestSaveMessage = () => {
        if (enabledGatewaysCount === 0) {
            toast.error(
                "Phải giữ ít nhất một phương thức thanh toán đang bật (COD, VNPAY hoặc SePay)."
            );
            return;
        }
        setPendingChange({
            title: "Lưu nội dung thông báo bảo trì",
            actionLabel: "Áp dụng thay đổi",
            impact: "Lưu nội dung thông báo bảo trì mới hiển thị cho khách hàng khi chế độ bảo trì đang bật.",
            isWarning: false,
            nextForm: form,
        });
    };

    const handleConfirmSave = async () => {
        if (!pendingChange || saving) return;
        setSaving(true);
        try {
            const updated = await adminService.updateSystemSettings(pendingChange.nextForm);
            const nextMsg =
                updated.maintenanceMessage || pendingChange.nextForm.maintenanceMessage;
            setForm({
                codEnabled: Boolean(updated.codEnabled),
                vnpayEnabled: Boolean(updated.vnpayEnabled),
                sepayEnabled: Boolean(updated.sepayEnabled),
                maintenanceEnabled: Boolean(updated.maintenanceEnabled),
                maintenanceMessage: nextMsg,
                aiChatboxEnabled: Boolean(updated.aiChatboxEnabled),
            });
            setSavedMessage(nextMsg);
            setMeta({
                updatedBy: updated.updatedBy || null,
                updatedAt: updated.updatedAt || null,
            });
            setPendingChange(null);
            await refreshPublicSettings({ force: true });
            toast.success("Đã lưu và áp dụng thay đổi lên toàn hệ thống");
        } catch (error) {
            const msg = error?.response?.data?.message || error?.message || "Lưu cấu hình thất bại";
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    const isMessageDirty = form.maintenanceMessage.trim() !== savedMessage.trim();

    return (
        <>
            <div className="space-y-5 sm:space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl lg:text-[28px]">
                            Cấu hình nền tảng
                        </h1>
                        <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
                            {meta.updatedAt
                                ? `Cập nhật gần nhất lúc ${formatLogTimestamp(meta.updatedAt)} bởi ${meta.updatedBy || "Quản trị viên"}`
                                : "Điều khiển phương thức thanh toán, chế độ bảo trì và tính năng trợ lý tư vấn trên cửa hàng"}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => void loadSettings()}
                            disabled={loading || saving}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                        >
                            <RefreshCw size={14} className={loading ? "animate-spin text-accentGold" : ""} />
                            <span>Tải lại</span>
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, idx) => (
                            <div
                                key={`set-skel-${idx}`}
                                className="h-36 rounded-2xl bg-white dark:bg-[#1a1a1a] border border-borderColor animate-pulse"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        {/* Payment Gateways */}
                        <section className="lg:col-span-6 rounded-2xl border border-borderColor bg-white p-5 shadow-xs space-y-4 dark:bg-[#1a1a1a]">
                            <div className="flex items-center gap-2.5 border-b border-borderColor pb-3">
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accentGold/15 text-accentGold">
                                    <CreditCard size={16} />
                                </span>
                                <div>
                                    <h2 className="text-sm sm:text-base font-bold text-textPrimary">
                                        Phương thức thanh toán khả dụng
                                    </h2>
                                    <p className="text-xs text-textMuted">
                                        Tắt tạm thời khi đối tác bảo trì; trang Thanh toán sẽ tự động ẩn lựa chọn bị tắt
                                    </p>
                                </div>
                            </div>

                            {enabledGatewaysCount === 0 && (
                                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                                    <AlertTriangle size={15} className="shrink-0" />
                                    <span>Phải giữ ít nhất 1 phương thức thanh toán được bật.</span>
                                </div>
                            )}

                            <div className="space-y-3">
                                <ToggleSwitch
                                    label="Thanh toán khi nhận hàng (COD)"
                                    description="Cho phép khách hàng trả tiền mặt khi nhận hàng."
                                    checked={form.codEnabled}
                                    onChange={(val) => requestToggleChange("codEnabled", val)}
                                />
                                <ToggleSwitch
                                    label="Cổng thanh toán VNPAY"
                                    description="Thanh toán trực tuyến qua thẻ ATM, VNPAY-QR, Visa hoặc Mastercard."
                                    checked={form.vnpayEnabled}
                                    onChange={(val) => requestToggleChange("vnpayEnabled", val)}
                                />
                                <ToggleSwitch
                                    label="Chuyển khoản tự động SePay (VietQR)"
                                    description="Khách hàng quét mã VietQR để hệ thống tự động xác nhận đơn."
                                    checked={form.sepayEnabled}
                                    onChange={(val) => requestToggleChange("sepayEnabled", val)}
                                />
                            </div>
                        </section>

                        {/* Maintenance Mode + AI Toggle */}
                        <div className="lg:col-span-6 space-y-5">
                            <section className="rounded-2xl border border-borderColor bg-white p-5 shadow-xs space-y-4 dark:bg-[#1a1a1a]">
                                <div className="flex items-center gap-2.5 border-b border-borderColor pb-3">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                        <Wrench size={16} />
                                    </span>
                                    <div>
                                        <h2 className="text-sm sm:text-base font-bold text-textPrimary">
                                            Chế độ bảo trì cửa hàng
                                        </h2>
                                        <p className="text-xs text-textMuted">
                                            Khi bật, khách hàng sẽ thấy thông báo bảo trì; Quản trị, Quản lý và Nhân viên vẫn vào kiểm tra bình thường
                                        </p>
                                    </div>
                                </div>

                                <ToggleSwitch
                                    label="Bật chế độ bảo trì cửa hàng"
                                    description="Tạm ngưng mua sắm công khai để nâng cấp hoặc kiểm tra hệ thống."
                                    checked={form.maintenanceEnabled}
                                    onChange={(val) => requestToggleChange("maintenanceEnabled", val)}
                                />

                                <div>
                                    <label
                                        htmlFor="maintenance-msg"
                                        className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1.5"
                                    >
                                        Nội dung thông báo gửi khách hàng
                                    </label>
                                    <textarea
                                        id="maintenance-msg"
                                        rows={3}
                                        value={form.maintenanceMessage}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                maintenanceMessage: e.target.value,
                                            }))
                                        }
                                        placeholder="Nhập thông báo hiển thị cho khách hàng khi bảo trì..."
                                        className="w-full rounded-xl border border-borderColor bg-primary px-3.5 py-2.5 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                                    />
                                    {isMessageDirty ? (
                                        <div className="mt-2.5 flex justify-end">
                                            <button
                                                type="button"
                                                onClick={handleRequestSaveMessage}
                                                disabled={loading || saving}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-textPrimary px-3.5 py-2 text-xs font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                                            >
                                                <Save size={13} />
                                                <span>Cập nhật thông báo</span>
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            </section>

                            <section className="rounded-2xl border border-borderColor bg-white p-5 shadow-xs space-y-4 dark:bg-[#1a1a1a]">
                                <div className="flex items-center gap-2.5 border-b border-borderColor pb-3">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
                                        <Bot size={16} />
                                    </span>
                                    <div>
                                        <h2 className="text-sm sm:text-base font-bold text-textPrimary">
                                            Tính năng Trợ lý tư vấn AI
                                        </h2>
                                        <p className="text-xs text-textMuted">
                                            Bật hoặc tạm ẩn hộp chat Trợ lý tư vấn ở góc Trang chủ
                                        </p>
                                    </div>
                                </div>

                                <ToggleSwitch
                                    label="Hiển thị Trợ lý AI tư vấn khách hàng"
                                    description="Tạm tắt nhanh khi cần bảo trì hoặc hết lượt sử dụng dịch vụ AI."
                                    checked={form.aiChatboxEnabled}
                                    onChange={(val) => requestToggleChange("aiChatboxEnabled", val)}
                                />
                            </section>
                        </div>
                    </div>
                )}
            </div>

            {/* Centered Confirmation Modal */}
            <ManagerModalShell
                isOpen={!!pendingChange}
                onClose={() => !saving && setPendingChange(null)}
                submitting={saving}
                maxWidthClass="max-w-md"
                icon={
                    pendingChange?.isWarning ? (
                        <AlertTriangle className="w-5 h-5" />
                    ) : (
                        <ShieldCheck className="w-5 h-5" />
                    )
                }
                title="Xác nhận thay đổi cấu hình"
                subtitle={pendingChange?.title}
                footer={
                    <div className="flex items-center justify-end gap-2.5 w-full">
                        <button
                            type="button"
                            onClick={() => setPendingChange(null)}
                            disabled={saving}
                            className={MANAGER_CANCEL_BTN_CLASS}
                        >
                            Hủy bỏ
                        </button>
                        <button
                            type="button"
                            onClick={() => void handleConfirmSave()}
                            disabled={saving}
                            className={MANAGER_PRIMARY_BTN_CLASS}
                        >
                            {saving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <CheckCircle2 className="w-4 h-4" />
                            )}
                            <span>{saving ? "Đang lưu..." : "Đồng ý & Lưu ngay"}</span>
                        </button>
                    </div>
                }
            >
                {pendingChange && (
                    <div className={MANAGER_CARD_CLASS}>
                        <div className="flex items-center gap-2">
                            <span className="rounded-full border border-accentGold/35 bg-accentGold/15 px-2.5 py-0.5 text-xs font-bold text-accentGold">
                                {pendingChange.actionLabel}
                            </span>
                        </div>
                        <p className="text-sm text-textPrimary leading-relaxed">
                            {pendingChange.impact}
                        </p>
                        <p className="text-xs text-textMuted">
                            Thay đổi sẽ có hiệu lực ngay lập tức sau khi bạn xác nhận và được ghi vào Nhật ký bảo mật.
                        </p>
                    </div>
                )}
            </ManagerModalShell>
        </>
    );
}
