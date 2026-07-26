import { useEffect, useState } from "react";
import orderService from "../../services/orderService";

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
    if (!method) return "bg-gray-500/10 text-textSecondary border-gray-500/20";
    const m = method.toUpperCase();
    switch (m) {
        case "COD": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
        case "MOMO": return "bg-pink-500/10 text-pink-400 border-pink-500/20";
        case "SEPAY": return "bg-blue-500/10 text-blue-400 border-blue-500/20";
        default: return "bg-gray-500/10 text-textSecondary border-gray-500/20";
    }
};

export default function OrderList() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;
    const [searchTerm, setSearchTerm] = useState("");

    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [orderDetail, setOrderDetail] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    useEffect(() => {
        let isMounted = true;

        const fetchOrders = async (isInitial = false) => {
            if (isInitial) setLoading(true);
            try {
                const data = await orderService.getAllManager();
                if (isMounted) {
                    const ordersArray = Array.isArray(data) ? data : (data?.content || []);
                    setOrders(ordersArray);
                }
            } catch (error) {
                console.error("Failed to load orders:", error);
            } finally {
                if (isMounted && isInitial) {
                    setLoading(false);
                }
            }
        };

        fetchOrders(true); // Tải lần đầu tiên

        // Tự động làm mới dữ liệu mỗi 5 giây ngầm bên dưới
        const intervalId = setInterval(() => {
            fetchOrders(false);
        }, 5000);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, []);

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
                return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
            case "paid":
                return "bg-green-500/10 text-green-400 border-green-500/20";
            case "processing":
                return "bg-orange-500/10 text-orange-400 border-orange-500/20";
            case "shipping":
                return "bg-blue-500/10 text-blue-400 border-blue-500/20";
            case "delivered":
            case "completed":
                return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            case "returning":
                return "bg-purple-500/10 text-purple-400 border-purple-500/20";
            case "returned":
            case "return":
                return "bg-purple-500/10 text-purple-400 border-purple-500/20";
            case "cancelled":
                return "bg-red-500/10 text-red-400 border-red-500/20";
            case "confirmed":
                return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
            default:
                return "bg-gray-500/10 text-textSecondary border-gray-500/20";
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
        return (
            <div className="p-6 text-center text-textSecondary">
                Đang tải danh sách đơn hàng...
            </div>
        );
    }

    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
    const currentOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const rowHeightClass = "h-[44px] min-h-[44px]";

    return (
        <div className="p-6">
            {/* Phần Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-textPrimary">
                    Quản lý Đơn hàng
                </h1>
                <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
                    Tổng số: <span className="text-textPrimary font-medium">{filteredOrders.length}</span> đơn hàng
                </div>
                <button
                    onClick={handleExportCSV}
                    className="bg-green-600 hover:bg-green-700 text-textPrimary px-4 py-2 rounded-lg font-medium transition-colors shadow-lg flex items-center gap-2"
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
                <div className="relative max-w-sm">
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
                        className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            <div className="flex gap-4">
                {/* Khung Bảng Dữ Liệu */}
                <div className="flex-1 overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                    <table className="w-full table-fixed text-sm text-textSecondary border-collapse">
                        <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">Mã Đơn</th>
                                <th className="px-4 py-3 text-left font-medium">Ngày Đặt</th>
                                <th className="px-4 py-3 text-left font-medium">Trạng Thái</th>
                                <th className="px-4 py-3 text-left font-medium">Thanh toán</th>
                                <th className="px-4 py-3 text-right font-medium">Tổng Tiền</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor/50">
                            {currentOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-4 text-textSecondary">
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
                                        <td className={`px-3 py-1 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>
                                            {order.orderCode}
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-textSecondary leading-none ${rowHeightClass}`}>
                                            {(() => {
                                                if (!order.createdAt) return "Không xác định";
                                                let dateObj;
                                                if (Array.isArray(order.createdAt)) {
                                                    const [year, month, day, hour, minute, second] = order.createdAt;
                                                    dateObj = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
                                                } else {
                                                    dateObj = new Date(order.createdAt);
                                                }
                                                return new Intl.DateTimeFormat("vi-VN", {
                                                    day: "2-digit",
                                                    month: "2-digit",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                }).format(dateObj);
                                            })()}
                                        </td>
                                        <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                                            <span className={`py-1 px-3 rounded-md text-xs font-medium border ${getStatusStyle(order.orderStatus)}`}>
                                                {getStatusLabel(order.orderStatus)}
                                            </span>
                                        </td>
                                        <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                                            <span className={`py-1 px-2 rounded-md text-xs font-medium border whitespace-nowrap inline-block ${paymentMethodStyle(order.paymentMethod)}`}>
                                                {paymentMethodLabel(order.paymentMethod)}
                                            </span>
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-right font-medium text-textPrimary leading-none ${rowHeightClass}`}>
                                            {formatVND(order.totalAmount)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Panel chi tiết đơn hàng */}
                {selectedOrderId && (
                    <div className="w-80 bg-secondary rounded-xl border border-borderColor p-4 flex flex-col gap-4 self-start sticky top-6">
                        {loadingDetail ? (
                            <p className="text-sm text-textMuted text-center py-8">Đang tải...</p>
                        ) : orderDetail ? (
                            <>
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-textPrimary">#{orderDetail.orderCode}</h3>
                                    <button onClick={() => { setSelectedOrderId(null); setOrderDetail(null); }} className="text-textMuted hover:text-textSecondary text-xs">✕ Đóng</button>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className={`py-1 px-3 rounded-md text-xs font-medium border ${getStatusStyle(orderDetail.orderStatus)}`}>
                                        {getStatusLabel(orderDetail.orderStatus)}
                                    </span>
                                    <span className={`py-1 px-2 rounded-md text-xs font-medium border ${paymentMethodStyle(orderDetail.paymentMethod)}`}>
                                        {paymentMethodLabel(orderDetail.paymentMethod)}
                                    </span>
                                </div>

                                <div className="text-xs space-y-1">
                                    <p className="font-medium text-textSecondary mb-1">Khách hàng</p>
                                    <p className="text-textSecondary">{orderDetail.customerName}</p>
                                    <p className="text-textSecondary">{orderDetail.customerPhone}</p>
                                    <p className="text-textSecondary">{orderDetail.customerAddress}</p>
                                </div>

                                <div className="text-xs space-y-2">
                                    <p className="font-medium text-textSecondary">Sản phẩm</p>
                                    {orderDetail.items?.map((item, i) => (
                                        <div key={i} className="flex gap-2 bg-tertiary border border-borderColor rounded-lg p-2">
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
                                                    <span className="text-textPrimary font-medium whitespace-nowrap">{formatVND(item.unitPrice)}</span>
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
                                                    <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-medium">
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
                                        <span>{formatVND(orderDetail.shippingFee)}</span>
                                    </div>
                                    <div className="flex justify-between font-semibold text-textPrimary">
                                        <span>Tổng</span>
                                        <span>{formatVND(orderDetail.totalAmount)}</span>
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
                )}
            </div>

            {/* Thanh Phân Trang */}
            <div className="flex justify-end p-4">
                <div className="flex gap-2">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Trang trước
                    </button>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Trang sau
                    </button>
                </div>
            </div>
        </div>
    );
}