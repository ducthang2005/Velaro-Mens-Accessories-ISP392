import { useEffect, useState } from "react";
import { Bell, Mail, ShieldCheck, Save } from "lucide-react";
import { toast } from "react-toastify";
import notificationService from "../../services/notificationService";
import VelaroLoader from "../common/VelaroLoader";

export default function NotificationPreferencesPanel() {
    const [preferences, setPreferences] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            try {
                const data = await notificationService.getPreferences();
                if (!cancelled) {
                    setPreferences(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error("Failed to load notification preferences:", err);
                toast.error("Không thể tải tùy chọn thông báo");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, []);

    const handleToggle = (category, field) => {
        setPreferences((prev) =>
            prev.map((item) => {
                if (item.category !== category || !item.optOutEligible) return item;
                return { ...item, [field]: !item[field] };
            })
        );
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const updated = await notificationService.updatePreferences(preferences);
            setPreferences(Array.isArray(updated) ? updated : preferences);
            toast.success("Đã lưu tùy chọn thông báo!");
        } catch (err) {
            console.error("Failed to update notification preferences:", err);
            toast.error("Lỗi khi lưu tùy chọn thông báo");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <VelaroLoader label="Đang tải cài đặt thông báo..." compact />;
    }

    return (
        <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-accentGold/30 bg-accentGold/5 p-4 text-xs text-textSecondary">
                <ShieldCheck className="w-5 h-5 text-accentGold shrink-0 mt-0.5" />
                <div>
                    <p className="font-semibold text-textPrimary mb-1 text-balance">
                        Tùy chỉnh thông báo theo nhu cầu của&nbsp;bạn
                    </p>
                    <p className="text-pretty">
                        Bạn có thể bật hoặc tắt thông báo In-App và Email cho từng nhóm bên&nbsp;dưới. Riêng mã OTP bảo mật vẫn luôn được gửi qua email để đảm bảo an toàn tài&nbsp;khoản.
                    </p>
                </div>
            </div>

            <div className="divide-y divide-borderColor rounded-xl border border-borderColor bg-secondary/40">
                {preferences.map((pref) => (
                    <div key={pref.category} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-textPrimary text-balance">{pref.displayName}</span>
                                {!pref.optOutEligible && (
                                    <span className="rounded-full bg-accentGold/15 px-2 py-0.5 text-[10px] font-semibold text-accentGold whitespace-nowrap">
                                        Bắt buộc
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-textSecondary mt-0.5 text-pretty">
                                {pref.optOutEligible
                                    ? "Bạn có thể bật hoặc tắt nhận thông báo cho nhóm\u00A0này."
                                    : "Luôn gửi qua chuông thông báo và email khi có cập nhật quan\u00A0trọng."}
                            </p>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                            <label className={`flex items-center gap-2 text-xs whitespace-nowrap ${pref.optOutEligible ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}>
                                <input
                                    type="checkbox"
                                    checked={pref.inAppEnabled}
                                    disabled={!pref.optOutEligible}
                                    onChange={() => handleToggle(pref.category, "inAppEnabled")}
                                    className="h-4 w-4 accent-[#a77d45]"
                                />
                                <Bell className="w-3.5 h-3.5 text-textSecondary" />
                                <span>In-App</span>
                            </label>

                            <label className={`flex items-center gap-2 text-xs whitespace-nowrap ${pref.optOutEligible ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}>
                                <input
                                    type="checkbox"
                                    checked={pref.emailEnabled}
                                    disabled={!pref.optOutEligible}
                                    onChange={() => handleToggle(pref.category, "emailEnabled")}
                                    className="h-4 w-4 accent-[#a77d45]"
                                />
                                <Mail className="w-3.5 h-3.5 text-textSecondary" />
                                <span>Email</span>
                            </label>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-accentGold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:opacity-90 disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
                >
                    <Save className="w-4 h-4" />
                    <span>{saving ? "Đang lưu..." : "Lưu cài đặt"}</span>
                </button>
            </div>
        </div>
    );
}
