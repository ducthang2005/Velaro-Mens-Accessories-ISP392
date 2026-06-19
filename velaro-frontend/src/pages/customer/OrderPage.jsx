import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { Link } from 'react-router-dom';

const OrderPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date().getTime());

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date().getTime());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        api.get(API_ENDPOINTS.ORDERS)
            .then(res => {
                setOrders(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Lỗi lấy danh sách đơn hàng:", err);
                setLoading(false);
            });
    }, []);

    const renderTimer = (order) => {
        if (order.orderStatus !== 'pending') return null;
        
        const expireTime = new Date(order.createdAt).getTime() + 15 * 60 * 1000;
        const diff = expireTime - currentTime;
        
        if (diff <= 0) {
            return <span className="text-[10px] text-gray-500 italic">(Hết hạn)</span>;
        }

        const totalSeconds = Math.floor(diff / 1000);
        const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const s = (totalSeconds % 60).toString().padStart(2, '0');
        
        return (
            <span className="text-[11px] text-red-400 font-semibold animate-pulse tracking-wider">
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
                <div className="bg-[#0f0f0f] rounded-xl border border-gray-800 overflow-hidden shadow-lg">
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
                                {orders.map(order => (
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
                                                    order.orderStatus === 'paid' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                    order.orderStatus === 'failed' || order.orderStatus === 'cancelled' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                    'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                                }`}>
                                                    {order.orderStatus === 'paid' ? 'Đã Thanh Toán' : 
                                                     order.orderStatus === 'failed' ? 'Thất Bại' : 
                                                     order.orderStatus === 'cancelled' ? 'Đã Hủy' : 'Chờ Xử Lý'}
                                                </span>
                                                {renderTimer(order)}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <Link to={`/customer/orders/${order.orderId}`} className="text-blue-500 hover:text-blue-400 text-sm">
                                                Xem Chi Tiết
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderPage;