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
        const interval = setInterval(() => setCurrentTime(new Date().getTime()), 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const data = await orderService.getAll();
                setOrders(data);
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
        if (diff <= 0) return <span className="text-[10px] text-gray-500 italic ml-2">(Hết hạn)</span>;

        const totalSeconds = Math.floor(diff / 1000);
        return (
            <span className="ml-2 font-mono text-[12px] text-red-400 animate-pulse">
                {Math.floor(totalSeconds / 60).toString().padStart(2, '0')}:{(totalSeconds % 60).toString().padStart(2, '0')}
            </span>
        );
    };

    if (loading) return <div className="p-8 text-center text-white">Đang tải lịch sử đơn hàng...</div>;

    return (
        <div className="max-w-6xl mx-auto p-6 mt-10 mb-20 text-white">
            <h1 className="text-3xl font-bold mb-2">Lịch sử Đơn hàng</h1>
            <p className="text-gray-400 mb-8 text-sm">Danh sách các đơn hàng bạn đã đặt trên hệ thống của Velaro Luxury.</p>

            {orders.length === 0 ? (
                <div className="text-center text-gray-500 py-10">Bạn chưa có đơn hàng nào.</div>
            ) : (
                <div className="bg-[#0f0f0f] rounded-lg border border-gray-800 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-800 text-gray-400 text-sm">
                                <th className="py-5 px-6 font-medium">Mã Đơn</th>
                                <th className="py-5 px-6 font-medium">Ngày Đặt</th>
                                <th className="py-5 px-6 font-medium">Tổng Tiền</th>
                                <th className="py-5 px-6 font-medium">Trạng Thái</th>
                                <th className="py-5 px-6 font-medium">Hành Động</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-300">
                            {currentOrders.map(order => (
                                <tr key={order.orderId} className="border-b border-gray-800 hover:bg-white/[0.02]">
                                    <td className="py-5 px-6 font-medium">{order.orderCode}</td>
                                    <td className="py-5 px-6">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                                    <td className="py-5 px-6 font-semibold text-yellow-500">{order.totalAmount.toLocaleString('vi-VN')} đ</td>
                                    <td className="py-5 px-6">
                                        <span className={`px-4 py-1 rounded-full text-[11px] font-medium border ${order.orderStatus === 'delivered' ? 'border-green-800 text-green-500 bg-green-900/10' :
                                            order.orderStatus === 'cancelled' || order.orderStatus === 'failed' ? 'border-red-800 text-red-500 bg-red-900/10' :
                                                'border-yellow-800 text-yellow-500 bg-yellow-900/10'
                                            }`}>
                                            {order.orderStatus === 'delivered' ? 'ĐÃ GIAO HÀNG' :
                                                order.orderStatus === 'cancelled' ? 'ĐÃ HỦY' :
                                                    order.orderStatus === 'failed' ? 'THẤT BẠI' : 'CHỜ XỬ LÝ'}
                                        </span>
                                        {renderTimer(order)}
                                    </td>
                                    <td className="py-5 px-6">
                                        <Link
                                            to={PATHS.ORDER_DETAIL(order.orderId)}
                                            className="text-blue-400 hover:text-blue-300 transition-all border-b border-transparent hover:border-blue-300"
                                        >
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
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-8">
                    {/* Nút lùi */}
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                        className="w-10 h-10 flex items-center justify-center border border-gray-800 text-gray-400 hover:bg-gray-800/50 hover:text-white transition-all duration-300 disabled:opacity-20 rounded-lg"
                    >
                        &lt;
                    </button>

                    {/* Các nút số */}
                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentPage(i + 1)}
                            className={`w-10 h-10 border transition-all duration-300 rounded-lg ${currentPage === i + 1
                                ? "border-gray-600 bg-gray-800 text-white font-semibold"
                                : "border-gray-800 text-gray-400 hover:bg-gray-900/50 hover:text-white"
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}

                    {/* Nút tiến */}
                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        className="w-10 h-10 flex items-center justify-center border border-gray-800 text-gray-400 hover:bg-gray-800/50 hover:text-white transition-all duration-300 disabled:opacity-20 rounded-lg"
                    >
                        &gt;
                    </button>
                </div>
            )}
        </div>
    );
};

export default OrderPage;