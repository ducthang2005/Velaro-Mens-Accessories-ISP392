import { useCallback, useEffect, useRef, useState } from "react";
import ConfirmModal from "../../components/common/ConfirmModal";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import ReturnRejectModal from "../../components/manager/ReturnRejectModal";
import ManagerPagination from "../../components/manager/ManagerPagination";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const formatVND = (amount) => {
    if (!amount) return "";
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
};

const formatDate = (dt) => {
    if (!dt) return "Không xác định";
    let dateObj;
    if (Array.isArray(dt)) {
        const [year, month, day, hour, minute, second] = dt;
        dateObj = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
    } else {
        dateObj = new Date(dt);
    }
    return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
    }).format(dateObj);
};

const getReturnStatusStyle = (status) => {
    switch (status) {
        case "pending": return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30";
        case "approved": return "bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-600/30 dark:border-cyan-500/30";
        case "rejected": return "bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30";
        case "returning": return "bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-600/30 dark:border-purple-500/30";
        case "received": return "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-600/30 dark:border-orange-500/30";
        case "refunded": return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30";
        default: return "bg-tertiary/70 text-textSecondary border-borderColor";
    }
};

const getReturnStatusLabel = (status) => {
    switch (status) {
        case "pending": return "Chờ duyệt";
        case "approved": return "Đã duyệt";
        case "rejected": return "Đã từ chối";
        case "returning": return "Đang hoàn trả";
        case "received": return "Đã nhận hàng";
        case "refunded": return "Hoàn trả thành công";
        default: return status || "—";
    }
};

