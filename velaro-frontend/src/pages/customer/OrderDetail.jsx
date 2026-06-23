import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import { TrackingModal } from '../../components/shipment';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

const OrderDetail = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(0);
    const [trackingOpen, setTrackingOpen] = useState(false);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const fetchedOrder = await orderService.getById(id);
                setOrder(fetchedOrder);
            } catch (error) {
                console.error("Lỗi lấy chi tiết đơn hàng:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder(); // Initial fetch
        
        // Auto refresh every 5 seconds to get real-time status updates
        const interval = setInterval(() => {
            fetchOrder();
        }, 5000);

        return () => clearInterval(interval);
    }, [id]);

    useEffect(() => {
        if (order && order.orderStatus === 'pending') {
            const expireTime = new Date(order.createdAt).getTime() + 15 * 60 * 1000;
            
            const updateTimer = () => {
                const now = new Date().getTime();
                const diff = expireTime - now;
                if (diff <= 0) {
                    setTimeLeft(0);
                } else {
                    setTimeLeft(diff);
                }
            };
            
            updateTimer();
            const interval = setInterval(updateTimer, 1000);
            return () => clearInterval(interval);
        }
    }, [order]);

    const formatTime = (ms) => {
        const totalSeconds = Math.floor(ms / 1000);
        const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const s = (totalSeconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    if (loading) return <div className="p-8 text-center">Đang tải chi tiết đơn hàng...</div>;
    if (!order) return <div className="p-8 text-center text-red-500">Không tìm thấy đơn hàng.</div>;

    return (
        <div className="max-w-5xl mx-auto p-6 md:p-10 mt-10 mb-20 bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-yellow-500/5 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-200 pb-8 mb-10 gap-6 relative z-10">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-wide">
                        ĐƠN HÀNG <span className="text-transparent bg-clip-text bg-linear-to-r from-yellow-500 to-yellow-600">#{order.orderCode}</span>
                    </h1>
                    <p className="text-gray-500 mt-2 text-sm flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse shadow-[0_0_8px_rgba(234,179,8,0.5)]"></span>
                        Đã đặt lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </p>
                </div>
                <Link to="/customer/orders" className="px-6 py-2.5 rounded-full border border-gray-300 text-gray-600 hover:text-gray-900 hover:border-yellow-500 hover:bg-yellow-50 transition-all text-sm font-medium flex items-center gap-2">
                    &larr; Lịch sử mua hàng
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 relative z-10">
                {/* Thông tin giao hàng Card */}
                <div className="bg-gray-50/50 rounded-2xl p-8 border border-gray-100 relative overflow-hidden shadow-sm group hover:border-yellow-500/30 hover:shadow-md transition-all duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gray-200/50 rounded-full blur-3xl transition-all group-hover:bg-gray-200"></div>

                    <h2 className="text-sm font-bold text-gray-800 uppercase tracking-widest mb-8 flex items-center gap-3">
                        <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        Thông tin giao hàng
                    </h2>

                    <div className="grid grid-cols-2 gap-y-8 gap-x-4">
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Người nhận</p>
                            <p className="text-gray-900 text-base font-bold">{order.customerName || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Số điện thoại</p>
                            <p className="text-gray-900 text-base font-bold">{order.customerPhone || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Địa chỉ</p>
                            <p className="text-gray-900 text-base font-bold leading-relaxed">{order.customerAddress || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Trạng thái đơn hàng</p>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <span className={`inline-flex py-1.5 px-4 rounded-full text-xs font-bold tracking-wider uppercase items-center gap-2 ${
                                    (order.orderStatus === 'completed') ? 'bg-green-100 text-green-700 border border-green-200' :
                                    (order.orderStatus === 'delivered') ? 'bg-green-100 text-green-700 border border-green-200' :
                                    (order.orderStatus === 'failed' || order.orderStatus === 'cancelled') ? 'bg-red-100 text-red-700 border border-red-200' :
                                    (order.orderStatus === 'shipping') ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                                    (order.orderStatus === 'processing') ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                                    'bg-yellow-100 text-yellow-700 border border-yellow-200'
                                }`}>
                                    <span className={`w-2 h-2 rounded-full ${
                                        (order.orderStatus === 'completed') ? 'bg-green-500' :
                                        (order.orderStatus === 'delivered') ? 'bg-green-500' : 
                                        (order.orderStatus === 'failed' || order.orderStatus === 'cancelled') ? 'bg-red-500' : 
                                        (order.orderStatus === 'shipping') ? 'bg-blue-500' : 
                                        (order.orderStatus === 'processing') ? 'bg-orange-500' : 
                                        'bg-yellow-500'
                                    }`}></span>
                                    {order.orderStatus === 'completed' ? 'Hoàn Thành' :
                                     order.orderStatus === 'delivered' ? 'Đã Giao Hàng' :
                                     order.orderStatus === 'shipping' ? 'Đang Giao Hàng' :
                                     order.orderStatus === 'processing' ? 'Đang Chuẩn Bị Hàng' :
                                     order.orderStatus === 'failed' ? 'Thất Bại' : 
                                     order.orderStatus === 'cancelled' ? 'Đã Hủy' : 'Chờ Xử Lý'}
                                </span>
                                
                                {order.orderStatus === 'pending' && order.paymentMethod !== 'COD' && timeLeft > 0 && (
                                    <span className="text-red-500 text-sm font-bold flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-md border border-red-100">
                                        <svg className="w-4 h-4 animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        Hết hạn sau: {formatTime(timeLeft)}
                                    </span>
                                )}

                                {order.orderStatus === 'pending' && order.paymentMethod !== 'COD' && timeLeft === 0 && (
                                    <span className="text-gray-500 text-sm font-medium italic">
                                        Đơn hàng đã hết hạn thanh toán
                                    </span>
                                )}

                                {(order.orderStatus === 'pending' || order.orderStatus === 'failed') && order.paymentMethod !== 'COD' && !(order.orderStatus === 'pending' && timeLeft === 0) && (
                                    <button
                                        onClick={async () => {
                                            try {
                                                const res = await api.post(API_ENDPOINTS.PAYMENT_RETRY, {
                                                    orderCode: order.orderCode,
                                                    amount: order.totalAmount
                                                });
                                                if (res.data && res.data.payUrl) {
                                                    window.location.href = res.data.payUrl;
                                                }
                                            } catch (err) {
                                                alert("Không thể tạo yêu cầu thanh toán mới. Vui lòng thử lại sau.");
                                            }
                                        }}
                                        className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 text-xs font-semibold shadow-md transition-colors w-fit"
                                    >
                                        Thử thanh toán lại
                                    </button>
                                )}
                                
                                {order.orderStatus === 'delivered' && (
                                    <button
                                        onClick={async () => {
                                            try {
                                                await api.put(`/api/orders/${order.orderId}/complete`);
                                                setOrder(prev => ({ ...prev, orderStatus: 'completed' }));
                                                toast.success('Xác nhận đã nhận hàng thành công!');
                                            } catch (err) {
                                                toast.error('Lỗi khi cập nhật trạng thái nhận hàng');
                                            }
                                        }}
                                        className="px-6 py-2 bg-[#151b2b] text-white rounded-lg hover:bg-[#0f131f] text-sm font-bold tracking-wider uppercase shadow-md transition-all w-fit"
                                    >
                                        Đã nhận được hàng
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* TRACKING BUTTON - chỉ hiện khi có mã vận đơn */}
                        {order.trackingCode && (
                            <div className="col-span-2 pt-2 border-t border-gray-100">
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Vận chuyển</p>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-mono text-gray-700">{order.trackingCode}</span>
                                    <button
                                        onClick={() => setTrackingOpen(true)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs font-semibold hover:bg-yellow-100 transition-colors"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                        </svg>
                                        Theo dõi đơn hàng
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Thông tin thanh toán Card */}
                <div className="bg-gray-50/50 rounded-2xl p-8 border border-gray-100 relative overflow-hidden shadow-sm group hover:border-yellow-500/30 hover:shadow-md transition-all duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gray-200/50 rounded-full blur-3xl transition-all group-hover:bg-gray-200"></div>

                    <h2 className="text-sm font-bold text-gray-800 uppercase tracking-widest mb-8 flex items-center gap-3">
                        <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                        Thanh toán
                    </h2>

                    <div className="grid grid-cols-2 gap-y-8 gap-x-4">
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Phương thức</p>
                            <p className="text-gray-900 text-base font-bold">{order.paymentMethod || 'Chưa rõ'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Mã giao dịch</p>
                            <p className="text-gray-900 text-base font-bold font-mono">{order.transactionCode || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Phí vận chuyển</p>
                            <p className="text-green-600 text-base font-bold">{(order.shippingFee || 0) === 0 ? 'Miễn phí' : `${(order.shippingFee).toLocaleString('vi-VN')} ₫`}</p>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Tổng thanh toán</p>
                        <p className="text-3xl font-bold text-transparent bg-clip-text bg-linear-to-r from-yellow-500 to-yellow-600">
                            {order.totalAmount.toLocaleString('vi-VN')} ₫
                        </p>
                    </div>
                </div>
            </div>

            {/* Chi tiết sản phẩm */}
            <div className="relative z-10">
                <h2 className="text-sm font-bold text-gray-800 uppercase tracking-widest mb-6 flex items-center gap-3">
                    <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                    Sản phẩm đã đặt
                </h2>
                <div className="bg-gray-50/50 rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-200 text-gray-500 text-[10px] uppercase tracking-widest bg-gray-100/50">
                                    <th className="py-5 px-6 font-bold">Sản phẩm</th>
                                    <th className="py-5 px-6 font-bold text-center">Phân loại</th>
                                    <th className="py-5 px-6 font-bold text-center">Đơn giá</th>
                                    <th className="py-5 px-6 font-bold text-center">Số lượng</th>
                                    <th className="py-5 px-6 font-bold text-right">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody className="text-gray-700 text-sm">
                                {order.items && order.items.map((item, idx) => (
                                    <tr key={item.orderItemId} className={`hover:bg-gray-100/50 transition-colors ${idx !== order.items.length - 1 ? 'border-b border-gray-100' : ''}`}>
                                        <td className="py-5 px-6 font-medium text-gray-900 flex items-center gap-4">
                                            <div>
                                                <p className="text-base font-bold">{item.productName}</p>
                                                <p className="text-xs text-gray-500 mt-1 block md:hidden">{item.color || '-'} / {item.size || '-'}</p>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-center text-gray-600 hidden md:table-cell">
                                            {item.color || '-'} {item.size ? `• ${item.size}` : ''}
                                        </td>
                                        <td className="py-5 px-6 text-center text-gray-600">{item.unitPrice.toLocaleString('vi-VN')} ₫</td>
                                        <td className="py-5 px-6 text-center font-bold">{item.quantity}</td>
                                        <td className="py-5 px-6 text-right font-bold text-yellow-600">{item.subtotal.toLocaleString('vi-VN')} ₫</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Tracking Modal */}
            <TrackingModal
                isOpen={trackingOpen}
                onClose={() => setTrackingOpen(false)}
                defaultOrderNumber={order.trackingCode || ''}
            />
        </div>
    );
};

export default OrderDetail;