import { useMemo, useState } from "react";
import {
    Check,
    Eye,
    Loader2,
    PackageCheck,
    RefreshCw,
    RotateCcw,
    Search,
    Truck,
    X,
    XCircle,
} from "lucide-react";
import ManagerPagination from "../manager/ManagerPagination";
import ReturnRejectModal from "../manager/ReturnRejectModal";
import StaffSlideOver from "./StaffSlideOver";
import {
    STAFF_RETURN_STATUS_TABS,
    filterStaffReturns,
    formatDateTime,
    formatVND,
    getReturnStatusMeta,
} from "../../utils/staffDashboardHelpers";

const RETURN_STEPS = [
    { key: "pending", label: "Chờ duyệt" },
    { key: "approved", label: "Đã duyệt" },
    { key: "returning", label: "Đang gửi về" },
    { key: "received", label: "Đã nhận kho" },
    { key: "refunded", label: "Hoàn tiền" },
];

function getReturnStepIndex(status) {
    const s = String(status || "").toLowerCase();
    const idx = RETURN_STEPS.findIndex((step) => step.key === s);
    return idx >= 0 ? idx : 0;
}

export default function StaffReturnsView({
    returns = [],
    loading = false,
    isRefreshing = false,
    onRefresh,
    selectedReturnId,
    returnDetail,
    onOpenReturnDetail,
    onCloseReturnDetail,
    onApproveReturn,
    onRejectReturn,
    onMarkReturning,
    onMarkReceived,
    processingReturn = false,
}) {
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [rejectTarget, setRejectTarget] = useState(null);

    const tabCounts = useMemo(() => {
        const list = Array.isArray(returns) ? returns : [];
        const counts = {
            all: list.length,
            pending: 0,
            approved: 0,
            rejected: 0,
            returning: 0,
            received: 0,
            refunded: 0,
        };
        for (const item of list) {
            const st = String(item?.returnStatus || "").toLowerCase();
            if (Object.hasOwn(counts, st)) {
                counts[st] += 1;
            }
        }
        return counts;
    }, [returns]);

    const filteredReturns = useMemo(
        () => filterStaffReturns(returns, { statusFilter, searchQuery }),
        [returns, statusFilter, searchQuery]
    );

    const filterKey = `${statusFilter}|${searchQuery}`;
    const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
    if (filterKey !== prevFilterKey) {
        setPrevFilterKey(filterKey);
        setCurrentPage(1);
    }

    const totalReturns = filteredReturns.length;
    const totalPages = Math.ceil(totalReturns / pageSize) || 1;
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const paginatedReturns = useMemo(() => {
        const start = (safeCurrentPage - 1) * pageSize;
        return filteredReturns.slice(start, start + pageSize);
    }, [filteredReturns, safeCurrentPage, pageSize]);

    const handleConfirmReject = async (rejectReason) => {
        if (!rejectTarget) return;
        const ok = await onRejectReturn(rejectTarget.returnId, rejectReason);
        if (ok) {
            setRejectTarget(null);
        }
    };

    const renderReturnFooter = () => {
        if (!returnDetail) return null;
        const st = String(returnDetail.returnStatus || "").toLowerCase();

        if (st === "pending") {
            return (
                <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                        type="button"
                        disabled={processingReturn}
                        onClick={() => onApproveReturn(returnDetail.returnId)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-textPrimary px-4 py-2.5 text-xs font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                        {processingReturn ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        <span>Duyệt yêu cầu</span>
                    </button>
                    <button
                        type="button"
                        disabled={processingReturn}
                        onClick={() => setRejectTarget(returnDetail)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer dark:text-rose-400"
                    >
                        <XCircle size={14} />
                        <span>Từ chối</span>
                    </button>
                </div>
            );
        }

        if (st === "approved") {
            return (
                <button
                    type="button"
                    disabled={processingReturn}
                    onClick={() => onMarkReturning(returnDetail.returnId)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accentGold px-4 py-2.5 text-xs font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                    {processingReturn ? <Loader2 size={14} className="animate-spin" /> : <Truck size={14} />}
                    <span>Khách đã gửi hàng — Chuyển Đang hoàn trả</span>
                </button>
            );
        }

        if (st === "returning") {
            return (
                <button
                    type="button"
                    disabled={processingReturn}
                    onClick={() => onMarkReceived(returnDetail.returnId)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-700 hover:bg-orange-500/25 disabled:opacity-50 cursor-pointer dark:text-orange-300"
                >
                    {processingReturn ? <Loader2 size={14} className="animate-spin" /> : <PackageCheck size={14} />}
                    <span>Xác nhận đã nhận hàng trả về kho</span>
                </button>
            );
        }

        if (st === "received") {
            return (
                <p className="rounded-xl border border-orange-500/25 bg-orange-500/10 px-3 py-2 text-center text-xs font-medium text-orange-700 dark:text-orange-300">
                    Đã nhận hàng — chờ Manager xác nhận hoàn tiền
                </p>
            );
        }

        return (
            <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-textMuted">Yêu cầu đã xử lý xong</span>
                <button
                    type="button"
                    onClick={onCloseReturnDetail}
                    className="rounded-xl border border-borderColor bg-white px-4 py-2 text-xs font-semibold text-textPrimary dark:bg-[#222222]"
                >
                    Đóng
                </button>
            </div>
        );
    };

    return (
        <div className="space-y-4 sm:space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl">
                        Đổi & Trả hàng
                    </h1>
                    <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
                        Tiếp nhận, kiểm tra điều kiện và cập nhật trạng thái hàng hoàn về kho
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={loading || isRefreshing}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                >
                    <RefreshCw
                        size={14}
                        className={loading || isRefreshing ? "animate-spin text-accentGold" : ""}
                    />
                    <span>Làm mới</span>
                </button>
            </div>

            {/* Search */}
            <div className="rounded-2xl border border-borderColor bg-white p-3.5 sm:p-4 shadow-xs dark:bg-[#1a1a1a]">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textMuted" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Tìm theo mã đơn (#VLR...), mã yêu cầu hoặc lý do..."
                        className="w-full rounded-xl border border-borderColor bg-primary pl-9 pr-8 py-2.5 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            aria-label="Xóa tìm kiếm"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Status Tabs + Table / Cards */}
            <div className="rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
                <div className="flex items-center justify-between gap-3 border-b border-borderColor px-3 py-2.5 sm:px-4">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                        {STAFF_RETURN_STATUS_TABS.map((tabItem) => {
                            const active = statusFilter === tabItem.key;
                            const count = tabCounts[tabItem.key] ?? 0;
                            return (
                                <button
                                    key={tabItem.key}
                                    type="button"
                                    onClick={() => setStatusFilter(tabItem.key)}
                                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                                        active
                                            ? "bg-textPrimary text-primary font-semibold shadow-xs"
                                            : "border border-borderColor bg-primary text-textSecondary hover:text-textPrimary dark:bg-[#141414]"
                                    }`}
                                >
                                    <span>{tabItem.label}</span>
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
                    </div>

                    <span className="hidden lg:inline shrink-0 text-xs text-textMuted tabular-nums">
                        Tìm thấy <strong className="text-textPrimary">{totalReturns}</strong> yêu cầu
                    </span>
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full min-w-[680px] text-sm">
                        <thead className="bg-primary/80 text-[11px] font-bold uppercase tracking-wider text-textMuted dark:bg-[#141414]">
                            <tr>
                                <th className="px-4 py-3 text-left">Mã đơn</th>
                                <th className="px-4 py-3 text-left">Lý do yêu cầu</th>
                                <th className="px-4 py-3 text-left">Ngày yêu cầu</th>
                                <th className="px-4 py-3 text-left">Trạng thái</th>
                                <th className="px-4 py-3 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor">
                            {loading ? (
                                [...Array(4)].map((_, idx) => (
                                    <tr key={`ret-skel-${idx}`} className="animate-pulse">
                                        <td className="px-4 py-3.5"><div className="h-4 w-28 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-4 w-48 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-4 w-28 rounded bg-tertiary" /></td>
                                        <td className="px-4 py-3.5"><div className="h-5 w-24 rounded-md bg-tertiary" /></td>
                                        <td className="px-4 py-3.5 text-right"><div className="ml-auto h-8 w-20 rounded-lg bg-tertiary" /></td>
                                    </tr>
                                ))
                            ) : paginatedReturns.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12 text-center text-textMuted">
                                        <RotateCcw size={24} className="mx-auto mb-2 opacity-40" />
                                        <p className="text-sm font-semibold text-textSecondary">
                                            Không có yêu cầu trả hàng nào
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedReturns.map((ret) => {
                                    const meta = getReturnStatusMeta(ret.returnStatus);
                                    const isSelected = selectedReturnId === ret.returnId;
                                    return (
                                        <tr
                                            key={ret.returnId}
                                            onClick={() => onOpenReturnDetail(ret)}
                                            className={`cursor-pointer transition-colors hover:bg-primary/70 dark:hover:bg-[#222222] ${
                                                isSelected ? "bg-[#f4efe7]/70 dark:bg-[#22201d]" : ""
                                            }`}
                                        >
                                            <td className="px-4 py-3.5 font-mono font-bold text-textPrimary">
                                                #{ret.orderCode}
                                            </td>
                                            <td className="px-4 py-3.5 text-textSecondary max-w-[280px]">
                                                <p className="line-clamp-1">{ret.reason || "—"}</p>
                                            </td>
                                            <td className="px-4 py-3.5 text-xs text-textMuted whitespace-nowrap">
                                                {formatDateTime(ret.createdAt)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-semibold ${meta.color}`}
                                                >
                                                    {meta.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onOpenReturnDetail(ret);
                                                    }}
                                                    className="inline-flex items-center gap-1 rounded-xl border border-borderColor bg-primary px-2.5 py-1.5 text-xs font-medium text-textSecondary hover:border-accentGold hover:text-textPrimary cursor-pointer dark:bg-[#141414]"
                                                >
                                                    <Eye size={13} />
                                                    <span>Xử lý</span>
                                                </button>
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
                            {[...Array(3)].map((_, idx) => (
                                <div
                                    key={`ret-mobile-skel-${idx}`}
                                    className="h-24 rounded-xl bg-tertiary/60 animate-pulse"
                                />
                            ))}
                        </div>
                    ) : paginatedReturns.length === 0 ? (
                        <div className="px-4 py-12 text-center text-textMuted">
                            <p className="text-sm font-semibold text-textSecondary">
                                Không có yêu cầu trả hàng nào
                            </p>
                        </div>
                    ) : (
                        paginatedReturns.map((ret) => {
                            const meta = getReturnStatusMeta(ret.returnStatus);
                            return (
                                <div
                                    key={ret.returnId}
                                    onClick={() => onOpenReturnDetail(ret)}
                                    className="p-3.5 space-y-2 active:bg-primary/60 cursor-pointer"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-sm font-bold text-textPrimary">
                                            #{ret.orderCode}
                                        </span>
                                        <span
                                            className={`whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.color}`}
                                        >
                                            {meta.label}
                                        </span>
                                    </div>
                                    <p className="text-xs text-textSecondary line-clamp-2">
                                        {ret.reason || "—"}
                                    </p>
                                    <div className="flex items-center justify-between pt-1 text-[11px] text-textMuted">
                                        <span>{formatDateTime(ret.createdAt)}</span>
                                        <span className="font-semibold text-accentGold">Xem & Xử lý →</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Pagination */}
                {totalReturns > 0 && (
                    <div className="border-t border-borderColor bg-primary/40 px-4 pb-4 pt-2 dark:bg-[#141414]/60">
                        <ManagerPagination
                            currentPage={safeCurrentPage}
                            totalItems={totalReturns}
                            itemsPerPage={pageSize}
                            onPageChange={setCurrentPage}
                            itemLabel="yêu cầu"
                        />
                    </div>
                )}
            </div>

            {/* Return Detail Slide-Over */}
            <StaffSlideOver
                isOpen={!!returnDetail}
                onClose={onCloseReturnDetail}
                title={returnDetail ? `Yêu cầu #${returnDetail.returnId}` : "Chi tiết trả hàng"}
                subtitle={returnDetail ? `Đơn hàng #${returnDetail.orderCode}` : ""}
                headerBadge={
                    returnDetail && (
                        <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                getReturnStatusMeta(returnDetail.returnStatus).color
                            }`}
                        >
                            {getReturnStatusMeta(returnDetail.returnStatus).label}
                        </span>
                    )
                }
                footer={renderReturnFooter()}
            >
                {returnDetail && (
                    <>
                        {/* Return Lifecycle Stepper */}
                        {String(returnDetail.returnStatus || "").toLowerCase() === "rejected" ? (
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                                <p className="font-semibold">Yêu cầu đã bị từ chối</p>
                                {returnDetail.rejectReason && (
                                    <p className="mt-1">Lý do: {returnDetail.rejectReason}</p>
                                )}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-borderColor bg-primary/60 p-3.5 dark:bg-[#1e1e1e]">
                                <div className="grid grid-cols-5 gap-1">
                                    {RETURN_STEPS.map((step, idx) => {
                                        const currentIdx = getReturnStepIndex(returnDetail.returnStatus);
                                        const done = idx <= currentIdx;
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

                        {/* Reason & Description */}
                        <div className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2 text-xs dark:bg-[#1e1e1e]">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-textMuted">
                                Thông tin yêu cầu
                            </p>
                            <p className="text-textSecondary">
                                Mã đơn hàng:{" "}
                                <strong className="font-mono text-textPrimary">#{returnDetail.orderCode}</strong>
                            </p>
                            <p className="text-textSecondary">
                                Ngày gửi:{" "}
                                <span className="text-textPrimary">{formatDateTime(returnDetail.createdAt)}</span>
                            </p>
                            <p className="text-textSecondary">
                                Lý do: <strong className="text-textPrimary">{returnDetail.reason || "—"}</strong>
                            </p>
                            {returnDetail.description && (
                                <p className="text-textSecondary leading-relaxed">
                                    Mô tả: <span className="text-textPrimary">{returnDetail.description}</span>
                                </p>
                            )}
                        </div>

                        {/* Returned Items */}
                        <div className="space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-textMuted">
                                Sản phẩm yêu cầu trả
                            </p>
                            {returnDetail.items?.length ? (
                                returnDetail.items.map((item, idx) => (
                                    <div
                                        key={`${item.orderItemId}-${idx}`}
                                        className="flex items-center justify-between rounded-xl border border-borderColor bg-primary/50 px-3.5 py-2.5 text-xs dark:bg-[#1e1e1e]"
                                    >
                                        <span className="font-medium text-textPrimary">
                                            {item.productName || `OrderItem #${item.orderItemId}`}
                                        </span>
                                        <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                                            SL: {item.quantity}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-textMuted">Không có chi tiết sản phẩm.</p>
                            )}
                        </div>

                        {/* Refund summary if available */}
                        {returnDetail.refundAmount && (
                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs space-y-1">
                                <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                                    Số tiền hoàn: {formatVND(returnDetail.refundAmount)}
                                </p>
                                {returnDetail.refundTransactionCode && (
                                    <p className="text-textSecondary">
                                        Mã GD hoàn: <span className="font-mono">{returnDetail.refundTransactionCode}</span>
                                    </p>
                                )}
                            </div>
                        )}
                    </>
                )}
            </StaffSlideOver>

            {/* Return Reject Modal (replaces window.prompt) */}
            <ReturnRejectModal
                isOpen={!!rejectTarget}
                returnItem={rejectTarget}
                submitting={processingReturn}
                onClose={() => setRejectTarget(null)}
                onConfirm={handleConfirmReject}
            />
        </div>
    );
}
