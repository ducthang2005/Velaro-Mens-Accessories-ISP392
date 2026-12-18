import { useCallback, useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    Loader2,
    Mail,
    RefreshCw,
    RotateCw,
    Search,
    X,
    XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import ManagerPagination from "../../components/manager/ManagerPagination";
import adminService from "../../services/adminService";
import {
    computeEmailQueueMetrics,
    filterEmailDeliveries,
    formatLogTimestamp,
    getEmailStatusMeta,
    getEmailTemplateLabel,
} from "../../utils/adminDashboardHelpers";

const EMAIL_STATUS_TABS = [
    { key: "ALL", label: "Tất cả" },
    { key: "PENDING", label: "Đang chờ" },
    { key: "PROCESSING", label: "Đang gửi" },
    { key: "SENT", label: "Đã gửi" },
    { key: "FAILED", label: "Gửi lỗi" },
    { key: "DEAD", label: "Không gửi được" },
];

export default function EmailQueueMonitor() {
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [retryingIds, setRetryingIds] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const loadDeliveries = useCallback(async ({ silent = false } = {}) => {
        if (silent) setRefreshing(true);
        else setLoading(true);
        try {
            const list = await adminService.getEmailDeliveries("ALL");
            setDeliveries(list);
        } catch (error) {
            console.error(error);
            toast.error("Không tải được danh sách email hệ thống");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadDeliveries();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadDeliveries]);

    const metrics = useMemo(() => computeEmailQueueMetrics(deliveries), [deliveries]);

    const filteredDeliveries = useMemo(
        () => filterEmailDeliveries(deliveries, { statusFilter, searchTerm }),
        [deliveries, statusFilter, searchTerm]
    );

    const filterKey = `${statusFilter}|${searchTerm}`;
    const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
    if (filterKey !== prevFilterKey) {
        setPrevFilterKey(filterKey);
        setCurrentPage(1);
    }

    const totalPages = Math.max(1, Math.ceil(filteredDeliveries.length / itemsPerPage));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedDeliveries = filteredDeliveries.slice(
        (safePage - 1) * itemsPerPage,
        safePage * itemsPerPage
    );

    const handleRetry = async (delivery) => {
        const id = delivery.deliveryId;
        if (retryingIds[id]) return;
        setRetryingIds((prev) => ({ ...prev, [id]: true }));
        try {
            const updated = await adminService.retryEmailDelivery(id);
            setDeliveries((prev) =>
                prev.map((item) => (item.deliveryId === id ? updated : item))
            );
            toast.success(`Đã xếp lại lịch gửi cho email #${id}`);
        } catch (error) {
            const msg = error?.response?.data?.message || error?.message || "Gửi lại email thất bại";
            toast.error(msg);
        } finally {
            setRetryingIds((prev) => {
                const next = { ...prev };
                delete next[id];
                return next;
            });
        }
    };

    const kpiCards = [
        {
            id: "pending",
            title: "Đang chờ gửi",
            value: metrics.pending,
            subtitle: "Hệ thống sẽ tự động gửi trong giây lát",
            icon: Clock,
            accentClass: "text-amber-600 dark:text-amber-400",
            iconBgClass: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
            onClick: () => setStatusFilter((prev) => (prev === "PENDING" ? "ALL" : "PENDING")),
        },
        {
            id: "sent",
            title: "Đã gửi thành công",
            value: metrics.sent,
            subtitle: "Đã chuyển tới hộp thư người nhận",
            icon: CheckCircle2,
            accentClass: "text-emerald-600 dark:text-emerald-400",
            iconBgClass: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
            onClick: () => setStatusFilter((prev) => (prev === "SENT" ? "ALL" : "SENT")),
        },
        {
            id: "failed",
            title: "Gửi lỗi (Chờ gửi lại)",
            value: metrics.failed,
            subtitle: "Hệ thống đang chờ đến lượt gửi lại",
            icon: AlertTriangle,
            accentClass: "text-orange-600 dark:text-orange-400",
            iconBgClass: "bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400",
            onClick: () => setStatusFilter((prev) => (prev === "FAILED" ? "ALL" : "FAILED")),
        },
        {
            id: "dead",
            title: "Không gửi được",
            value: metrics.dead,
            subtitle: "Đã vượt quá số lần gửi lại tối đa",
            icon: XCircle,
            accentClass: "text-rose-600 dark:text-rose-400",
            iconBgClass: "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400",
            onClick: () => setStatusFilter((prev) => (prev === "DEAD" ? "ALL" : "DEAD")),
        },
    ];

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl lg:text-[28px]">
                        Quản lý Email hệ thống
                    </h1>
                    <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
                        Theo dõi 100 email thông báo &amp; đơn hàng gần nhất gửi tới khách hàng và hỗ trợ gửi lại khi gặp lỗi
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void loadDeliveries({ silent: deliveries.length > 0 })}
                    disabled={loading || refreshing}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                >
                    <RefreshCw
                        size={14}
                        className={loading || refreshing ? "animate-spin text-accentGold" : ""}
                    />
                    <span>Làm mới</span>
                </button>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {kpiCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <button
                            key={card.id}
                            type="button"
                            onClick={card.onClick}
                            className="text-left rounded-2xl border border-borderColor bg-white p-4 sm:p-5 shadow-xs transition-all hover:border-accentGold/60 cursor-pointer dark:bg-[#1a1a1a]"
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
                            {loading ? (
                                <div className="mt-3 h-8 w-14 rounded bg-tertiary animate-pulse" />
                            ) : (
                                <>
                                    <p className={`mt-2.5 text-2xl sm:text-3xl font-bold tabular-nums ${card.accentClass}`}>
                                        {card.value}
                                    </p>
                                    <p className="mt-1.5 text-[11px] text-textMuted truncate">
                                        {card.subtitle}
                                    </p>
                                </>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Search & Status Tabs */}
            <div className="rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
                <div className="p-3.5 sm:p-4 border-b border-borderColor flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative flex-1 md:max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textMuted" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Tìm theo email người nhận hoặc tiêu đề..."
                            className="w-full rounded-xl border border-borderColor bg-primary pl-9 pr-8 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm("")}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                        {EMAIL_STATUS_TABS.map((t) => {
                            const active = statusFilter === t.key;
                            return (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setStatusFilter(t.key)}
                                    className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                        active
                                            ? "bg-textPrimary text-primary font-semibold"
                                            : "border border-borderColor bg-primary text-textSecondary hover:text-textPrimary dark:bg-[#141414]"
                                    }`}
                                >
                                    {t.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full min-w-[820px] text-sm">
                        <thead className="bg-primary/80 text-[11px] font-bold uppercase tracking-wider text-textMuted border-b border-borderColor dark:bg-[#141414]">
                            <tr>
                                <th className="px-4 py-3 text-left">Người nhận</th>
                                <th className="px-4 py-3 text-left">Tiêu đề &amp; Loại email</th>
                                <th className="px-4 py-3 text-left">Trạng thái</th>
                                <th className="px-4 py-3 text-center">Số lần thử</th>
                                <th className="px-4 py-3 text-left">Thời gian / Ghi chú</th>
                                <th className="px-4 py-3 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor">
                            {loading ? (
                                [...Array(5)].map((_, idx) => (
                                    <tr key={`mail-skel-${idx}`} className="animate-pulse">
                                        <td className="px-4 py-3.5"><div className="h-4 w-36 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-4 w-44 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-5 w-20 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="mx-auto h-4 w-10 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-4 w-32 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5 text-right"><div className="ml-auto h-8 w-20 rounded bg-tertiary" /></td>
                                    </tr>
                                ))
                            ) : paginatedDeliveries.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-14 text-center text-textMuted">
                                        <Mail size={26} className="mx-auto mb-2 opacity-40" />
                                        <p className="text-sm font-semibold text-textSecondary">
                                            Không có bản ghi email nào phù hợp
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedDeliveries.map((item) => {
                                    const meta = getEmailStatusMeta(item.status);
                                    const canRetry = ["FAILED", "DEAD"].includes(
                                        String(item.status || "").toUpperCase()
                                    );
                                    const isBusy = !!retryingIds[item.deliveryId];

                                    return (
                                        <tr
                                            key={item.deliveryId}
                                            className="transition-colors hover:bg-primary/70 dark:hover:bg-[#222222]"
                                        >
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-textPrimary truncate max-w-[200px]">
                                                    {item.recipientEmail}
                                                </p>
                                                {item.recipientName && (
                                                    <p className="text-xs text-textMuted truncate max-w-[200px]">
                                                        {item.recipientName}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 max-w-[250px]">
                                                <p className="font-medium text-textPrimary line-clamp-1">
                                                    {item.subject}
                                                </p>
                                                <p className="text-[11px] text-textMuted truncate">
                                                    {getEmailTemplateLabel(item.templateCode)}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                                                >
                                                    {meta.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center text-xs font-semibold tabular-nums text-textSecondary">
                                                {item.retryCount}/{item.maxRetries}
                                            </td>
                                            <td className="px-4 py-3 text-xs max-w-[220px]">
                                                <p className="text-textMuted tabular-nums">
                                                    {formatLogTimestamp(item.sentAt || item.createdAt)}
                                                </p>
                                                {item.lastError && (
                                                    <p
                                                        className="mt-0.5 text-rose-600 dark:text-rose-400 line-clamp-1"
                                                        title={item.lastError}
                                                    >
                                                        {item.lastError}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {canRetry ? (
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => void handleRetry(item)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-accentGold/40 bg-accentGold/15 px-3 py-1.5 text-xs font-semibold text-accentGold hover:bg-accentGold hover:text-black transition-colors disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {isBusy ? (
                                                            <Loader2 size={12} className="animate-spin" />
                                                        ) : (
                                                            <RotateCw size={12} />
                                                        )}
                                                        <span>Gửi lại</span>
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-textMuted">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-borderColor">
                    {loading ? (
                        <div className="p-3.5 space-y-3">
                            {[...Array(3)].map((_, idx) => (
                                <div key={`mail-mob-skel-${idx}`} className="h-24 rounded-xl bg-tertiary/60 animate-pulse" />
                            ))}
                        </div>
                    ) : paginatedDeliveries.length === 0 ? (
                        <div className="px-4 py-12 text-center text-textMuted">
                            <p className="text-sm font-semibold text-textSecondary">
                                Không có bản ghi email nào
                            </p>
                        </div>
                    ) : (
                        paginatedDeliveries.map((item) => {
                            const meta = getEmailStatusMeta(item.status);
                            const canRetry = ["FAILED", "DEAD"].includes(
                                String(item.status || "").toUpperCase()
                            );
                            const isBusy = !!retryingIds[item.deliveryId];

                            return (
                                <div key={item.deliveryId} className="p-3.5 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                                        >
                                            {meta.label}
                                        </span>
                                        <span className="text-[11px] text-textMuted tabular-nums">
                                            Số lần thử: {item.retryCount}/{item.maxRetries}
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-textPrimary line-clamp-1">
                                        {item.subject}
                                    </p>
                                    <p className="text-xs text-textSecondary truncate">
                                        {item.recipientEmail} · {getEmailTemplateLabel(item.templateCode)}
                                    </p>
                                    {item.lastError && (
                                        <p className="text-xs text-rose-600 dark:text-rose-400 break-words">
                                            {item.lastError}
                                        </p>
                                    )}
                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-[11px] text-textMuted tabular-nums">
                                            {formatLogTimestamp(item.sentAt || item.createdAt)}
                                        </span>
                                        {canRetry && (
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => void handleRetry(item)}
                                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-accentGold/40 bg-accentGold/15 px-3 py-1.5 text-xs font-semibold text-accentGold"
                                            >
                                                {isBusy ? (
                                                    <Loader2 size={12} className="animate-spin" />
                                                ) : (
                                                    <RotateCw size={12} />
                                                )}
                                                <span>Gửi lại</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {filteredDeliveries.length > 0 && (
                    <div className="border-t border-borderColor bg-primary/40 px-4 pb-4 pt-1 dark:bg-[#141414]/60">
                        <ManagerPagination
                            currentPage={safePage}
                            totalItems={filteredDeliveries.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={setCurrentPage}
                            itemLabel="email"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
