import { Link } from "react-router-dom";
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    Headset,
    Loader2,
    PackageCheck,
    RefreshCw,
    RotateCcw,
    Truck,
} from "lucide-react";
import { ROUTES } from "../../constants/routes";
import {
    formatDateTime,
    formatVND,
    getOrderPrimaryQuickAction,
    getOrderStatusMeta,
    getReturnStatusMeta,
    getTicketStatusMeta,
} from "../../utils/staffDashboardHelpers";

export default function StaffOverviewView({
    metrics,
    loading = false,
    isRefreshing = false,
    lastUpdated = null,
    onRefresh,
    onQuickOrderAction,
    onOpenOrderDetail,
    busyOrderIds = {},
}) {
    const actionItems = [
        {
            key: "pendingConfirm",
            count: metrics.pendingConfirmCount,
            label: `${metrics.pendingConfirmCount} đơn chờ xác nhận`,
            to: `${ROUTES.STAFF_ORDERS}?status=pending_confirm`,
            dotClass: "bg-amber-500",
        },
        {
            key: "readyForGhn",
            count: metrics.readyForGhnCount,
            label: `${metrics.readyForGhnCount} đơn chờ giao GHN`,
            to: `${ROUTES.STAFF_ORDERS}?status=ready_ghn`,
            dotClass: "bg-orange-500",
        },
        {
            key: "openTickets",
            count: metrics.openTicketsCount,
            label: `${metrics.openTicketsCount} ticket chưa xử lý`,
            to: ROUTES.STAFF_SUPPORT,
            dotClass: "bg-rose-500",
        },
        {
            key: "pendingReturns",
            count: metrics.pendingReturnsCount,
            label: `${metrics.pendingReturnsCount} yêu cầu trả hàng`,
            to: ROUTES.STAFF_RETURNS,
            dotClass: "bg-rose-500",
        },
    ].filter((item) => item.count > 0);

    const kpiCards = [
        {
            id: "pendingConfirm",
            title: "Chờ xác nhận",
            value: metrics.pendingConfirmCount,
            subtitle: "Đơn mới & đã thanh toán",
            to: `${ROUTES.STAFF_ORDERS}?status=pending_confirm`,
            icon: Clock,
            accentClass: "text-amber-600 dark:text-amber-400",
            iconBgClass: "bg-amber-500/10 border-amber-500/20",
        },
        {
            id: "readyGhn",
            title: "Chờ giao GHN",
            value: metrics.readyForGhnCount,
            subtitle: "Đã xác nhận, chưa tạo vận đơn",
            to: `${ROUTES.STAFF_ORDERS}?status=ready_ghn`,
            icon: PackageCheck,
            accentClass: "text-orange-600 dark:text-orange-400",
            iconBgClass: "bg-orange-500/10 border-orange-500/20",
        },
        {
            id: "shipping",
            title: "Đang giao hàng",
            value: metrics.shippingCount,
            subtitle: `Trên tổng ${metrics.totalOrders} đơn hàng`,
            to: `${ROUTES.STAFF_ORDERS}?status=shipping`,
            icon: Truck,
            accentClass: "text-purple-600 dark:text-purple-400",
            iconBgClass: "bg-purple-500/10 border-purple-500/20",
        },
        {
            id: "supportReturns",
            title: "Hỗ trợ & Trả hàng",
            value: metrics.openTicketsCount + metrics.pendingReturnsCount,
            subtitle: `${metrics.openTicketsCount} ticket mở · ${metrics.pendingReturnsCount} trả hàng`,
            to:
                metrics.openTicketsCount > 0 || metrics.pendingReturnsCount === 0
                    ? ROUTES.STAFF_SUPPORT
                    : ROUTES.STAFF_RETURNS,
            icon: Headset,
            accentClass: "text-rose-600 dark:text-rose-400",
            iconBgClass: "bg-rose-500/10 border-rose-500/20",
        },
    ];

    return (
        <div className="space-y-5 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl lg:text-[28px]">
                        Tổng quan ca làm
                    </h1>
                    <p className="mt-1 text-xs text-textMuted sm:text-sm">
                        {lastUpdated
                            ? `Cập nhật lúc ${lastUpdated.toLocaleTimeString("vi-VN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit",
                              })} · Ưu tiên xử lý các hàng đợi bên dưới`
                            : "Theo dõi và xử lý nhanh đơn hàng, hỗ trợ khách hàng và đổi trả."}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={loading || isRefreshing}
                    className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                >
                    <RefreshCw
                        size={14}
                        className={loading || isRefreshing ? "animate-spin text-accentGold" : ""}
                    />
                    <span>{loading ? "Đang tải..." : isRefreshing ? "Đang đồng bộ..." : "Làm mới"}</span>
                </button>
            </div>

            {/* Action Needed Strip */}
            {loading ? (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-borderColor bg-white px-4 py-3 dark:bg-[#1a1a1a]">
                    <div className="h-4 w-28 animate-pulse rounded bg-tertiary" />
                    <div className="h-7 w-40 animate-pulse rounded-full bg-tertiary" />
                    <div className="h-7 w-44 animate-pulse rounded-full bg-tertiary" />
                </div>
            ) : (
                <div className="relative overflow-hidden rounded-2xl border border-borderColor bg-white px-4 py-3 shadow-xs dark:bg-[#1a1a1a]">
                    <span
                        aria-hidden="true"
                        className="absolute left-0 top-0 bottom-0 w-1 bg-accentGold"
                    />
                    <div className="flex flex-wrap items-center gap-2 pl-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-textSecondary mr-1">
                            Cần xử lý ngay:
                        </span>

                        {actionItems.length === 0 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 size={14} />
                                Tất cả hàng đợi trong ca đều đang ổn định
                            </span>
                        ) : (
                            actionItems.map((item) => (
                                <Link
                                    key={item.key}
                                    to={item.to}
                                    className="group inline-flex items-center gap-2 rounded-full border border-borderColor bg-primary px-3 py-1.5 text-xs font-medium text-textPrimary transition-all hover:border-accentGold hover:text-accentGold dark:bg-[#222222]"
                                >
                                    <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />
                                    <span className="tabular-nums">{item.label}</span>
                                    <ArrowRight
                                        size={13}
                                        className="text-textMuted transition-transform group-hover:translate-x-0.5 group-hover:text-accentGold"
                                    />
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* 4 Clickable Operational KPI Cards */}
            <div
                className={`grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 transition-opacity duration-200 ${
                    isRefreshing ? "opacity-75" : "opacity-100"
                }`}
            >
                {kpiCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.id}
                            to={card.to}
                            className="group rounded-2xl border border-borderColor bg-white p-4 sm:p-5 shadow-xs transition-all hover:border-accentGold/70 hover:shadow-sm dark:bg-[#1a1a1a]"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-textMuted">
                                    {card.title}
                                </p>
                                <span
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${card.iconBgClass}`}
                                >
                                    <Icon size={16} className={card.accentClass} />
                                </span>
                            </div>

                            {loading ? (
                                <div className="mt-3 space-y-2 animate-pulse">
                                    <div className="h-8 w-16 rounded-lg bg-tertiary" />
                                    <div className="h-3.5 w-28 rounded bg-tertiary" />
                                </div>
                            ) : (
                                <>
                                    <p
                                        className={`mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${card.accentClass}`}
                                    >
                                        {card.value}
                                    </p>
                                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-textMuted">
                                        <span className="truncate">{card.subtitle}</span>
                                        <ArrowRight
                                            size={13}
                                            className="shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:text-accentGold group-hover:opacity-100"
                                        />
                                    </div>
                                </>
                            )}
                        </Link>
                    );
                })}
            </div>

            {/* 2 Priority Queues */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left: Urgent Orders Queue */}
                <section className="lg:col-span-7 rounded-2xl border border-borderColor bg-white shadow-xs dark:bg-[#1a1a1a] overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between gap-3 border-b border-borderColor px-4 py-3.5 sm:px-5">
                        <div>
                            <h2 className="text-sm sm:text-base font-bold text-textPrimary">
                                Đơn hàng cần xử lý ngay
                            </h2>
                            <p className="text-xs text-textMuted">
                                Bấm xử lý 1 chạm hoặc chạm vào đơn để xem chi tiết đóng gói
                            </p>
                        </div>
                        <Link
                            to={ROUTES.STAFF_ORDERS}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-accentGold hover:underline shrink-0"
                        >
                            <span>Tất cả đơn</span>
                            <ArrowRight size={13} />
                        </Link>
                    </div>

                    <div className="divide-y divide-borderColor flex-1">
                        {loading ? (
                            <div className="p-4 space-y-3">
                                {[...Array(4)].map((_, i) => (
                                    <div
                                        key={`urgent-order-skel-${i}`}
                                        className="h-16 rounded-xl bg-tertiary/60 animate-pulse"
                                    />
                                ))}
                            </div>
                        ) : metrics.urgentOrders.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                                <CheckCircle2 size={28} className="text-emerald-500 mb-2" />
                                <p className="text-sm font-semibold text-textPrimary">
                                    Không có đơn hàng tồn đọng
                                </p>
                                <p className="text-xs text-textMuted mt-1">
                                    Tất cả đơn mới đều đã được xác nhận và bàn giao vận chuyển.
                                </p>
                            </div>
                        ) : (
                            metrics.urgentOrders.map((order) => {
                                const statusMeta = getOrderStatusMeta(order.orderStatus);
                                const quickAction = getOrderPrimaryQuickAction(order);
                                const isBusy = !!busyOrderIds[order.orderId];

                                return (
                                    <div
                                        key={order.orderId}
                                        onClick={() => onOpenOrderDetail(order.orderId)}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 sm:px-5 hover:bg-primary/60 dark:hover:bg-[#222222] transition-colors cursor-pointer"
                                    >
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-mono text-sm font-bold text-textPrimary">
                                                    #{order.orderCode}
                                                </span>
                                                <span
                                                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.color}`}
                                                >
                                                    {statusMeta.label}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-textSecondary flex-wrap">
                                                <span className="font-medium text-textPrimary truncate max-w-[180px]">
                                                    {order.customerName || "Khách hàng"}
                                                </span>
                                                {order.customerPhone && (
                                                    <span className="text-textMuted">· {order.customerPhone}</span>
                                                )}
                                                <span className="text-textMuted">
                                                    · {formatDateTime(order.createdAt)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                            <span className="text-sm font-bold text-textPrimary tabular-nums">
                                                {formatVND(order.totalAmount)}
                                            </span>

                                            {quickAction && (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onQuickOrderAction(order, quickAction);
                                                    }}
                                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                                                        quickAction.type === "confirm"
                                                            ? "bg-textPrimary text-primary hover:opacity-90"
                                                            : "border border-accentGold/40 bg-accentGold/15 text-accentGold hover:bg-accentGold hover:text-black"
                                                    }`}
                                                >
                                                    {isBusy && <Loader2 size={13} className="animate-spin" />}
                                                    <span>{quickAction.label}</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>

                {/* Right: Unassigned Tickets & Pending Returns */}
                <div className="lg:col-span-5 space-y-5">
                    {/* Support Queue */}
                    <section className="rounded-2xl border border-borderColor bg-white shadow-xs dark:bg-[#1a1a1a] overflow-hidden">
                        <div className="flex items-center justify-between gap-2 border-b border-borderColor px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2">
                                <Headset size={16} className="text-accentGold" />
                                <h2 className="text-sm font-bold text-textPrimary">
                                    Ticket chưa có người nhận
                                </h2>
                            </div>
                            <Link
                                to={ROUTES.STAFF_SUPPORT}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-accentGold hover:underline"
                            >
                                <span>Hộp thư</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="divide-y divide-borderColor">
                            {loading ? (
                                <div className="p-4 space-y-2.5">
                                    <div className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                                    <div className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                                </div>
                            ) : metrics.unassignedTickets.length === 0 ? (
                                <p className="px-4 py-6 text-center text-xs text-textMuted">
                                    Tất cả ticket đang mở đều đã có nhân viên phụ trách.
                                </p>
                            ) : (
                                metrics.unassignedTickets.map((ticket) => {
                                    const tMeta = getTicketStatusMeta(ticket.status);
                                    return (
                                        <Link
                                            key={ticket.ticketId}
                                            to={`${ROUTES.STAFF_SUPPORT}?ticketId=${ticket.ticketId}`}
                                            className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-primary/60 dark:hover:bg-[#222222] transition-colors"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-xs sm:text-sm font-semibold text-textPrimary truncate">
                                                    {ticket.title}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-textMuted truncate">
                                                    {ticket.customerName} · {formatDateTime(ticket.lastMessageAt || ticket.createdAt)}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tMeta.color}`}
                                            >
                                                {tMeta.label}
                                            </span>
                                        </Link>
                                    );
                                })
                            )}
                        </div>
                    </section>

                    {/* Pending Returns Queue */}
                    <section className="rounded-2xl border border-borderColor bg-white shadow-xs dark:bg-[#1a1a1a] overflow-hidden">
                        <div className="flex items-center justify-between gap-2 border-b border-borderColor px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2">
                                <RotateCcw size={16} className="text-accentGold" />
                                <h2 className="text-sm font-bold text-textPrimary">
                                    Yêu cầu trả hàng chờ duyệt
                                </h2>
                            </div>
                            <Link
                                to={ROUTES.STAFF_RETURNS}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-accentGold hover:underline"
                            >
                                <span>Xem tất cả</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="divide-y divide-borderColor">
                            {loading ? (
                                <div className="p-4 space-y-2.5">
                                    <div className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                                    <div className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                                </div>
                            ) : metrics.pendingReturnItems.length === 0 ? (
                                <p className="px-4 py-6 text-center text-xs text-textMuted">
                                    Không có yêu cầu trả hàng nào đang chờ duyệt.
                                </p>
                            ) : (
                                metrics.pendingReturnItems.map((ret) => {
                                    const rMeta = getReturnStatusMeta(ret.returnStatus);
                                    return (
                                        <Link
                                            key={ret.returnId}
                                            to={`${ROUTES.STAFF_RETURNS}?returnId=${ret.returnId}`}
                                            className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-primary/60 dark:hover:bg-[#222222] transition-colors"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-mono text-xs sm:text-sm font-semibold text-textPrimary">
                                                    #{ret.orderCode}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-textSecondary line-clamp-1">
                                                    {ret.reason}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${rMeta.color}`}
                                            >
                                                {rMeta.label}
                                            </span>
                                        </Link>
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
