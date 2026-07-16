import { useEffect, useState } from "react";
import orderService from "../../services/orderService";

const formatVND = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
};

export default function OrderList() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;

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
                return "Chờ xử lý";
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
        if (orders.length === 0) return;

        const headers = ['Mã Đơn', 'Ngày Đặt', 'Trạng Thái', 'Tổng Tiền'];

        const csvRows = orders.map(o => {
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
                o.totalAmount || 0
            ].join(',');
        });

        const csvString = [headers.join(','), ...csvRows].join('\n');
        const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `don_hang_${new Date().getTime()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="p-6 text-center text-textSecondary">
                Đang tải danh sách đơn hàng...
            </div>
        );
    }

    const totalPages = Math.ceil(orders.length / itemsPerPage);
    const currentOrders = orders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const rowHeightClass = "h-[44px] min-h-[44px]";

    return (
        <div className="p-6">
            {/* Phần Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-textPrimary">
                    Quản lý Đơn hàng
                </h1>
                <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
                    Tổng số: <span className="text-textPrimary font-medium">{orders.length}</span> đơn hàng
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

            {/* Khung Bảng Dữ Liệu */}
            <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                <table className="w-full table-fixed text-sm text-textSecondary border-collapse">
                    <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                        <tr>
                            <th className="px-4 py-3 text-left font-medium">Mã Đơn</th>
                            <th className="px-4 py-3 text-left font-medium">Ngày Đặt</th>
                            <th className="px-4 py-3 text-left font-medium">Trạng Thái</th>
                            <th className="px-4 py-3 text-right font-medium">Tổng Tiền</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-borderColor/50">
                        {currentOrders.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-4 text-textSecondary">
                                    Chưa có đơn hàng nào trong hệ thống.
                                </td>
                            </tr>
                        ) : (
                            currentOrders.map((order) => (
                                <tr
                                    key={order.orderId}
                                    className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}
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
                                    <td className={`px-3 py-1 align-middle text-right font-medium text-textPrimary leading-none ${rowHeightClass}`}>
                                        {formatVND(order.totalAmount)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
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
