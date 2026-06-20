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
            case "shipping":
                return "bg-blue-500/10 text-blue-400 border-blue-500/20";
            case "delivered":
            case "completed":
                return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            case "cancelled":
                return "bg-red-500/10 text-red-400 border-red-500/20";
            default:
                return "bg-gray-500/10 text-gray-400 border-gray-500/20";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "pending":
                return "Chờ xử lý";
            case "paid":
                return "Đã thanh toán";
            case "shipping":
                return "Đang giao hàng";
            case "delivered":
                return "Đã giao hàng";
            case "completed":
                return "Hoàn thành";
            case "cancelled":
                return "Đã hủy";
            default:
                return status;
        }
    };

    if (loading) {
        return (
            <div className="p-6 text-center text-gray-400">
                Đang tải danh sách đơn hàng...
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white tracking-wide uppercase">
                    Quản lý Đơn hàng
                </h2>
                <div className="text-sm text-gray-400">
                    Tổng số: <span className="text-white font-medium">{orders.length}</span> đơn hàng
                </div>
            </div>

            <div className="bg-[#050505] rounded-xl border border-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#111] border-b border-gray-800 text-gray-400 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Mã Đơn</th>
                                <th className="p-4 font-medium">Ngày Đặt</th>
                                <th className="p-4 font-medium">Trạng Thái</th>
                                <th className="p-4 font-medium text-right">Tổng Tiền</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {orders.map((order) => (
                                <tr
                                    key={order.orderId}
                                    className="hover:bg-[#111] transition-colors"
                                >
                                    <td className="p-4">
                                        <div className="font-medium text-white">{order.orderCode}</div>
                                    </td>
                                    <td className="p-4 text-gray-400 text-sm">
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
                                    <td className="p-4">
                                        <span className={`py-1 px-3 rounded-md text-xs font-medium border ${getStatusStyle(order.orderStatus)}`}>
                                            {getStatusLabel(order.orderStatus)}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="font-medium text-white">
                                            {formatVND(order.totalAmount)}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-gray-500">
                                        Chưa có đơn hàng nào trong hệ thống.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