export default function ReturnManagement({ isActive = true } = {}) {
    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
    const hasLoadedRef = useRef(false);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;

    const [selectedReturnId, setSelectedReturnId] = useState(null);
    const [returnDetail, setReturnDetail] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [refundCode, setRefundCode] = useState("");
    
    // Modal states
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [targetRefundId, setTargetRefundId] = useState(null);
    const [rejectModalOpen, setRejectModalOpen] = useState(false);
    const [targetRejectReturn, setTargetRejectReturn] = useState(null);

    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    const loadReturns = useCallback(async ({ isInitial = false, signal } = {}) => {
        try {
            const authToken = localStorage.getItem("token");
            const r = await fetch(`${API_BASE_URL}/staff/returns`, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${authToken}`,
                },
                signal,
            });
            if (r.status === 401 || r.status === 403) {
                setReturns([]);
                return;
            }
            const data = await r.json();
            setReturns(Array.isArray(data) ? data : []);
            hasLoadedRef.current = true;
        } catch (err) {
            if (err?.name !== "AbortError") {
                console.error(err);
            }
        } finally {
            if (isInitial && !signal?.aborted) setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isActive) return;

        const controller = new AbortController();
        void loadReturns({ isInitial: !hasLoadedRef.current, signal: controller.signal });

        const intervalId = setInterval(() => {
            void loadReturns({ isInitial: false, signal: controller.signal });
        }, 15000);

        return () => {
            controller.abort();
            clearInterval(intervalId);
        };
    }, [isActive, loadReturns]);

    const openDetail = (r) => {
        setSelectedReturnId(r.returnId);
        setReturnDetail(r);
        setRefundCode("");
    };

    const handleApprove = async (id) => {
        setProcessing(true);
        try {
            const { toast } = await import("react-toastify");
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/approve`, { method: "PUT", headers });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Duyệt thất bại");
            toast.success("Đã duyệt yêu cầu trả hàng");
            setReturns((prev) => prev.map((item) => item.returnId === id ? { ...item, returnStatus: "approved" } : item));
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "approved" } : prev);
            void loadReturns();
        } catch (e) {
            const { toast } = await import("react-toastify");
            toast.error(e.message);
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = (id) => {
        const found = returnDetail?.returnId === id ? returnDetail : returns.find((item) => item.returnId === id);
        setTargetRejectReturn(found || { returnId: id });
        setRejectModalOpen(true);
    };

    const executeReject = async (rejectReason) => {
        if (!targetRejectReturn?.returnId || !rejectReason) return;
        const id = targetRejectReturn.returnId;
        setProcessing(true);
        try {
            const { toast } = await import("react-toastify");
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/reject`, {
                method: "PUT", headers, body: JSON.stringify({ rejectReason }),
            });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Từ chối thất bại");
            toast.success("Đã từ chối yêu cầu trả hàng");
            setRejectModalOpen(false);
            setTargetRejectReturn(null);
            setReturns((prev) => prev.map((item) => item.returnId === id ? { ...item, returnStatus: "rejected", rejectReason } : item));
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "rejected", rejectReason } : prev);
            void loadReturns();
        } catch (e) {
            const { toast } = await import("react-toastify");
            toast.error(e.message);
        } finally {
            setProcessing(false);
        }
    };

    const handleMarkReturning = async (id) => {
        setProcessing(true);
        try {
            const { toast } = await import("react-toastify");
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/returning`, { method: "PUT", headers });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Cập nhật thất bại");
            toast.success("Đã chuyển sang trạng thái Đang hoàn trả");
            setReturns((prev) => prev.map((item) => item.returnId === id ? { ...item, returnStatus: "returning" } : item));
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "returning" } : prev);
            void loadReturns();
        } catch (e) {
            const { toast } = await import("react-toastify");
            toast.error(e.message);
        } finally {
            setProcessing(false);
        }
    };

    const handleMarkReceived = async (id) => {
        setProcessing(true);
        try {
            const { toast } = await import("react-toastify");
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/received`, { method: "PUT", headers });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Cập nhật thất bại");
            toast.success("Đã xác nhận nhận hàng trả về");
            setReturns((prev) => prev.map((item) => item.returnId === id ? { ...item, returnStatus: "received" } : item));
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "received" } : prev);
            void loadReturns();
        } catch (e) {
            const { toast } = await import("react-toastify");
            toast.error(e.message);
        } finally {
            setProcessing(false);
        }
    };

    const handleConfirmRefund = async (id) => {
        if (!refundCode.trim()) {
            const { toast } = await import("react-toastify");
            toast.error("Vui lòng nhập mã giao dịch chuyển khoản hoàn tiền");
            return;
        }

        setTargetRefundId(id);
        setConfirmModalOpen(true);
    };

    const executeConfirmRefund = async () => {
        setConfirmModalOpen(false);
        if (!targetRefundId) return;
        const id = targetRefundId;

        setProcessing(true);
        try {
            const { toast } = await import("react-toastify");
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/refund`, {
                method: "PUT", headers, body: JSON.stringify({ refundTransactionCode: refundCode }),
            });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Xác nhận hoàn tiền thất bại");
            toast.success("Hoàn trả thành công! Khách hàng đã nhận tiền.");
            setRefundCode("");
            setReturns((prev) => prev.map((item) => item.returnId === id ? { ...item, returnStatus: "refunded" } : item));
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "refunded" } : prev);
            void loadReturns();
        } catch (e) {
            const { toast } = await import("react-toastify");
            toast.error(e.message);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return <TablePageSkeleton title="Quản lý Yêu cầu trả hàng" />;
    }

    const pendingCount = returns.filter((r) => r.returnStatus === "pending").length;

    const filteredReturns = returns.filter((r) => {
        if (statusFilter !== "all" && r.returnStatus !== statusFilter) {
            return false;
        }
        const term = searchTerm.trim().toLowerCase();
        if (!term) return true;
        return (r.orderCode || "").toLowerCase().includes(term);
    });

    const currentReturns = filteredReturns.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const rowHeightClass = "h-[44px] min-h-[44px]";

    return (
        <div className="p-4 sm:p-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">
                        Quản lý Trả hàng / Hoàn tiền
                    </h1>
                    <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
                        Tổng số: <span className="text-textPrimary font-semibold">{filteredReturns.length}</span> yêu cầu
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-flex h-9 items-center px-3.5 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-600/30 dark:border-amber-500/30 text-xs sm:text-sm font-semibold tabular-nums">
                        {pendingCount} chờ duyệt
                    </span>
                </div>
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4 gap-3">
                {/* Search */}
                <div className="relative w-full lg:w-72 shrink-0">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z"
                        />
                    </svg>

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Tìm theo mã đơn hàng..."
                        className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
                    />

                    {searchTerm && (
                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setCurrentPage(1);
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs cursor-pointer"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Filter */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {[
                        "all",
                        "pending",
                        "approved",
                        "rejected",
                        "returning",
                        "received",
                        "refunded",
                    ].map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => {
                                setStatusFilter(s);
                                setCurrentPage(1);
                            }}
                            className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap transition cursor-pointer ${statusFilter === s
                                ? "bg-textPrimary text-primary shadow-xs"
                                : "bg-primary/70 text-textSecondary border border-borderColor hover:border-accentGold/60 hover:text-textPrimary dark:bg-[#141414]"
                                }`}
                        >
                            {s === "all"
                                ? "Tất cả"
                                : getReturnStatusLabel(s)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
                {/* Mobile Card View (< md) */}
                <div className="md:hidden space-y-3">
                    {currentReturns.length === 0 ? (
                        <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
                            {searchTerm ? "Không tìm thấy yêu cầu phù hợp" : "Không có yêu cầu trả hàng nào."}
                        </div>
                    ) : (
                        currentReturns.map((r) => (
                            <button
                                key={r.returnId}
                                type="button"
                                onClick={() => openDetail(r)}
                                className={`w-full text-left rounded-xl border p-3.5 space-y-2 transition-colors cursor-pointer ${
                                    selectedReturnId === r.returnId
                                        ? "border-accentGold bg-accentGold/5"
                                        : "border-borderColor bg-primary/50 hover:border-borderHover dark:bg-[#141414]"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-sm font-bold text-textPrimary tabular-nums">
                                        {r.orderCode}
                                    </span>
                                    <span className={`shrink-0 whitespace-nowrap py-0.5 px-2.5 rounded-full text-[11px] font-semibold border ${getReturnStatusStyle(r.returnStatus)}`}>
                                        {getReturnStatusLabel(r.returnStatus)}
                                    </span>
                                </div>

                                <p className="text-xs text-textPrimary line-clamp-2">
                                    {r.reason || "Không có lý do"}
                                </p>

                                <div className="flex items-center justify-between border-t border-borderColor/60 pt-2 text-[11px] text-textMuted">
                                    <span className="tabular-nums">{formatDate(r.createdAt)}</span>
                                    <span className="text-accentGold font-medium">Xem &amp; Xử lý →</span>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {/* Desktop & Tablet Table (>= md) */}
                <div className="hidden md:block flex-1 overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                    <table className="w-full min-w-[680px] text-sm text-textSecondary border-collapse">
                        <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Mã Đơn</th>
                                <th className="px-4 py-3 text-left font-semibold">Lý do</th>
                                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Ngày yêu cầu</th>
                                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor/50">
                            {currentReturns.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-8 text-textSecondary">
                                        {searchTerm ? "Không tìm thấy yêu cầu phù hợp" : "Không có yêu cầu trả hàng nào."}
                                    </td>
                                </tr>
                            ) : (
                                currentReturns.map((r) => (
                                    <tr
                                        key={r.returnId}
                                        onClick={() => openDetail(r)}
                                        className={`cursor-pointer hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass} ${selectedReturnId === r.returnId ? "bg-tertiary" : ""}`}
                                    >
                                        <td className={`px-4 py-2 align-middle font-mono font-semibold text-textPrimary whitespace-nowrap ${rowHeightClass}`}>
                                            {r.orderCode}
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-textSecondary max-w-[260px] truncate ${rowHeightClass}`} title={r.reason}>
                                            {r.reason}
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-textSecondary whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {formatDate(r.createdAt)}
                                        </td>
                                        <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>
                                            <span className={`inline-block py-1 px-2.5 rounded-md text-xs font-medium border whitespace-nowrap ${getReturnStatusStyle(r.returnStatus)}`}>
                                                {getReturnStatusLabel(r.returnStatus)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Responsive Detail Sheet (< lg modal/drawer, >= lg sticky right panel) */}
                {returnDetail && (
                    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 backdrop-blur-[1px] sm:items-center sm:p-4 lg:static lg:z-auto lg:block lg:w-80 xl:w-96 lg:shrink-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0">
                        <div
                            className="fixed inset-0 lg:hidden"
                            onClick={() => { setSelectedReturnId(null); setReturnDetail(null); }}
                            aria-hidden="true"
                        />
                        <div className="relative z-10 w-full max-h-[88vh] overflow-y-auto rounded-t-2xl border border-borderColor bg-white p-4 shadow-2xl sm:max-w-lg sm:rounded-2xl lg:max-h-none lg:overflow-visible lg:bg-secondary lg:shadow-none lg:sticky lg:top-20 flex flex-col gap-4 dark:bg-[#1a1a1a] lg:dark:bg-secondary">
                            <div className="flex items-center justify-between border-b border-borderColor pb-2.5 lg:border-0 lg:pb-0">
                                <h3 className="font-bold text-textPrimary">Yêu cầu #{returnDetail.returnId}</h3>
                                <button
                                    type="button"
                                    onClick={() => { setSelectedReturnId(null); setReturnDetail(null); }}
                                    className="rounded-lg px-2 py-1 text-xs font-medium text-textMuted hover:bg-tertiary hover:text-textPrimary cursor-pointer"
                                >
                                    ✕ Đóng
                                </button>
                            </div>

                            <div className="text-xs space-y-1.5">
                                <p className="text-textSecondary">Đơn hàng: <span className="text-textPrimary font-mono font-semibold">{returnDetail.orderCode}</span></p>
                                <p className="text-textSecondary">Lý do: <span className="text-textPrimary">{returnDetail.reason}</span></p>
                                {returnDetail.description && (
                                    <p className="text-textSecondary">Mô tả: <span className="text-textPrimary">{returnDetail.description}</span></p>
                                )}
                            </div>

                            <div className="text-xs space-y-2">
                                <p className="font-semibold text-textSecondary">Sản phẩm yêu cầu trả</p>
                                {returnDetail.items?.map((item, i) => (
                                    <div key={i} className="flex justify-between bg-tertiary/60 border border-borderColor rounded-lg p-2">
                                        <span className="text-textPrimary">OrderItem #{item.orderItemId}</span>
                                        <span className="text-amber-800 dark:text-amber-300 font-semibold">SL: {item.quantity}</span>
                                    </div>
                                ))}
                            </div>

                            <span className={`self-start px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap ${getReturnStatusStyle(returnDetail.returnStatus)}`}>
                                {getReturnStatusLabel(returnDetail.returnStatus)}
                            </span>

                            {returnDetail.rejectReason && (
                                <p className="text-xs text-red-700 dark:text-red-400 bg-red-500/15 border border-red-600/30 dark:border-red-500/30 rounded-lg p-2">
                                    Lý do từ chối: {returnDetail.rejectReason}
                                </p>
                            )}

                            {returnDetail.refundAmount && (
                                <div className="text-xs bg-emerald-500/15 border border-emerald-600/30 dark:border-emerald-500/30 rounded-lg p-2 space-y-0.5">
                                    <p className="text-emerald-800 dark:text-emerald-300 font-semibold tabular-nums">Số tiền hoàn: {formatVND(returnDetail.refundAmount)}</p>
                                    {returnDetail.refundTransactionCode && (
                                        <p className="text-textSecondary">Mã GD: {returnDetail.refundTransactionCode}</p>
                                    )}
                                </div>
                            )}

                            {returnDetail.returnStatus === "pending" && (
                                <div className="space-y-2">
                                    <button
                                        disabled={processing}
                                        onClick={() => handleApprove(returnDetail.returnId)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-600/30 dark:border-cyan-500/30 hover:bg-cyan-500/25 transition cursor-pointer"
                                    >
                                        ✓ Duyệt yêu cầu
                                    </button>
                                    <button
                                        disabled={processing}
                                        onClick={() => handleReject(returnDetail.returnId)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold border border-red-600/30 dark:border-red-500/30 text-red-700 dark:text-red-400 hover:bg-red-500/15 transition cursor-pointer"
                                    >
                                        × Từ chối
                                    </button>
                                </div>
                            )}

                            {returnDetail.returnStatus === "approved" && (
                                <button
                                    disabled={processing}
                                    onClick={() => handleMarkReturning(returnDetail.returnId)}
                                    className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-600/30 dark:border-purple-500/30 hover:bg-purple-500/25 transition cursor-pointer"
                                >
                                    📦 Khách đã gửi hàng — Chuyển &ldquo;Đang hoàn trả&rdquo;
                                </button>
                            )}

                            {returnDetail.returnStatus === "returning" && (
                                <button
                                    disabled={processing}
                                    onClick={() => handleMarkReceived(returnDetail.returnId)}
                                    className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-orange-500/15 text-orange-800 dark:text-orange-300 border border-orange-600/30 dark:border-orange-500/30 hover:bg-orange-500/25 transition cursor-pointer"
                                >
                                    📥 Xác nhận đã nhận hàng trả về
                                </button>
                            )}

                            {returnDetail.returnStatus === "received" && (
                                <div className="space-y-2">
                                    <p className="text-xs font-medium text-textSecondary">Xác nhận hoàn tiền (chuyển khoản thủ công)</p>
                                    <input
                                        type="text"
                                        value={refundCode}
                                        onChange={(e) => setRefundCode(e.target.value)}
                                        placeholder="Nhập mã giao dịch chuyển khoản..."
                                        className="w-full bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted"
                                    />
                                    <button
                                        disabled={processing}
                                        onClick={() => handleConfirmRefund(returnDetail.returnId)}
                                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30 hover:bg-emerald-500/25 transition cursor-pointer"
                                    >
                                        💰 Xác nhận đã hoàn tiền
                                    </button>
                                </div>
                            )}

                            {["refunded", "rejected"].includes(returnDetail.returnStatus) && (
                                <p className="text-xs text-textMuted text-center py-2">Yêu cầu đã xử lý xong</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Pagination */}
            <ManagerPagination
                currentPage={currentPage}
                totalItems={filteredReturns.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                itemLabel="yêu cầu"
            />

            {/* Modals */}
            <ConfirmModal
                isOpen={confirmModalOpen}
                title="Xác nhận hoàn tiền"
                message="Bạn có chắc chắn đã hoàn tiền cho đơn hàng này? Hành động này sẽ gửi email thông báo cho khách hàng và không thể hoàn tác."
                onConfirm={executeConfirmRefund}
                onCancel={() => setConfirmModalOpen(false)}
                confirmText="Đồng ý, hoàn tiền"
            />
            <ReturnRejectModal
                isOpen={rejectModalOpen}
                returnItem={targetRejectReturn}
                submitting={processing}
                onClose={() => {
                    setRejectModalOpen(false);
                    setTargetRejectReturn(null);
                }}
                onConfirm={executeReject}
            />
        </div>
    );
}