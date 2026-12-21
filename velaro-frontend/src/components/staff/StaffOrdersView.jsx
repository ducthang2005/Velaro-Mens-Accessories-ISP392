import { useMemo, useState } from "react";
import {
    ArrowUpDown,
    Calendar,
    Check,
    Eye,
    Loader2,
    MapPin,
    Package,
    Phone,
    RefreshCw,
    RotateCcw,
    Search,
    SlidersHorizontal,
    Truck,
    User,
    X,
} from "lucide-react";
import ManagerPagination from "../manager/ManagerPagination";
import ConfirmModal from "../common/ConfirmModal";
import StaffSlideOver from "./StaffSlideOver";
import {
    STAFF_DATE_PRESETS,
    STAFF_ORDER_STATUS_TABS,
    STAFF_PAYMENT_FILTERS,
    TERMINAL_ORDER_STATUSES,
    computeOrderTabCounts,
    filterStaffOrders,
    formatDateTime,
    formatVND,
    getOrderPrimaryQuickAction,
    getOrderStatusMeta,
} from "../../utils/staffDashboardHelpers";

const ORDER_STEPS = [
    { key: "placed", label: "Đặt hàng" },
    { key: "confirmed", label: "Xác nhận" },
    { key: "shipping", label: "Giao GHN" },
    { key: "done", label: "Hoàn tất" },
];

function getOrderStepIndex(order) {
    const st = String(order?.orderStatus || "").toLowerCase();
    if (st === "delivered" || st === "completed" || st === "returned") return 3;
    if (st === "shipping" || st === "returning") return 2;
    if (st === "confirmed" || st === "processing") return 1;
    return 0;
}

