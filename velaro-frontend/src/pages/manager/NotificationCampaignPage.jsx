import { useCallback, useEffect, useState } from "react";
import { Megaphone, Send, RefreshCw, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import notificationService from "../../services/notificationService";

const STATUS_BADGE = {
    DRAFT: "bg-tertiary/80 text-textSecondary border-borderColor",
    SCHEDULED: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30",
    RUNNING: "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-600/30 dark:border-blue-500/30",
    COMPLETED: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30",
    CANCELLED: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30",
};

export default function NotificationCampaignPage({ isActive = true }) {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        title: "",
        message: "",
        actionUrl: "/products",
        targetRole: "CUSTOMER",
        sendInApp: true,
        sendEmail: false,
    });

    const loadCampaigns = useCallback(async () => {
        setLoading(true);
        try {
            const data = await notificationService.getCampaigns(0, 20);
            setCampaigns(Array.isArray(data?.content) ? data.content : []);
        } catch (err) {
            console.error("Failed to load campaigns:", err);
            toast.error("Không thể tải danh sách chiến dịch");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isActive) return;
        loadCampaigns();
    }, [isActive, loadCampaigns]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.message.trim()) {
            toast.warn("Vui lòng nhập đầy đủ tiêu đề và nội dung chiến dịch");
            return;
        }
        if (!form.sendInApp && !form.sendEmail) {
            toast.warn("Vui lòng chọn ít nhất một kênh gửi");
            return;
        }

        setSubmitting(true);
        try {
            await notificationService.createCampaign(form);
            toast.success("Đã tạo và kích hoạt chiến dịch thông báo!");
            setForm({
                title: "",
                message: "",
                actionUrl: "/products",
                targetRole: "CUSTOMER",
                sendInApp: true,
                sendEmail: false,
            });
            await loadCampaigns();
        } catch (err) {
            console.error("Create campaign error:", err);
            toast.error(err?.response?.data?.message || "Lỗi khi tạo chiến dịch");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancel = async (campaignId) => {
        try {
            await notificationService.cancelCampaign(campaignId);
            toast.success("Đã hủy chiến dịch");
            await loadCampaigns();
        } catch (err) {
            toast.error(err?.response?.data?.message || "Không thể hủy chiến dịch");
        }
    };

    return (
        <div className="p-4 sm:p-6 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-borderColor pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-accentGold/15 text-accentGold">
                        <Megaphone className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-textPrimary">Chiến dịch Thông báo Toàn hệ thống</h2>
                        <p className="text-xs text-textSecondary">
                            Gửi thông báo khuyến mãi / cập nhật theo lô (200 tài khoản/lượt, tôn trọng cài đặt của khách hàng).
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={loadCampaigns}
                    className="inline-flex items-center gap-2 rounded-xl border border-borderColor bg-primary px-3.5 py-2 text-xs font-semibold text-textPrimary hover:border-accentGold cursor-pointer"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                    Làm mới
                </button>
            </div>

            {/* Form Tạo Chiến Dịch */}
            <form onSubmit={handleSubmit} className="rounded-xl border border-borderColor bg-primary p-5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-accentGold">Tạo chiến dịch mới</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-textSecondary mb-1.5">Tiêu đề *</label>
                        <input
                            type="text"
                            value={form.title}
                            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                            placeholder="VD: Ưu đãi cuối tuần giảm 20% phụ kiện da"
                            className="w-full rounded-lg border border-borderColor bg-secondary px-3 py-2 text-sm text-textPrimary focus:border-accentGold focus:outline-none"
                            maxLength={255}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-textSecondary mb-1.5">Đối tượng</label>
                            <select
                                value={form.targetRole}
                                onChange={(e) => setForm((p) => ({ ...p, targetRole: e.target.value }))}
                                className="w-full rounded-lg border border-borderColor bg-secondary px-3 py-2 text-sm text-textPrimary focus:border-accentGold focus:outline-none"
                            >
                                <option value="CUSTOMER">Khách hàng (CUSTOMER)</option>
                                <option value="ALL">Tất cả tài khoản</option>
                                <option value="STAFF">Nhân viên (STAFF)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-textSecondary mb-1.5">Đường dẫn đích</label>
                            <input
                                type="text"
                                value={form.actionUrl}
                                onChange={(e) => setForm((p) => ({ ...p, actionUrl: e.target.value }))}
                                placeholder="/products"
                                className="w-full rounded-lg border border-borderColor bg-secondary px-3 py-2 text-sm text-textPrimary focus:border-accentGold focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-textSecondary mb-1.5">Nội dung *</label>
                    <textarea
                        rows={3}
                        value={form.message}
                        onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                        placeholder="Nhập nội dung thông báo gửi đến người dùng..."
                        className="w-full rounded-lg border border-borderColor bg-secondary px-3 py-2 text-sm text-textPrimary focus:border-accentGold focus:outline-none"
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 text-xs font-medium text-textPrimary cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.sendInApp}
                                onChange={(e) => setForm((p) => ({ ...p, sendInApp: e.target.checked }))}
                                className="h-4 w-4 accent-[#a77d45]"
                            />
                            Gửi chuông In-App (+ Real-time SSE)
                        </label>
                        <label className="flex items-center gap-2 text-xs font-medium text-textPrimary cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.sendEmail}
                                onChange={(e) => setForm((p) => ({ ...p, sendEmail: e.target.checked }))}
                                className="h-4 w-4 accent-[#a77d45]"
                            />
                            Gửi Email (qua Outbox Queue)
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-xl bg-accentGold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:opacity-90 disabled:opacity-60 transition cursor-pointer"
                    >
                        <Send className="w-4 h-4" />
                        <span>{submitting ? "Đang tạo..." : "Phát chiến dịch"}</span>
                    </button>
                </div>
            </form>

            {/* Bảng Lịch Sử Chiến Dịch */}
            <div className="rounded-xl border border-borderColor bg-primary overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-borderColor bg-secondary/70 text-textSecondary uppercase tracking-wider">
                            <tr>
                                <th className="px-4 py-3">Chiến dịch</th>
                                <th className="px-4 py-3">Đối tượng / Kênh</th>
                                <th className="px-4 py-3">Tiến độ</th>
                                <th className="px-4 py-3">Trạng thái</th>
                                <th className="px-4 py-3 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-textSecondary">
                                        Đang tải danh sách chiến dịch...
                                    </td>
                                </tr>
                            ) : campaigns.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-textSecondary">
                                        Chưa có chiến dịch nào.
                                    </td>
                                </tr>
                            ) : (
                                campaigns.map((c) => {
                                    const pct = c.totalTargets > 0
                                        ? Math.min(100, Math.round((c.sentCount / c.totalTargets) * 100))
                                        : 0;
                                    return (
                                        <tr key={c.campaignId} className="hover:bg-secondary/40">
                                            <td className="px-4 py-3 max-w-xs">
                                                <p className="font-semibold text-textPrimary truncate">{c.title}</p>
                                                <p className="text-textSecondary truncate mt-0.5">{c.message}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="font-semibold text-textPrimary">{c.targetRole}</span>
                                                <p className="text-textSecondary mt-0.5">
                                                    {[c.sendInApp && "In-App", c.sendEmail && "Email"].filter(Boolean).join(" + ")}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 min-w-[140px]">
                                                <div className="flex justify-between text-[11px] mb-1">
                                                    <span>{c.sentCount} / {c.totalTargets}</span>
                                                    <span>{pct}%</span>
                                                </div>
                                                <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                                                    <div className="h-full bg-accentGold transition-all" style={{ width: `${pct}%` }} />
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[c.status] || ""}`}>
                                                    {c.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {(c.status === "DRAFT" || c.status === "SCHEDULED") && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCancel(c.campaignId)}
                                                        className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold cursor-pointer"
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" />
                                                        Hủy
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
