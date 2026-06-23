import React, { useState, useEffect } from 'react';
import orderService from "../../services/orderService";
import { Link } from 'react-router-dom';
import { PATHS } from "../../constants/paths";

const OrderPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date().getTime());

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = orders.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(orders.length / itemsPerPage);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date().getTime());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const orders = await orderService.getAll();
                setOrders(orders);
            } catch (err) {
                console.error("Lỗi lấy danh sách đơn hàng:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const renderTimer = (order) => {
        if (order.orderStatus !== 'pending' || order.paymentMethod === 'COD') return null;

        const expireTime = new Date(order.createdAt).getTime() + 15 * 60 * 1000;
        const diff = expireTime - currentTime;

        if (diff <= 0) {
            return <span className="text-[10px] text-gray-500 italic px-2 py-0.5 border border-gray-800 rounded bg-gray-900/50">(Hết hạn)</span>;
        }

        const totalSeconds = Math.floor(diff / 1000);
        const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const s = (totalSeconds % 60).toString().padStart(2, '0');

        return (
            <span className="font-mono text-[12px] text-red-400 font-bold bg-red-500/10 px-2 py-1 rounded-md border border-red-500/20 shadow-[0_0_8px_rgba(248,113,113,0.15)] animate-pulse tracking-tight">
                {m}:{s}
            </span>
        );
    };

    if (loading) return <div className="p-8 text-center">Đang tải lịch sử đơn hàng...</div>;

    return (
        <div className="max-w-6xl mx-auto p-6 mt-10 mb-20 text-white">
            <h1 className="text-3xl font-bold text-white mb-2">Lịch sử Đơn hàng</h1>
            <p className="text-gray-400 mb-8 text-sm">Danh sách các đơn hàng bạn đã đặt trên hệ thống</p>

            {orders.length === 0 ? (
                <div className="text-center text-gray-500 py-10">Bạn chưa có đơn hàng nào.</div>
            ) : (
                <div className="bg-[#0f0f0f] rounded-xl border border-gray-800 overflow-hidden shadow-lg min-h-[400px]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-800 text-gray-300 text-sm">
                                    <th className="py-4 px-6 font-medium">Mã Đơn</th>
                                    <th className="py-4 px-6 font-medium">Ngày Đặt</th>
                                    <th className="py-4 px-6 font-medium">Tổng Tiền</th>
                                    <th className="py-4 px-6 font-medium">Trạng Thái</th>
                                    <th className="py-4 px-6 font-medium text-right">Hành Động</th>
                                </tr>
                            </thead>
                            <tbody className="text-gray-400 text-sm">
                                {currentOrders.map(order => (
                                    <tr key={order.orderId} className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                                        <td className="py-4 px-6 font-medium text-white">
                                            {order.orderCode}
                                        </td>
                                        <td className="py-4 px-6">
                                            {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="py-4 px-6 font-semibold text-yellow-500">
                                            {order.totalAmount.toLocaleString('vi-VN')} đ
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-2">
                                                <span className={`py-1 px-3 rounded-md text-xs font-medium border ${
                                                    order.orderStatus === 'delivered' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                    order.orderStatus === 'shipping' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                    order.orderStatus === 'failed' || order.orderStatus === 'cancelled' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                    order.orderStatus === 'processing' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                                    }`}>
                                                    {order.orderStatus === 'failed' ? 'Thất Bại' :
                                                            order.orderStatus === 'cancelled' ? 'Đã Hủy' :
                                                                order.orderStatus === 'delivered' ? 'Đã Giao Hàng' :
                                                                    order.orderStatus === 'shipping' ? 'Đang Giao Hàng' :
                                                                        order.orderStatus === 'processing' ? 'Đang Chuẩn Bị Hàng' : 'Chờ Xử Lý'}
                                                </span>
                                                {renderTimer(order)}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <Link to={PATHS.ORDER_DETAIL(order.orderId)} className="text-blue-500 hover:text-blue-400 text-sm">
                                                Xem Chi Tiết
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {Array.from({ length: itemsPerPage - currentOrders.length }).map((_, i) => (
                                    <tr key={`empty-${i}`} className="border-b border-gray-800 h-[64.5px]">
                                        <td colSpan="5">&nbsp;</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>


                    </div>
                </div>
            )}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                        className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-800 hover:bg-white/10 disabled:opacity-30 transition-all"
                    >
                        &lt;
                    </button>

                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentPage(i + 1)}
                            className={`w-10 h-10 rounded-lg border transition-all ${currentPage === i + 1
                                ? "bg-white text-black font-bold"
                                : "border-black bg-[#0f0f0f] text-gray-400 hover:border-gray-700"
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-800 hover:bg-white/10 disabled:opacity-30 transition-all"
                    >
                        &gt;
                    </button>
                </div>
            )}
        </div>
    );
};

export default OrderPage;