export default function StaffOrdersView({
    orders = [],
    loading = false,
    isRefreshing = false,
    onRefresh,
    initialStatusFilter = "all",
    selectedOrderId,
    orderDetail,
    loadingDetail = false,
    onOpenOrderDetail,
    onCloseOrderDetail,
    onUpdateOrderStatus,
    onPushToGhn,
    onMarkDelivered,
    busyOrderIds = {},
}) {
    const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
    const [prevInitialStatus, setPrevInitialStatus] = useState(initialStatusFilter);
    const [searchQuery, setSearchQuery] = useState("");
    const [datePreset, setDatePreset] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
    const [cancelTargetOrder, setCancelTargetOrder] = useState(null);

    if (initialStatusFilter !== prevInitialStatus) {
        setPrevInitialStatus(initialStatusFilter);
        setStatusFilter(initialStatusFilter || "all");
        setCurrentPage(1);
    }

    const tabCounts = useMemo(() => computeOrderTabCounts(orders), [orders]);

    const filteredOrders = useMemo(
        () =>
            filterStaffOrders(orders, {
                statusFilter,
                paymentFilter,
                searchQuery,
                datePreset,
                startDate,
                endDate,
                sortBy,
            }),
        [orders, statusFilter, paymentFilter, searchQuery, datePreset, startDate, endDate, sortBy]
    );

    const filterResetKey = `${statusFilter}|${paymentFilter}|${searchQuery}|${datePreset}|${startDate}|${endDate}|${sortBy}|${pageSize}`;
    const [prevFilterResetKey, setPrevFilterResetKey] = useState(filterResetKey);
    if (filterResetKey !== prevFilterResetKey) {
        setPrevFilterResetKey(filterResetKey);
        setCurrentPage(1);
    }

    const totalOrders = filteredOrders.length;
    const totalPages = Math.ceil(totalOrders / pageSize) || 1;
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const paginatedOrders = useMemo(() => {
        const start = (safeCurrentPage - 1) * pageSize;
        return filteredOrders.slice(start, start + pageSize);
    }, [filteredOrders, safeCurrentPage, pageSize]);

    const activeSecondaryFiltersCount =
        (datePreset !== "all" ? 1 : 0) +
        (paymentFilter !== "all" ? 1 : 0) +
        (sortBy !== "newest" ? 1 : 0);

    const hasActiveFilters =
        searchQuery.trim() !== "" ||
        statusFilter !== "all" ||
        activeSecondaryFiltersCount > 0;

    const handleResetFilters = () => {
        setSearchQuery("");
        setStatusFilter("all");
        setDatePreset("all");
        setStartDate("");
        setEndDate("");
        setPaymentFilter("all");
        setSortBy("newest");
        setCurrentPage(1);
    };

    const handleQuickAction = (order, quickAction) => {
        if (quickAction.type === "confirm") {
            onUpdateOrderStatus(order.orderId, quickAction.targetStatus);
        } else if (quickAction.type === "ghn") {
            onPushToGhn(order.orderId);
        }
    };

    const detailBusy = orderDetail ? !!busyOrderIds[orderDetail.orderId] : false;
    const detailStatus = String(orderDetail?.orderStatus || "").toLowerCase();
    const detailHasTracking = !!orderDetail?.trackingCode;
    const isTerminalDetail = TERMINAL_ORDER_STATUSES.includes(detailStatus);

    const renderDetailFooter = () => {
        if (!orderDetail) return null;
        if (isTerminalDetail) {
            return (
                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-textMuted">
                        Đơn hàng đã kết thúc quy trình xử lý
                    </span>
                    <button
                        type="button"
                        onClick={onCloseOrderDetail}
                        className="rounded-xl border border-borderColor bg-white px-4 py-2 text-xs font-semibold text-textPrimary hover:border-accentGold cursor-pointer dark:bg-[#222222]"
                    >
                        Đóng
                    </button>
                </div>
            );
        }

        if (detailStatus === "pending" || detailStatus === "paid") {
            return (
                <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                        type="button"
                        disabled={detailBusy}
                        onClick={() => onUpdateOrderStatus(orderDetail.orderId, "confirmed")}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-textPrimary px-4 py-2.5 text-xs font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                        {detailBusy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        <span>Xác nhận đơn & chuẩn bị hàng</span>
                    </button>
                    <button
                        type="button"
                        disabled={detailBusy}
                        onClick={() => setCancelTargetOrder(orderDetail)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer dark:text-rose-400"
                    >
                        <X size={14} />
                        <span>Hủy đơn</span>
                    </button>
                </div>
            );
        }

        if ((detailStatus === "confirmed" || detailStatus === "processing") && !detailHasTracking) {
            return (
                <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                        type="button"
                        disabled={detailBusy}
                        onClick={() => onPushToGhn(orderDetail.orderId)}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-accentGold px-4 py-2.5 text-xs font-bold text-black shadow-xs transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                        {detailBusy ? <Loader2 size={14} className="animate-spin" /> : <Truck size={14} />}
                        <span>Giao cho GHN</span>
                    </button>
                    <button
                        type="button"
                        disabled={detailBusy}
                        onClick={() => setCancelTargetOrder(orderDetail)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer dark:text-rose-400"
                    >
                        <X size={14} />
                        <span>Hủy đơn</span>
                    </button>
                </div>
            );
        }

        if (detailStatus === "shipping" || detailHasTracking) {
            return (
                <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                        type="button"
                        disabled={detailBusy}
                        onClick={() => onMarkDelivered(orderDetail)}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer dark:text-emerald-300"
                    >
                        {detailBusy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        <span>Xác nhận Giao thành công</span>
                    </button>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="space-y-4 sm:space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl">
                        Xử lý Đơn hàng
                    </h1>
                    <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
                        Tìm kiếm, duyệt đơn 1 chạm và bàn giao vận chuyển GHN
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/15 transition-colors cursor-pointer dark:text-rose-400"
                        >
                            <RotateCcw size={13} />
                            <span>Đặt lại lọc</span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={loading || isRefreshing}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                    >
                        <RefreshCw
                            size={14}
                            className={loading || isRefreshing ? "animate-spin text-accentGold" : ""}
                        />
                        <span>Làm mới</span>
                    </button>
                </div>
            </div>

            {/* Search & Filters Card */}
            <div className="rounded-2xl border border-borderColor bg-white p-3.5 sm:p-4 shadow-xs space-y-3 dark:bg-[#1a1a1a]">
                <div className="flex items-center gap-2.5">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textMuted" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Tìm mã đơn (#VLR...), tracking, SĐT, tên khách hoặc món..."
                            className="w-full rounded-xl border border-borderColor bg-primary pl-9 pr-8 py-2.5 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold transition-colors dark:bg-[#141414]"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label="Xóa từ khóa"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    {/* Mobile Filter Sheet Trigger */}
                    <button
                        type="button"
                        onClick={() => setMobileFilterOpen(true)}
                        className="md:hidden relative inline-flex h-10 items-center gap-1.5 rounded-xl border border-borderColor bg-primary px-3 text-xs font-semibold text-textPrimary cursor-pointer dark:bg-[#141414]"
                    >
                        <SlidersHorizontal size={15} className="text-accentGold" />
                        <span>Lọc</span>
                        {activeSecondaryFiltersCount > 0 && (
                            <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accentGold px-1 text-[10px] font-bold text-black">
                                {activeSecondaryFiltersCount}
                            </span>
                        )}
                    </button>
                </div>

                {/* Desktop Filter Row */}
                <div className="hidden md:flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-borderColor/60 text-xs">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-semibold text-textSecondary mr-1">
                            <Calendar size={13} className="text-accentGold" />
                            Thời gian:
                        </span>
                        {STAFF_DATE_PRESETS.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                    setDatePreset(p.id);
                                    if (p.id !== "custom") {
                                        setStartDate("");
                                        setEndDate("");
                                    }
                                }}
                                className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                                    datePreset === p.id
                                        ? "bg-textPrimary text-primary font-semibold shadow-xs"
                                        : "border border-borderColor bg-primary text-textSecondary hover:text-textPrimary dark:bg-[#141414]"
                                }`}
                            >
                                {p.label}
                            </button>
                        ))}

                        {datePreset === "custom" && (
                            <div className="flex items-center gap-2 ml-2">
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="rounded-lg border border-borderColor bg-primary px-2 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                                />
                                <span className="text-textMuted">→</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="rounded-lg border border-borderColor bg-primary px-2 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <div className="flex items-center gap-1.5">
                            <span className="text-textSecondary">Thanh toán:</span>
                            <select
                                value={paymentFilter}
                                onChange={(e) => setPaymentFilter(e.target.value)}
                                className="rounded-lg border border-borderColor bg-primary px-2.5 py-1.5 text-xs text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer dark:bg-[#141414]"
                            >
                                {STAFF_PAYMENT_FILTERS.map((opt) => (
                                    <option key={opt.key} value={opt.key}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <ArrowUpDown size={13} className="text-textMuted" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="rounded-lg border border-borderColor bg-primary px-2.5 py-1.5 text-xs text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer dark:bg-[#141414]"
                            >
                                <option value="newest">Mới nhất trước</option>
                                <option value="oldest">Cũ nhất trước</option>
                                <option value="amount_desc">Tổng tiền cao nhất</option>
                                <option value="amount_asc">Tổng tiền thấp nhất</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Status Tabs Strip + Summary */}
            <div className="rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
                <div className="flex items-center justify-between gap-3 border-b border-borderColor px-3 py-2.5 sm:px-4">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                        {STAFF_ORDER_STATUS_TABS.map((item) => {
                            const active = statusFilter === item.key;
                            const count = tabCounts[item.key] ?? 0;
                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => setStatusFilter(item.key)}
                                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                                        active
                                            ? "bg-textPrimary text-primary font-semibold shadow-xs"
                                            : "border border-borderColor bg-primary text-textSecondary hover:text-textPrimary dark:bg-[#141414]"
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${
                                            active
                                                ? "bg-white/20 text-primary"
                                                : "bg-secondary text-textMuted"
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}

                        {statusFilter === "pending_confirm" && (
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-accentGold/20 border border-accentGold/40 px-3 py-1.5 text-xs font-semibold text-accentGold">
                                <span>Chờ xác nhận (Chờ XN & Đã TT)</span>
                                <button
                                    type="button"
                                    onClick={() => setStatusFilter("all")}
                                    className="hover:text-textPrimary cursor-pointer"
                                    aria-label="Bỏ lọc chờ xác nhận"
                                >
                                    <X size={13} />
                                </button>
                            </span>
                        )}
                    </div>

                    <span className="hidden lg:inline shrink-0 text-xs text-textMuted tabular-nums">
                        Tìm thấy <strong className="text-textPrimary">{totalOrders}</strong> đơn
                    </span>
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full min-w-[780px] text-sm">
                        <thead className="bg-primary/80 text-[11px] font-bold uppercase tracking-wider text-textMuted dark:bg-[#141414]">
                            <tr>
                                <th className="px-4 py-3 text-left">Mã đơn & Thời gian</th>
                                <th className="px-4 py-3 text-left">Khách hàng</th>
                                <th className="px-4 py-3 text-left">Tổng tiền & PTTT</th>
                                <th className="px-4 py-3 text-left">Trạng thái</th>
                                <th className="px-4 py-3 text-right">Thao tác nhanh</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor">
                            {loading ? (
                                [...Array(5)].map((_, idx) => (
                                    <tr key={`staff-order-skel-${idx}`} className="animate-pulse">
                                        <td className="px-4 py-3.5"><div className="h-4 w-32 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-4 w-36 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-4 w-24 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-5 w-24 rounded-md bg-tertiary" /></td>
                                        <td className="px-4 py-3.5 text-right"><div className="ml-auto h-8 w-24 rounded-lg bg-tertiary" /></td>
                                    </tr>
                                ))
                            ) : paginatedOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12 text-center text-textMuted">
                                        <p className="text-sm font-semibold text-textSecondary">
                                            Không tìm thấy đơn hàng nào
                                        </p>
                                        <p className="mt-1 text-xs">
                                            Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedOrders.map((order) => {
                                    const meta = getOrderStatusMeta(order.orderStatus);
                                    const quickAction = getOrderPrimaryQuickAction(order);
                                    const isBusy = !!busyOrderIds[order.orderId];
                                    const isSelected = selectedOrderId === order.orderId;

                                    return (
                                        <tr
                                            key={order.orderId}
                                            onClick={() => onOpenOrderDetail(order.orderId)}
                                            className={`cursor-pointer transition-colors hover:bg-primary/70 dark:hover:bg-[#222222] ${
                                                isSelected ? "bg-[#f4efe7]/70 dark:bg-[#22201d]" : ""
                                            }`}
                                        >
                                            <td className="px-4 py-3.5">
                                                <p className="font-mono font-bold text-textPrimary">
                                                    #{order.orderCode}
                                                </p>
                                                <p className="mt-0.5 text-xs text-textMuted">
                                                    {formatDateTime(order.createdAt)}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="font-medium text-textPrimary truncate max-w-[200px]">
                                                    {order.customerName || "Khách hàng"}
                                                </p>
                                                <p className="mt-0.5 text-xs text-textMuted">
                                                    {order.customerPhone || "—"}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="font-bold text-textPrimary tabular-nums">
                                                    {formatVND(order.totalAmount)}
                                                </p>
                                                <p className="mt-0.5 text-xs uppercase text-textMuted">
                                                    {order.paymentMethod || "—"}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-semibold ${meta.color}`}
                                                >
                                                    {meta.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center justify-end gap-2">
                                                    {quickAction && (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleQuickAction(order, quickAction);
                                                            }}
                                                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                                                                quickAction.type === "confirm"
                                                                    ? "bg-textPrimary text-primary hover:opacity-90"
                                                                    : "border border-accentGold/40 bg-accentGold/15 text-accentGold hover:bg-accentGold hover:text-black"
                                                            }`}
                                                        >
                                                            {isBusy && <Loader2 size={12} className="animate-spin" />}
                                                            <span>{quickAction.label}</span>
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onOpenOrderDetail(order.orderId);
                                                        }}
                                                        className="inline-flex items-center gap-1 rounded-xl border border-borderColor bg-primary px-2.5 py-1.5 text-xs font-medium text-textSecondary hover:border-accentGold hover:text-textPrimary cursor-pointer dark:bg-[#141414]"
                                                    >
                                                        <Eye size={13} />
                                                        <span>Chi tiết</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card List */}
                <div className="md:hidden divide-y divide-borderColor">
                    {loading ? (
                        <div className="p-3.5 space-y-3">
                            {[...Array(4)].map((_, idx) => (
                                <div
                                    key={`mobile-order-skel-${idx}`}
                                    className="h-28 rounded-xl bg-tertiary/60 animate-pulse"
                                />
                            ))}
                        </div>
                    ) : paginatedOrders.length === 0 ? (
                        <div className="px-4 py-12 text-center text-textMuted">
                            <p className="text-sm font-semibold text-textSecondary">
                                Không tìm thấy đơn hàng nào
                            </p>
                            <p className="mt-1 text-xs">
                                Thử đổi bộ lọc hoặc từ khóa tìm kiếm
                            </p>
                        </div>
                    ) : (
                        paginatedOrders.map((order) => {
                            const meta = getOrderStatusMeta(order.orderStatus);
                            const quickAction = getOrderPrimaryQuickAction(order);
                            const isBusy = !!busyOrderIds[order.orderId];
                            const itemCount = Array.isArray(order.items) ? order.items.length : 0;

                            return (
                                <div
                                    key={order.orderId}
                                    onClick={() => onOpenOrderDetail(order.orderId)}
                                    className="p-3.5 space-y-2.5 active:bg-primary/60 cursor-pointer"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-sm font-bold text-textPrimary">
                                            #{order.orderCode}
                                        </span>
                                        <span
                                            className={`whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.color}`}
                                        >
                                            {meta.label}
                                        </span>
                                    </div>

                                    <div className="text-xs text-textSecondary space-y-0.5">
                                        <p className="font-medium text-textPrimary">
                                            {order.customerName || "Khách hàng"}
                                            {order.customerPhone ? ` · ${order.customerPhone}` : ""}
                                        </p>
                                        <p className="text-textMuted">
                                            {itemCount > 0 ? `${itemCount} sản phẩm · ` : ""}
                                            <span className="uppercase">{order.paymentMethod || "—"}</span>
                                            {" · "}
                                            {formatDateTime(order.createdAt)}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pt-1">
                                        <span className="text-sm font-bold text-textPrimary tabular-nums">
                                            {formatVND(order.totalAmount)}
                                        </span>

                                        <div className="flex items-center gap-2">
                                            {quickAction && (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleQuickAction(order, quickAction);
                                                    }}
                                                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                                                        quickAction.type === "confirm"
                                                            ? "bg-textPrimary text-primary"
                                                            : "border border-accentGold/40 bg-accentGold/15 text-accentGold"
                                                    }`}
                                                >
                                                    {isBusy && <Loader2 size={13} className="animate-spin" />}
                                                    <span>{quickAction.label}</span>
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onOpenOrderDetail(order.orderId);
                                                }}
                                                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-borderColor bg-primary px-3 py-2 text-xs font-medium text-textSecondary dark:bg-[#141414]"
                                            >
                                                Chi tiết
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Pagination Bar */}
                {totalOrders > 0 && (
                    <div className="border-t border-borderColor bg-primary/40 px-4 pb-4 pt-2 dark:bg-[#141414]/60">
                        <div className="flex items-center justify-between gap-3 pt-2 text-xs text-textSecondary">
                            <div className="flex items-center gap-2">
                                <span>Hiển thị:</span>
                                <select
                                    value={pageSize}
                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                    className="rounded-lg border border-borderColor bg-white px-2 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer dark:bg-[#1a1a1a]"
                                >
                                    <option value={10}>10 đơn</option>
                                    <option value={20}>20 đơn</option>
                                    <option value={50}>50 đơn</option>
                                </select>
                            </div>
                        </div>
                        <ManagerPagination
                            currentPage={safeCurrentPage}
                            totalItems={totalOrders}
                            itemsPerPage={pageSize}
                            onPageChange={setCurrentPage}
                            itemLabel="đơn hàng"
                        />
                    </div>
                )}
            </div>

            {/* Mobile Filter Bottom Sheet */}
            <StaffSlideOver
                isOpen={mobileFilterOpen}
                onClose={() => setMobileFilterOpen(false)}
                title="Bộ lọc đơn hàng"
                subtitle="Lọc theo thời gian, thanh toán và sắp xếp"
                footer={
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                handleResetFilters();
                                setMobileFilterOpen(false);
                            }}
                            className="flex-1 rounded-xl border border-borderColor bg-white py-2.5 text-xs font-semibold text-textSecondary dark:bg-[#222222]"
                        >
                            Đặt lại
                        </button>
                        <button
                            type="button"
                            onClick={() => setMobileFilterOpen(false)}
                            className="flex-1 rounded-xl bg-textPrimary py-2.5 text-xs font-semibold text-primary"
                        >
                            Áp dụng ({totalOrders})
                        </button>
                    </div>
                }
            >
                <div className="space-y-4 text-xs">
                    <div>
                        <p className="mb-2 font-bold uppercase tracking-wider text-textMuted">
                            Khoảng thời gian
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {STAFF_DATE_PRESETS.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => {
                                        setDatePreset(p.id);
                                        if (p.id !== "custom") {
                                            setStartDate("");
                                            setEndDate("");
                                        }
                                    }}
                                    className={`rounded-xl px-3 py-2.5 text-left font-medium ${
                                        datePreset === p.id
                                            ? "bg-textPrimary text-primary font-semibold"
                                            : "border border-borderColor bg-primary text-textSecondary dark:bg-[#222222]"
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                        {datePreset === "custom" && (
                            <div className="mt-2.5 grid grid-cols-2 gap-2">
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="rounded-xl border border-borderColor bg-primary px-3 py-2 text-xs text-textPrimary dark:bg-[#222222]"
                                />
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="rounded-xl border border-borderColor bg-primary px-3 py-2 text-xs text-textPrimary dark:bg-[#222222]"
                                />
                            </div>
                        )}
                    </div>

                    <div>
                        <p className="mb-2 font-bold uppercase tracking-wider text-textMuted">
                            Phương thức thanh toán
                        </p>
                        <select
                            value={paymentFilter}
                            onChange={(e) => setPaymentFilter(e.target.value)}
                            className="w-full rounded-xl border border-borderColor bg-primary px-3 py-2.5 text-xs text-textPrimary dark:bg-[#222222]"
                        >
                            {STAFF_PAYMENT_FILTERS.map((opt) => (
                                <option key={opt.key} value={opt.key}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <p className="mb-2 font-bold uppercase tracking-wider text-textMuted">
                            Sắp xếp
                        </p>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full rounded-xl border border-borderColor bg-primary px-3 py-2.5 text-xs text-textPrimary dark:bg-[#222222]"
                        >
                            <option value="newest">Mới nhất trước</option>
                            <option value="oldest">Cũ nhất trước</option>
                            <option value="amount_desc">Tổng tiền cao nhất</option>
                            <option value="amount_asc">Tổng tiền thấp nhất</option>
                        </select>
                    </div>
                </div>
            </StaffSlideOver>

            {/* Order Detail Slide-Over Drawer */}
            <StaffSlideOver
                isOpen={!!selectedOrderId}
                onClose={onCloseOrderDetail}
                title={orderDetail ? `Đơn #${orderDetail.orderCode}` : "Chi tiết đơn hàng"}
                subtitle={orderDetail ? formatDateTime(orderDetail.createdAt) : "Đang tải thông tin..."}
                headerBadge={
                    orderDetail && (
                        <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                getOrderStatusMeta(orderDetail.orderStatus).color
                            }`}
                        >
                            {getOrderStatusMeta(orderDetail.orderStatus).label}
                        </span>
                    )
                }
                footer={renderDetailFooter()}
            >
                {loadingDetail ? (
                    <div className="flex flex-col items-center justify-center py-16 text-textMuted">
                        <Loader2 size={24} className="animate-spin text-accentGold mb-2" />
                        <span className="text-xs">Đang tải chi tiết đơn hàng...</span>
                    </div>
                ) : orderDetail ? (
                    <>
                        {/* Order Progress Stepper */}
                        {detailStatus === "cancelled" ? (
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                                Đơn hàng này đã bị hủy.
                            </div>
                        ) : (
                            <div className="rounded-xl border border-borderColor bg-primary/60 p-3.5 dark:bg-[#1e1e1e]">
                                <div className="grid grid-cols-4 gap-1.5">
                                    {ORDER_STEPS.map((step, idx) => {
                                        const currentStep = getOrderStepIndex(orderDetail);
                                        const done = idx <= currentStep;
                                        return (
                                            <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                                                <div
                                                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                                                        done
                                                            ? "bg-accentGold text-black"
                                                            : "border border-borderColor bg-white text-textMuted dark:bg-[#141414]"
                                                    }`}
                                                >
                                                    {idx + 1}
                                                </div>
                                                <span
                                                    className={`text-[10px] leading-tight ${
                                                        done ? "font-semibold text-textPrimary" : "text-textMuted"
                                                    }`}
                                                >
                                                    {step.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Customer Shipping Card */}
                        <div className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2 text-xs dark:bg-[#1e1e1e]">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-textMuted">
                                Thông tin người nhận
                            </p>
                            <div className="flex items-center gap-2 text-textPrimary font-medium">
                                <User size={14} className="text-accentGold shrink-0" />
                                <span>{orderDetail.customerName || "—"}</span>
                            </div>
                            <div className="flex items-center gap-2 text-textSecondary">
                                <Phone size={14} className="text-accentGold shrink-0" />
                                <span>{orderDetail.customerPhone || "—"}</span>
                            </div>
                            <div className="flex items-start gap-2 text-textSecondary">
                                <MapPin size={14} className="text-accentGold shrink-0 mt-0.5" />
                                <span className="leading-relaxed">
                                    {orderDetail.customerAddress || "—"}
                                </span>
                            </div>
                        </div>

                        {/* Tracking Box */}
                        {orderDetail.trackingCode && (
                            <div className="rounded-xl border border-purple-500/25 bg-purple-500/10 p-3.5 text-xs">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                                    Mã vận đơn GHN
                                </p>
                                <p className="mt-1 font-mono text-sm font-bold text-textPrimary">
                                    {orderDetail.trackingCode}
                                </p>
                            </div>
                        )}

                        {/* Packed Items */}
                        <div className="space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-textMuted">
                                <Package size={14} className="text-accentGold" />
                                <span>Sản phẩm đóng gói ({orderDetail.items?.length || 0})</span>
                            </div>

                            <div className="space-y-2">
                                {orderDetail.items?.map((item, idx) => (
                                    <div
                                        key={`${item.productName}-${idx}`}
                                        className="flex gap-3 rounded-xl border border-borderColor bg-primary/50 p-2.5 text-xs dark:bg-[#1e1e1e]"
                                    >
                                        {item.imageUrl && (
                                            <img
                                                src={item.imageUrl}
                                                alt={item.productName}
                                                className="h-12 w-12 shrink-0 rounded-lg border border-borderColor object-cover"
                                            />
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="font-semibold text-textPrimary line-clamp-2">
                                                    {item.productName}
                                                </p>
                                                <span className="font-semibold text-textPrimary tabular-nums whitespace-nowrap">
                                                    {formatVND(item.unitPrice)}
                                                </span>
                                            </div>
                                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                {item.color && (
                                                    <span className="rounded-md border border-borderColor bg-white px-1.5 py-0.5 text-[10px] text-textSecondary dark:bg-[#141414]">
                                                        Màu: {item.color}
                                                    </span>
                                                )}
                                                {item.size && (
                                                    <span className="rounded-md border border-borderColor bg-white px-1.5 py-0.5 text-[10px] text-textSecondary dark:bg-[#141414]">
                                                        Size: {item.size}
                                                    </span>
                                                )}
                                                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                                    SL: {item.quantity}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payment Breakdown */}
                        <div className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-1.5 text-xs dark:bg-[#1e1e1e]">
                            <div className="flex justify-between text-textSecondary">
                                <span>Phương thức thanh toán</span>
                                <span className="font-semibold uppercase text-textPrimary">
                                    {orderDetail.paymentMethod || "—"}
                                </span>
                            </div>
                            <div className="flex justify-between text-textSecondary">
                                <span>Phí vận chuyển</span>
                                <span className="tabular-nums">{formatVND(orderDetail.shippingFee)}</span>
                            </div>
                            <div className="flex justify-between border-t border-borderColor pt-2 text-sm font-bold text-textPrimary">
                                <span>Tổng thanh toán</span>
                                <span className="tabular-nums text-accentGold">
                                    {formatVND(orderDetail.totalAmount)}
                                </span>
                            </div>
                        </div>
                    </>
                ) : null}
            </StaffSlideOver>

            {/* Confirm Cancel Order Modal */}
            <ConfirmModal
                isOpen={!!cancelTargetOrder}
                title="Xác nhận hủy đơn hàng"
                message={
                    cancelTargetOrder
                        ? `Bạn có chắc chắn muốn hủy đơn hàng #${cancelTargetOrder.orderCode}? Hành động này không thể hoàn tác.`
                        : ""
                }
                confirmText="Xác nhận hủy"
                cancelText="Quay lại"
                onCancel={() => setCancelTargetOrder(null)}
                onConfirm={() => {
                    const targetId = cancelTargetOrder?.orderId;
                    setCancelTargetOrder(null);
                    if (targetId) {
                        onUpdateOrderStatus(targetId, "cancelled");
                    }
                }}
            />
        </div>
    );
}
