import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Cpu,
    MailCheck,
    RefreshCw,
    Server,
    ShieldAlert,
    Users,
} from "lucide-react";
import { toast } from "react-toastify";
import adminService from "../../services/adminService";
import { ROUTES } from "../../constants/routes";
import {
    formatLogTimestamp,
    formatUptime,
    getFriendlyServiceName,
    getSecurityActionMeta,
} from "../../utils/adminDashboardHelpers";

function getServiceBadge(status) {
    switch (status) {
        case "UP":
            return {
                label: "Hoạt động",
                badgeClass:
                    "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-300",
                dotClass: "bg-emerald-500",
            };
        case "DISABLED":
            return {
                label: "Đang tắt",
                badgeClass: "border-borderColor bg-tertiary text-textMuted",
                dotClass: "bg-zinc-400",
            };
        default:
            return {
                label: "Cảnh báo",
                badgeClass:
                    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-300",
                dotClass: "bg-amber-500",
            };
    }
}

export default function AdminDashboard() {
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [probing, setProbing] = useState(false);

    const loadOverview = useCallback(async ({ silent = false, probe = false } = {}) => {
        if (probe) setProbing(true);
        else if (silent) setRefreshing(true);
        else setLoading(true);
        try {
            const data = await adminService.getSystemOverview({ probe });
            setOverview(data);
            if (probe) {
                toast.success("Đã hoàn tất kiểm tra kết nối thực tới các dịch vụ");
            }
        } catch (error) {
            console.error(error);
            toast.error(
                probe
                    ? "Kiểm tra kết nối thực thất bại"
                    : "Không tải được dữ liệu tổng quan hệ thống"
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
            setProbing(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadOverview();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadOverview]);

    const services = overview?.services || [];
    const degradedCount = services.filter((s) => s.status !== "UP").length;
    const accounts = overview?.accounts || {};
    const security = overview?.security || {};
    const emailQueue = overview?.emailQueue || {};
    const jvm = overview?.jvm || {};
    const recentLogs = overview?.recentLogs || [];
    const topFailedIps = security?.topFailedIps || [];
    const alerts = overview?.alerts || [];
    const runtimeErrors24h = Number(overview?.runtimeErrors24h || 0);
    const blockedLogins24h = Number(security?.blockedLoginsLast24h || 0);

    const emailIssues = Number(emailQueue.failed || 0) + Number(emailQueue.dead || 0);

    return (
        <div className="space-y-5 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-balance text-xl font-bold tracking-tight text-textPrimary sm:text-2xl lg:text-[28px]">
                        Tổng quan hệ&nbsp;thống
                    </h1>
                    <p className="text-pretty mt-0.5 text-xs text-textMuted sm:text-sm">
                        Giám sát hạ tầng kết nối, tài khoản toàn sàn, an ninh đăng nhập và hàng đợi&nbsp;Email
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => void loadOverview({ probe: true })}
                        disabled={loading || refreshing || probing}
                        className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-accentGold/40 bg-accentGold/10 px-3.5 py-2 text-xs font-semibold text-accentGold shadow-xs transition-colors hover:bg-accentGold hover:text-black disabled:opacity-60 cursor-pointer"
                    >
                        <Activity
                            size={14}
                            className={probing ? "animate-pulse" : ""}
                        />
                        <span>{probing ? "Đang kiểm tra..." : "Kiểm tra kết nối thực"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => void loadOverview({ silent: !!overview })}
                        disabled={loading || refreshing || probing}
                        className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                    >
                        <RefreshCw
                            size={14}
                            className={loading || refreshing ? "animate-spin text-accentGold" : ""}
                        />
                        <span>Làm mới</span>
                    </button>
                </div>
            </div>

            {/* Active Security & Operations Alerts */}
            {!loading && alerts.length > 0 && (
                <section className="space-y-2.5">
                    {alerts.map((alert) => {
                        const isCritical = alert.level === "CRITICAL";
                        return (
                            <div
                                key={alert.code}
                                className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-xs shadow-xs ${
                                    isCritical
                                        ? "border-rose-300 bg-rose-50/90 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/12 dark:text-rose-200"
                                        : "border-amber-300 bg-amber-50/90 text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-200"
                                }`}
                            >
                                {isCritical ? (
                                    <ShieldAlert size={16} className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
                                ) : (
                                    <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                                )}
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-bold text-balance">{alert.title}</span>
                                        <span
                                            className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                                isCritical
                                                    ? "border-rose-400/50 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                                    : "border-amber-400/50 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                            }`}
                                        >
                                            {isCritical ? "Nghiêm trọng" : "Cảnh báo"}
                                        </span>
                                    </div>
                                    <p className="text-pretty mt-0.5 opacity-90">{alert.message}</p>
                                </div>
                            </div>
                        );
                    })}
                </section>
            )}

            {/* System Health Summary Strip */}
            {!loading && overview && (
                <div className="relative overflow-hidden rounded-2xl border border-borderColor bg-white px-4 py-3 shadow-xs dark:bg-[#1a1a1a]">
                    <span
                        aria-hidden="true"
                        className={`absolute left-0 top-0 bottom-0 w-1 ${
                            degradedCount === 0 && emailIssues === 0
                                ? "bg-emerald-500"
                                : "bg-accentGold"
                        }`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3 pl-2">
                        <div className="flex items-center gap-2 text-xs font-medium">
                            {degradedCount === 0 && emailIssues === 0 ? (
                                <>
                                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                                    <span className="text-textPrimary">
                                        Toàn bộ dịch vụ nền tảng và hàng đợi Email đang vận hành ổn định.
                                    </span>
                                </>
                            ) : (
                                <>
                                    <AlertTriangle size={16} className="text-amber-500 shrink-0" />
                                    <span className="text-textPrimary">
                                        Có {degradedCount} dịch vụ cần kiểm tra cấu hình và {emailIssues} email lỗi cần xử lý.
                                    </span>
                                </>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Link
                                to={ROUTES.ADMIN_SETTINGS}
                                className="rounded-lg border border-borderColor bg-primary px-2.5 py-1 text-xs font-semibold text-textPrimary hover:border-accentGold hover:text-accentGold dark:bg-[#141414]"
                            >
                                Cấu hình nền tảng →
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* 4 Top KPIs */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <Link
                    to={ROUTES.ADMIN_ACCOUNTS}
                    className="rounded-2xl border border-borderColor bg-white p-4 sm:p-5 shadow-xs transition-all hover:border-accentGold/60 dark:bg-[#1a1a1a]"
                >
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-textMuted">
                            Tài khoản toàn sàn
                        </p>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-accentGold/25 bg-accentGold/10 text-accentGold">
                            <Users size={16} />
                        </span>
                    </div>
                    {loading ? (
                        <div className="mt-3 h-8 w-16 rounded bg-tertiary animate-pulse" />
                    ) : (
                        <>
                            <p className="mt-2.5 text-2xl sm:text-3xl font-bold tabular-nums text-textPrimary">
                                {accounts.total ?? 0}
                            </p>
                            <p className="mt-1.5 text-[11px] text-textMuted truncate">
                                {accounts.managers ?? 0} Quản lý · {accounts.staffs ?? 0} NV · {accounts.customers ?? 0} Khách
                            </p>
                        </>
                    )}
                </Link>

                <Link
                    to={ROUTES.ADMIN_SECURITY_LOGS}
                    className="rounded-2xl border border-borderColor bg-white p-4 sm:p-5 shadow-xs transition-all hover:border-accentGold/60 dark:bg-[#1a1a1a]"
                >
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-textMuted">
                            Đăng nhập lỗi (24h)
                        </p>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400">
                            <ShieldAlert size={16} />
                        </span>
                    </div>
                    {loading ? (
                        <div className="mt-3 h-8 w-16 rounded bg-tertiary animate-pulse" />
                    ) : (
                        <>
                            <p className="mt-2.5 text-2xl sm:text-3xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
                                {security.failedLoginsLast24h ?? 0}
                            </p>
                            <p className="mt-1.5 text-[11px] text-textMuted truncate">
                                {security.successLoginsLast24h ?? 0} thành công
                                {blockedLogins24h > 0 ? ` · ${blockedLogins24h} bị khóa` : " trong 24h"}
                            </p>
                        </>
                    )}
                </Link>

                <Link
                    to={ROUTES.ADMIN_SYSTEM_JOBS}
                    className="rounded-2xl border border-borderColor bg-white p-4 sm:p-5 shadow-xs transition-all hover:border-accentGold/60 dark:bg-[#1a1a1a]"
                >
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-textMuted">
                            Email hệ thống
                        </p>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <MailCheck size={16} />
                        </span>
                    </div>
                    {loading ? (
                        <div className="mt-3 h-8 w-16 rounded bg-tertiary animate-pulse" />
                    ) : (
                        <>
                            <p className="mt-2.5 text-2xl sm:text-3xl font-bold tabular-nums text-textPrimary">
                                {emailQueue.sent ?? 0}
                                <span className="text-xs font-medium text-textMuted ml-1.5">đã gửi</span>
                            </p>
                            <p className="mt-1.5 text-[11px] text-textMuted truncate">
                                {emailQueue.pending ?? 0} chờ ·{" "}
                                <span className={emailIssues > 0 ? "text-rose-500 font-semibold" : ""}>
                                    {emailIssues} gửi lỗi
                                </span>
                            </p>
                        </>
                    )}
                </Link>

                <div className="rounded-2xl border border-borderColor bg-white p-4 sm:p-5 shadow-xs dark:bg-[#1a1a1a]">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-textMuted">
                            Trạng thái máy chủ
                        </p>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <Cpu size={16} />
                        </span>
                    </div>
                    {loading ? (
                        <div className="mt-3 h-8 w-24 rounded bg-tertiary animate-pulse" />
                    ) : (
                        <>
                            <p className="mt-2.5 text-xl sm:text-2xl font-bold tabular-nums text-textPrimary">
                                {formatUptime(jvm.uptimeSeconds)}
                            </p>
                            <p className="mt-1.5 text-[11px] text-textMuted tabular-nums truncate">
                                RAM: {jvm.usedMemoryMb ?? 0}/{jvm.maxMemoryMb ?? 0} MB ·{" "}
                                <span className={runtimeErrors24h > 0 ? "text-rose-500 font-semibold" : ""}>
                                    {runtimeErrors24h} lỗi 5xx
                                </span>
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* Middle Grid: Infrastructure Health + Suspicious IPs */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Services Health */}
                <section className="lg:col-span-7 rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
                    <div className="flex items-center justify-between border-b border-borderColor px-4 py-3.5 sm:px-5">
                        <div className="flex items-center gap-2">
                            <Server size={16} className="text-accentGold" />
                            <h2 className="text-sm sm:text-base font-bold text-textPrimary">
                                Tình trạng dịch vụ &amp; Tích hợp
                            </h2>
                        </div>
                        <span className="text-xs text-textMuted">
                            {services.length} dịch vụ
                        </span>
                    </div>

                    <div className="divide-y divide-borderColor">
                        {loading ? (
                            <div className="p-4 space-y-2.5">
                                {[...Array(5)].map((_, idx) => (
                                    <div key={`svc-skel-${idx}`} className="h-11 rounded-xl bg-tertiary/60 animate-pulse" />
                                ))}
                            </div>
                        ) : (
                            services.map((svc) => {
                                const badge = getServiceBadge(svc.status);
                                return (
                                    <div
                                        key={svc.key}
                                        className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-xs sm:text-sm font-semibold text-textPrimary truncate">
                                                {getFriendlyServiceName(svc)}
                                            </p>
                                            <p className="text-[11px] text-textMuted truncate">
                                                {svc.detail}
                                                {svc.latencyMs != null ? ` · ${svc.latencyMs} ms` : ""}
                                            </p>
                                        </div>

                                        <span
                                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.badgeClass}`}
                                        >
                                            <span className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`} />
                                            {badge.label}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>

                {/* Suspicious IPs & Account Status */}
                <div className="lg:col-span-5 space-y-5">
                    <section className="rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
                        <div className="flex items-center justify-between border-b border-borderColor px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2">
                                <ShieldAlert size={16} className="text-rose-500" />
                                <h2 className="text-sm font-bold text-textPrimary">
                                    Top IP đăng nhập lỗi (24h)
                                </h2>
                            </div>
                            <Link
                                to={ROUTES.ADMIN_SECURITY_LOGS}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-accentGold hover:underline"
                            >
                                <span>Nhật ký</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="divide-y divide-borderColor">
                            {loading ? (
                                <div className="p-4 space-y-2">
                                    <div className="h-10 rounded-xl bg-tertiary/60 animate-pulse" />
                                    <div className="h-10 rounded-xl bg-tertiary/60 animate-pulse" />
                                </div>
                            ) : topFailedIps.length === 0 ? (
                                <p className="px-4 py-8 text-center text-xs text-textMuted">
                                    Không ghi nhận IP đăng nhập sai bất thường trong 24 giờ qua.
                                </p>
                            ) : (
                                topFailedIps.map((item) => (
                                    <div
                                        key={item.ipAddress}
                                        className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 text-xs"
                                    >
                                        <span className="font-mono font-semibold text-textPrimary">
                                            {item.ipAddress}
                                        </span>
                                        <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 font-bold tabular-nums text-rose-600 dark:text-rose-300">
                                            {item.failedCount} lần
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* Recent Audit Activities */}
                    <section className="rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
                        <div className="flex items-center justify-between border-b border-borderColor px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2">
                                <Activity size={16} className="text-accentGold" />
                                <h2 className="text-sm font-bold text-textPrimary">
                                    Hoạt động gần đây
                                </h2>
                            </div>
                            <Link
                                to={ROUTES.ADMIN_SECURITY_LOGS}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-accentGold hover:underline"
                            >
                                <span>Xem tất cả</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="divide-y divide-borderColor">
                            {loading ? (
                                <div className="p-4 space-y-2">
                                    <div className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                                    <div className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                                </div>
                            ) : recentLogs.length === 0 ? (
                                <p className="px-4 py-8 text-center text-xs text-textMuted">
                                    Chưa có nhật ký hoạt động nào.
                                </p>
                            ) : (
                                recentLogs.map((log, idx) => {
                                    const meta = getSecurityActionMeta(log.action);
                                    return (
                                        <div
                                            key={log.logId ?? idx}
                                            className="px-4 py-3 sm:px-5 space-y-1 text-xs"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span
                                                    className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                                                >
                                                    {meta.label}
                                                </span>
                                                <span className="text-[11px] text-textMuted tabular-nums">
                                                    {formatLogTimestamp(log.timestamp)}
                                                </span>
                                            </div>
                                            <p className="text-textPrimary font-medium truncate">
                                                {log.email || "SYSTEM"}
                                            </p>
                                            <p className="text-textSecondary line-clamp-1">
                                                {log.details}
                                            </p>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
