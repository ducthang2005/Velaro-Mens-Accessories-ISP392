import { useEffect, useRef, useState } from "react";
import orderService from "../../services/orderService";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import ManagerPagination from "../../components/manager/ManagerPagination";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const formatVND = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
};

const paymentMethodLabel = (method) => {
    if (!method) return "—";
    const m = method.toUpperCase();
    switch (m) {
        case "COD": return "Tiền mặt (COD)";
        case "MOMO": return "MoMo";
        case "SEPAY": return "Chuyển khoản QR";
        default: return method;
    }
};

const paymentMethodStyle = (method) => {
    if (!method) return "bg-tertiary/70 text-textSecondary border-borderColor";
    const m = method.toUpperCase();
    switch (m) {
        case "COD": return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30";
        case "MOMO": return "bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-600/30 dark:border-pink-500/30";
        case "SEPAY": return "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-600/30 dark:border-blue-500/30";
        default: return "bg-tertiary/70 text-textSecondary border-borderColor";
    }
};

export default function OrderList({ isActive = true } = {}) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const hasLoadedRef = useRef(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;
    const [searchTerm, setSearchTerm] = useState("");

    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [orderDetail, setOrderDetail] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    useEffect(() => {
        if (!isActive) return;

        let isMounted = true;

        const fetchOrders = async (isInitial = false) => {
            try {
                const data = await orderService.getAllManager();
                if (isMounted) {
                    const ordersArray = Array.isArray(data) ? data : (data?.content || []);
                    setOrders(ordersArray);
                    hasLoadedRef.current = true;
                }
            } catch (error) {
                console.error("Failed to load orders:", error);
            } finally {
                if (isMounted && isInitial) {
                    setLoading(false);
                }
            }
        };

        void fetchOrders(!hasLoadedRef.current);

        // Tự động làm mới dữ liệu mỗi 15 giây khi tab đang active
        const intervalId = setInterval(() => {
            void fetchOrders(false);
        }, 15000);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, [isActive]);

    // Reset về trang 1 mỗi khi search
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    // Đồng bộ trạng thái đơn hàng và phương thức thanh toán vào chi tiết khi danh sách cập nhật
    useEffect(() => {
        setOrderDetail(prev => {
            if (!prev || !selectedOrderId) return prev;
            const updatedOrder = orders.find(o => o.orderId === selectedOrderId);
            if (updatedOrder && (updatedOrder.orderStatus !== prev.orderStatus || updatedOrder.paymentMethod !== prev.paymentMethod)) {
                return {
                    ...prev,
                    orderStatus: updatedOrder.orderStatus,
                    paymentMethod: updatedOrder.paymentMethod
                };
            }
            return prev;
        });
    }, [orders, selectedOrderId]);

    const getStatusStyle = (status) => {
        switch (status) {
            case "pending":
                return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30";
            case "paid":
                return "bg-green-500/15 text-green-800 dark:text-green-300 border-green-600/30 dark:border-green-500/30";
            case "processing":
                return "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-600/30 dark:border-orange-500/30";
            case "shipping":
                return "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-600/30 dark:border-blue-500/30";
            case "delivered":
            case "completed":
                return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30";
            case "returning":
            case "returned":
            case "return":
                return "bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-600/30 dark:border-purple-500/30";
            case "cancelled":
                return "bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30";
            case "confirmed":
                return "bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-600/30 dark:border-cyan-500/30";
            default:
                return "bg-tertiary/70 text-textSecondary border-borderColor";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "pending":
                return "Chờ xác nhận";
            case "paid":
                return "Đã thanh toán";
            case "processing":
                return "Đang xử lý";
            case "shipping":
                return "Đang giao hàng";
            case "delivered":
                return "Đã giao hàng";
            case "completed":
                return "Hoàn thành";
            case "returning":
                return "Đang hoàn trả";
            case "returned":
            case "return":
                return "Đã hoàn hàng";
            case "cancelled":
                return "Đã hủy";
            case "confirmed":
                return "Đã xác nhận";
            default:
                return status;
        }
    };

    const handleExportCSV = () => {
        if (filteredOrders.length === 0) return;

        const headers2 = ['Mã Đơn', 'Ngày Đặt', 'Trạng Thái', 'Thanh toán', 'Tổng Tiền'];

        const csvRows = filteredOrders.map(o => {
            let dateStr = "Không xác định";
            if (o.createdAt) {
                let dateObj;
                if (Array.isArray(o.createdAt)) {
                    const [year, month, day, hour, minute, second] = o.createdAt;
                    dateObj = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
                } else {
                    dateObj = new Date(o.createdAt);
                }
                dateStr = new Intl.DateTimeFormat("vi-VN", {
                    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
                }).format(dateObj);
            }

            return [
                `"${o.orderCode || ''}"`,
                `"${dateStr}"`,
                `"${getStatusLabel(o.orderStatus)}"`,
                `"${paymentMethodLabel(o.paymentMethod)}"`,
                o.totalAmount || 0
            ].join(',');
        });

        const csvString = [headers2.join(','), ...csvRows].join('\n');
        const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `don_hang_${new Date().getTime()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const openDetail = async (orderId) => {
        setSelectedOrderId(orderId);
        setLoadingDetail(true);
        setOrderDetail(null);
        try {
            const r = await fetch(`${API_BASE_URL}/orders/${orderId}`, { headers });
            if (!r.ok) throw new Error("Không tải được chi tiết đơn hàng");
            const data = await r.json();
            setOrderDetail(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingDetail(false);
        }
    };

    const filteredOrders = orders.filter((o) =>
        (o.orderCode || "").toLowerCase().includes(searchTerm.trim().toLowerCase())
    );

    if (loading) {
        return <TablePageSkeleton title="Quản lý Đơn hàng" />;
    }

    const currentOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const rowHeightClass = "h-[44px] min-h-[44px]";

    const formatOrderDate = (dt) => {
        if (!dt) return "Không xác định";
        let dateObj;
        if (Array.isArray(dt)) {
            const [year, month, day, hour, minute, second] = dt;
            dateObj = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
        } else {
            dateObj = new Date(dt);
        }
        return new Intl.DateTimeFormat("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }).format(dateObj);
    };

    return (
        <div className="p-4 sm:p-6">
            {/* Phần Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">
                        Quản lý Đơn hàng
                    </h1>
                    <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
                        Tổng số: <span className="text-textPrimary font-semibold">{filteredOrders.length}</span> đơn hàng
                    </span>
                </div>
                <button
                    onClick={handleExportCSV}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 cursor-pointer"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                    </svg>
                    Xuất CSV
                </button>
            </div>

            {/* Ô tìm kiếm */}
            <div className="mb-4">
                <div className="relative w-full sm:max-w-sm">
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
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Tìm theo mã đơn hàng..."
                        className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs cursor-pointer"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
                {/* Mobile Card View (< md) */}
                <div className="md:hidden space-y-3">
                    {currentOrders.length === 0 ? (
                        <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
                            {searchTerm ? "Không tìm thấy đơn hàng phù hợp." : "Chưa có đơn hàng nào trong hệ thống."}
                        </div>
                    ) : (
                        currentOrders.map((order) => (
                            <button
                                key={order.orderId}
                                type="button"
                                onClick={() => openDetail(order.orderId)}
                                className={`w-full text-left rounded-xl border p-3.5 space-y-2.5 transition-colors cursor-pointer ${
                                    selectedOrderId === order.orderId
                                        ? "border-accentGold bg-accentGold/5"
                                        : "border-borderColor bg-primary/50 hover:border-borderHover dark:bg-[#141414]"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-sm font-bold text-textPrimary tabular-nums">
                                        {order.orderCode}
                                    </span>
                                    <span className={`shrink-0 whitespace-nowrap py-0.5 px-2.5 rounded-full text-[11px] font-semibold border ${getStatusStyle(order.orderStatus)}`}>
                                        {getStatusLabel(order.orderStatus)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 text-xs text-textSecondary">
                                    <span className="tabular-nums">{formatOrderDate(order.createdAt)}</span>
                                    <span className={`shrink-0 whitespace-nowrap py-0.5 px-2 rounded-md text-[11px] font-medium border ${paymentMethodStyle(order.paymentMethod)}`}>
                                        {paymentMethodLabel(order.paymentMethod)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between border-t border-borderColor/60 pt-2">
                                    <span className="text-[11px] text-textMuted">Chạm để xem chi tiết</span>
                                    <span className="text-sm font-bold text-textPrimary tabular-nums">
                                        {formatVND(order.totalAmount)}
                                    </span>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {/* Desktop & Tablet Table (>= md) */}
                <div className="hidden md:block flex-1 overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                    <table className="w-full min-w-[740px] text-sm text-textSecondary border-collapse">
                        <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Mã Đơn</th>
                                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Ngày Đặt</th>
                                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Trạng Thái</th>
                                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Thanh toán</th>
                                <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Tổng Tiền</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor/50">
                            {currentOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-8 text-textSecondary">
                                        {searchTerm ? "Không tìm thấy đơn hàng phù hợp." : "Chưa có đơn hàng nào trong hệ thống."}
                                    </td>
                                </tr>
                            ) : (
                                currentOrders.map((order) => (
                                    <tr
                                        key={order.orderId}
                                        onClick={() => openDetail(order.orderId)}
                                        className={`cursor-pointer hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass} ${selectedOrderId === order.orderId ? "bg-tertiary" : ""}`}
                                    >
                                        <td className={`px-4 py-2 align-middle font-mono font-semibold text-textPrimary whitespace-nowrap ${rowHeightClass}`}>
                                            {order.orderCode}
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-textSecondary whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {formatOrderDate(order.createdAt)}
                                        </td>
                                        <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>
                                            <span className={`inline-block py-1 px-2.5 rounded-md text-xs font-medium border whitespace-nowrap ${getStatusStyle(order.orderStatus)}`}>
                                                {getStatusLabel(order.orderStatus)}
                                            </span>
                                        </td>
                                        <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>
                                            <span className={`py-1 px-2 rounded-md text-xs font-medium border whitespace-nowrap inline-block ${paymentMethodStyle(order.paymentMethod)}`}>
                                                {paymentMethodLabel(order.paymentMethod)}
                                            </span>
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-right font-semibold text-textPrimary whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {formatVND(order.totalAmount)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Responsive Detail Sheet (< lg modal/drawer, >= lg sticky right panel) */}
                {selectedOrderId && (
                    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 backdrop-blur-[1px] sm:items-center sm:p-4 lg:static lg:z-auto lg:block lg:w-80 xl:w-96 lg:shrink-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0">
                        <div
                            className="fixed inset-0 lg:hidden"
                            onClick={() => { setSelectedOrderId(null); setOrderDetail(null); }}
                            aria-hidden="true"
                        />
                        <div className="relative z-10 w-full max-h-[88vh] overflow-y-auto rounded-t-2xl border border-borderColor bg-white p-4 shadow-2xl sm:max-w-lg sm:rounded-2xl lg:max-h-none lg:overflow-visible lg:bg-secondary lg:shadow-none lg:sticky lg:top-20 flex flex-col gap-4 dark:bg-[#1a1a1a] lg:dark:bg-secondary">
                            {loadingDetail ? (
                                <p className="text-sm text-textMuted text-center py-8">Đang tải...</p>
                            ) : orderDetail ? (
                                <>
                                    <div className="flex items-center justify-between border-b border-borderColor pb-2.5 lg:border-0 lg:pb-0">
                                        <h3 className="font-mono font-bold text-textPrimary">#{orderDetail.orderCode}</h3>
                                        <button
                                            type="button"
                                            onClick={() => { setSelectedOrderId(null); setOrderDetail(null); }}
                                            className="rounded-lg px-2 py-1 text-xs font-medium text-textMuted hover:bg-tertiary hover:text-textPrimary cursor-pointer"
                                        >
                                            ✕ Đóng
                                        </button>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`py-1 px-2.5 rounded-md text-xs font-medium border whitespace-nowrap ${getStatusStyle(orderDetail.orderStatus)}`}>
                                            {getStatusLabel(orderDetail.orderStatus)}
                                        </span>
                                        <span className={`py-1 px-2 rounded-md text-xs font-medium border whitespace-nowrap ${paymentMethodStyle(orderDetail.paymentMethod)}`}>
                                            {paymentMethodLabel(orderDetail.paymentMethod)}
                                        </span>
                                    </div>

                                    <div className="text-xs space-y-1">
                                        <p className="font-semibold text-textSecondary mb-1">Khách hàng</p>
                                        <p className="text-textPrimary font-medium">{orderDetail.customerName}</p>
                                        <p className="text-textSecondary">{orderDetail.customerPhone}</p>
                                        <p className="text-textSecondary">{orderDetail.customerAddress}</p>
                                    </div>

                                    <div className="text-xs space-y-2">
                                        <p className="font-semibold text-textSecondary">Sản phẩm</p>
                                        {orderDetail.items?.map((item, i) => (
                                            <div key={i} className="flex gap-2 bg-tertiary/60 border border-borderColor rounded-lg p-2">
                                                {item.imageUrl && (
                                                    <img
                                                        src={item.imageUrl}
                                                        alt={item.productName}
                                                        className="w-10 h-10 rounded object-cover border border-borderColor flex-shrink-0"
                                                    />
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between gap-2">
                                                        <span className="text-textPrimary font-medium line-clamp-2">{item.productName}</span>
                                                        <span className="text-textPrimary font-medium whitespace-nowrap tabular-nums">{formatVND(item.unitPrice)}</span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-1 mt-1">
                                                        {item.color && (
                                                            <span className="px-1.5 py-0.5 rounded bg-secondary border border-borderColor text-textSecondary text-[10px]">
                                                                Màu: {item.color}
                                                            </span>
                                                        )}
                                                        {item.size && (
                                                            <span className="px-1.5 py-0.5 rounded bg-secondary border border-borderColor text-textSecondary text-[10px]">
                                                                Size: {item.size}
                                                            </span>
                                                        )}
                                                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-600/30 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                                                            SL: {item.quantity}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="text-xs border-t border-borderColor pt-3 space-y-1">
                                        <div className="flex justify-between text-textSecondary">
                                            <span>Phí ship</span>
                                            <span className="tabular-nums">{formatVND(orderDetail.shippingFee)}</span>
                                        </div>
                                        <div className="flex justify-between font-bold text-textPrimary text-sm">
                                            <span>Tổng</span>
                                            <span className="tabular-nums">{formatVND(orderDetail.totalAmount)}</span>
                                        </div>
                                    </div>

                                    {orderDetail.trackingCode && (
                                        <div className="text-xs bg-tertiary rounded-lg p-2">
                                            <p className="text-textSecondary">Mã tracking</p>
                                            <p className="font-mono font-medium text-textPrimary">{orderDetail.trackingCode}</p>
                                        </div>
                                    )}
                                </>
                            ) : null}
                        </div>
                    </div>
                )}
            </div>

            {/* Thanh Phân Trang */}
            <ManagerPagination
                currentPage={currentPage}
                totalItems={filteredOrders.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                itemLabel="đơn hàng"
            />
        </div>
    );
}