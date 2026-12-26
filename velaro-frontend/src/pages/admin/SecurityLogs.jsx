import { useMemo, useState } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    Download,
    FileText,
    RefreshCw,
    RotateCcw,
    Search,
    UserCog,
    X,
} from "lucide-react";
import SecurityLogsTable from "../../components/admin/SecurityLogsTable";
import { useSecurityLogs } from "../../context/SecurityLogsContext";
import {
    SECURITY_LOG_ACTION_OPTIONS,
    buildSecurityLogsCsv,
    computeSecurityLogMetrics,
    filterSecurityLogs,
} from "../../utils/adminDashboardHelpers";

export default function SecurityLogs() {
    const { logs, isLoading, fetchLogs } = useSecurityLogs();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedAction, setSelectedAction] = useState("ALL");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const metrics = useMemo(() => computeSecurityLogMetrics(logs), [logs]);

    const filteredLogs = useMemo(
        () =>
            filterSecurityLogs(logs, {
                searchTerm,
                selectedAction,
                startDate,
                endDate,
            }),
        [logs, searchTerm, selectedAction, startDate, endDate]
    );

    const hasActiveFilters =
        searchTerm.trim() !== "" ||
        selectedAction !== "ALL" ||
        startDate !== "" ||
        endDate !== "";

    const handleResetFilters = () => {
        setSearchTerm("");
        setSelectedAction("ALL");
        setStartDate("");
        setEndDate("");
    };

    const handleExportCsv = () => {
        const csvContent = buildSecurityLogsCsv(filteredLogs);
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `velaro-security-logs-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const statCards = [
        {
            id: "total",
            title: "Tổng bản ghi",
            value: metrics.total,
            subtitle: "Toàn bộ nhật ký hệ thống",
            icon: FileText,
            accentClass: "text-textPrimary",
            iconBgClass: "bg-accentGold/10 border-accentGold/25 text-accentGold",
            active: selectedAction === "ALL",
            onClick: () => setSelectedAction("ALL"),
        },
        {
            id: "success",
            title: "Đăng nhập thành công",
            value: metrics.loginSuccess,
            subtitle: "Phiên truy cập hợp lệ",
            icon: CheckCircle2,
            accentClass: "text-emerald-600 dark:text-emerald-400",
            iconBgClass: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
            active: selectedAction === "LOGIN_SUCCESS",
            onClick: () =>
                setSelectedAction((prev) =>
                    prev === "LOGIN_SUCCESS" ? "ALL" : "LOGIN_SUCCESS"
                ),
        },
        {
            id: "failed",
            title: "Đăng nhập thất bại",
            value: metrics.loginFailed,
            subtitle: "Cần theo dõi bất thường",
            icon: AlertTriangle,
            accentClass: "text-rose-600 dark:text-rose-400",
            iconBgClass: "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400",
            active: selectedAction === "LOGIN_FAILED",
            onClick: () =>
                setSelectedAction((prev) =>
                    prev === "LOGIN_FAILED" ? "ALL" : "LOGIN_FAILED"
                ),
        },
        {
            id: "changes",
            title: "Thay đổi tài khoản",
            value: metrics.accountChanges,
            subtitle: "Tạo, sửa, khóa & đặt lại MK",
            icon: UserCog,
            accentClass: "text-amber-600 dark:text-amber-400",
            iconBgClass: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
            active: selectedAction === "ACCOUNT_CHANGES",
            onClick: () =>
                setSelectedAction((prev) =>
                    prev === "ACCOUNT_CHANGES" ? "ALL" : "ACCOUNT_CHANGES"
                ),
        },
    ];

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-balance text-xl font-bold tracking-tight text-textPrimary sm:text-2xl lg:text-[28px]">
                        Nhật ký Bảo&nbsp;mật
                    </h1>
                    <p className="text-pretty mt-0.5 text-xs text-textMuted sm:text-sm">
                        Theo dõi truy vết người thực hiện, IP thực và xuất báo cáo kiểm&nbsp;toán
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleExportCsv}
                        disabled={filteredLogs.length === 0}
                        className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-50 cursor-pointer dark:bg-[#1a1a1a]"
                    >
                        <Download size={14} />
                        <span>Xuất CSV ({filteredLogs.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => void fetchLogs()}
                        disabled={isLoading}
                        className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                    >
                        <RefreshCw
                            size={14}
                            className={isLoading ? "animate-spin text-accentGold" : ""}
                        />
                        <span>Làm mới</span>
                    </button>
                </div>
            </div>

            {/* 4 Clickable Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <button
                            key={card.id}
                            type="button"
                            onClick={card.onClick}
                            className={`text-left rounded-2xl border bg-white p-4 sm:p-5 shadow-xs transition-all cursor-pointer dark:bg-[#1a1a1a] ${
                                card.active
                                    ? "border-accentGold ring-1 ring-accentGold/30"
                                    : "border-borderColor hover:border-accentGold/60"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-textMuted">
                                    {card.title}
                                </p>
                                <span
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${card.iconBgClass}`}
                                >
                                    <Icon size={16} />
                                </span>
                            </div>

                            {isLoading && logs.length === 0 ? (
                                <div className="mt-3 space-y-2 animate-pulse">
                                    <div className="h-7 w-14 rounded-lg bg-tertiary" />
                                    <div className="h-3.5 w-24 rounded bg-tertiary" />
                                </div>
                            ) : (
                                <>
                                    <p
                                        className={`mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${card.accentClass}`}
                                    >
                                        {card.value}
                                    </p>
                                    <p className="mt-1.5 text-[11px] sm:text-xs text-textMuted truncate">
                                        {card.subtitle}
                                    </p>
                                </>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Search, Date Range & Action Filter */}
            <div className="rounded-2xl border border-borderColor bg-white p-3.5 sm:p-4 shadow-xs space-y-3 dark:bg-[#1a1a1a]">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1 lg:max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textMuted" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Tìm theo email, chi tiết hoặc địa chỉ IP..."
                            className="w-full rounded-xl border border-borderColor bg-primary pl-9 pr-8 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm("")}
                                aria-label="Xóa từ khóa"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-textMuted">Từ:</span>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                aria-label="Từ ngày"
                                className="rounded-xl border border-borderColor bg-primary px-2.5 py-2 text-xs text-textPrimary focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                            />
                            <span className="text-textMuted">Đến:</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                aria-label="Đến ngày"
                                className="rounded-xl border border-borderColor bg-primary px-2.5 py-2 text-xs text-textPrimary focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                            />
                        </div>

                        <select
                            value={selectedAction}
                            onChange={(e) => setSelectedAction(e.target.value)}
                            aria-label="Lọc theo hành động"
                            className="rounded-xl border border-borderColor bg-primary px-3 py-2 text-xs sm:text-sm text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer dark:bg-[#141414]"
                        >
                            {SECURITY_LOG_ACTION_OPTIONS.map((opt) => (
                                <option key={opt.key} value={opt.key}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/15 transition-colors cursor-pointer dark:text-rose-400"
                            >
                                <RotateCcw size={13} />
                                <span>Đặt lại</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Table / Mobile Cards */}
            {isLoading && logs.length === 0 ? (
                <div className="rounded-2xl border border-borderColor bg-white p-4 space-y-3 dark:bg-[#1a1a1a]">
                    {[...Array(5)].map((_, idx) => (
                        <div key={`log-skel-${idx}`} className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                    ))}
                </div>
            ) : (
                <SecurityLogsTable
                    logs={filteredLogs}
                    filterKey={`${searchTerm}|${selectedAction}|${startDate}|${endDate}`}
                />
            )}
        </div>
    );
}
