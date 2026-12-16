import { useCallback, useEffect, useState } from "react";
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

export default function ReturnManagement() {
    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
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
        } catch (err) {
            if (err?.name !== "AbortError") {
                console.error(err);
            }
        } finally {
            if (isInitial) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        void loadReturns({ isInitial: true, signal: controller.signal });

        const intervalId = setInterval(() => {
            void loadReturns({ isInitial: false, signal: controller.signal });
        }, 5000);

        return () => {
            controller.abort();
            clearInterval(intervalId);
        };
    }, [loadReturns]);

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
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-textPrimary">
                    Quản lý Trả hàng / Hoàn tiền
                </h1>
                <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
                    Tổng số: <span className="text-textPrimary font-medium">{filteredReturns.length}</span> yêu cầu
                </div>
                <div className="flex items-center gap-2">
                    <button
                        className="h-10 px-4 rounded-lg bg-amber-500/15
        text-amber-800 dark:text-amber-300 border border-amber-600/30 dark:border-amber-500/30
        text-sm font-semibold"
                    >
                        {pendingCount} chờ duyệt
                    </button>
                </div>
            </div>

            {/* Search + Filter */}
            <div className="flex items-center justify-between mb-4 gap-4">

                {/* Search */}
                <div className="relative w-72">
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
                        className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
                    />

                    {searchTerm && (
                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setCurrentPage(1);
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Filter */}
                <div className="flex gap-2 overflow-x-auto">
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
                            onClick={() => {
                                setStatusFilter(s);
                                setCurrentPage(1);
                            }}
                            className={`px-2 py-1 text-[12.5px] rounded-lg font-medium whitespace-nowrap transition ${statusFilter === s
                                ? "bg-textPrimary text-primary"
                                : "bg-tertiary text-textSecondary border border-borderColor hover:bg-tertiary"
                                }`}
                        >
                            {s === "all"
                                ? "Tất cả"
                                : getReturnStatusLabel(s)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex gap-4">
                {/* Table */}
                <div className="flex-1 overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                    <table className="w-full table-fixed text-sm text-textSecondary border-collapse">
                        <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">Mã Đơn</th>
                                <th className="px-4 py-3 text-left font-medium">Lý do</th>
                                <th className="px-4 py-3 text-left font-medium">Ngày yêu cầu</th>
                                <th className="px-4 py-3 text-left font-medium">Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor/50">
                            {currentReturns.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-4 text-textSecondary">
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
                                        <td className={`px-3 py-1 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>
                                            {r.orderCode}
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-textSecondary leading-none truncate ${rowHeightClass}`}>
                                            {r.reason}
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-textSecondary leading-none ${rowHeightClass}`}>
                                            {formatDate(r.createdAt)}
                                        </td>
                                        <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                                            <span className={`py-1 px-3 rounded-md text-xs font-medium border ${getReturnStatusStyle(r.returnStatus)}`}>
                                                {getReturnStatusLabel(r.returnStatus)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Detail panel */}
                {returnDetail && (
                    <div className="w-80 bg-secondary rounded-xl border border-borderColor p-4 flex flex-col gap-4 self-start sticky top-6">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-textPrimary">Yêu cầu #{returnDetail.returnId}</h3>
                            <button onClick={() => { setSelectedReturnId(null); setReturnDetail(null); }} className="text-textMuted hover:text-textSecondary text-xs">✕ Đóng</button>
                        </div>

                        <div className="text-xs space-y-1">
                            <p className="text-textSecondary">Đơn hàng: <span className="text-textPrimary font-mono">{returnDetail.orderCode}</span></p>
                            <p className="text-textSecondary">Lý do: <span className="text-textPrimary">{returnDetail.reason}</span></p>
                            {returnDetail.description && (
                                <p className="text-textSecondary">Mô tả: <span className="text-textPrimary">{returnDetail.description}</span></p>
                            )}
                        </div>

                        <div className="text-xs space-y-2">
                            <p className="font-medium text-textSecondary">Sản phẩm yêu cầu trả</p>
                            {returnDetail.items?.map((item, i) => (
                                <div key={i} className="flex justify-between bg-tertiary border border-borderColor rounded-lg p-2">
                                    <span className="text-textPrimary">OrderItem #{item.orderItemId}</span>
                                    <span className="text-amber-800 dark:text-amber-300 font-semibold">SL: {item.quantity}</span>
                                </div>
                            ))}
                        </div>

                        <span className={`self-start px-2 py-1 rounded-md border text-xs font-medium ${getReturnStatusStyle(returnDetail.returnStatus)}`}>
                            {getReturnStatusLabel(returnDetail.returnStatus)}
                        </span>

                        {returnDetail.rejectReason && (
                            <p className="text-xs text-red-700 dark:text-red-400 bg-red-500/15 border border-red-600/30 dark:border-red-500/30 rounded-lg p-2">
                                Lý do từ chối: {returnDetail.rejectReason}
                            </p>
                        )}

                        {returnDetail.refundAmount && (
                            <div className="text-xs bg-emerald-500/15 border border-emerald-600/30 dark:border-emerald-500/30 rounded-lg p-2 space-y-0.5">
                                <p className="text-emerald-800 dark:text-emerald-300 font-semibold">Số tiền hoàn: {formatVND(returnDetail.refundAmount)}</p>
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
                                    className="w-full px-2 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-600/30 dark:border-cyan-500/30 hover:bg-cyan-500/25 transition cursor-pointer"
                                >
                                    ✓ Duyệt yêu cầu
                                </button>
                                <button
                                    disabled={processing}
                                    onClick={() => handleReject(returnDetail.returnId)}
                                    className="w-full px-2 py-2 rounded-lg text-xs font-semibold border border-red-600/30 dark:border-red-500/30 text-red-700 dark:text-red-400 hover:bg-red-500/15 transition cursor-pointer"
                                >
                                    × Từ chối
                                </button>
                            </div>
                        )}

                        {returnDetail.returnStatus === "approved" && (
                            <button
                                disabled={processing}
                                onClick={() => handleMarkReturning(returnDetail.returnId)}
                                className="w-full px-2 py-2 rounded-lg text-[11px] font-semibold bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-600/30 dark:border-purple-500/30 hover:bg-purple-500/25 transition whitespace-nowrap truncate cursor-pointer"
                            >
                                📦 Khách đã gửi hàng — Chuyển "Đang hoàn trả"
                            </button>
                        )}

                        {returnDetail.returnStatus === "returning" && (
                            <button
                                disabled={processing}
                                onClick={() => handleMarkReceived(returnDetail.returnId)}
                                className="w-full px-2 py-2 rounded-lg text-xs font-semibold bg-orange-500/15 text-orange-800 dark:text-orange-300 border border-orange-600/30 dark:border-orange-500/30 hover:bg-orange-500/25 transition cursor-pointer"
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
                                    className="w-full px-2 py-2 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30 hover:bg-emerald-500/25 transition cursor-pointer"
                                >
                                    💰 Xác nhận đã hoàn tiền
                                </button>
                            </div>
                        )}

                        {["refunded", "rejected"].includes(returnDetail.returnStatus) && (
                            <p className="text-xs text-textMuted text-center py-2">Yêu cầu đã xử lý xong</p>
                        )}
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