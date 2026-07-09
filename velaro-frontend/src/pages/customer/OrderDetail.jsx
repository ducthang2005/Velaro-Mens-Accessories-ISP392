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

    if (loading) return <div className="p-8 text-center text-gray-400 bg-[#0B0B0B] min-h-screen">Đang tải chi tiết đơn hàng...</div>;
    if (!order) return <div className="p-8 text-center text-red-400 bg-[#0B0B0B] min-h-screen">Không tìm thấy đơn hàng.</div>;

    return (
        <div className="max-w-5xl mx-auto p-6 md:p-10 mt-10 mb-20 bg-[#0B0B0B] text-[#D1D5DB] rounded-xl border border-zinc-800 shadow-[0_8px_30px_rgba(0,0,0,0.5)] relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-800 pb-8 mb-10 gap-6 relative z-10">
                <div>
                    <h1 className="text-2xl md:text-3xl font-light text-white tracking-widest uppercase">
                        ĐƠN HÀNG <span className="font-bold text-[#D4AF37]">#{order.orderCode}</span>
                    </h1>
                    <p className="text-zinc-500 mt-2 text-sm flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse shadow-[0_0_8px_rgba(212,175,55,0.5)]"></span>
                        Đã đặt lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </p>
                </div>
                <Link to="/customer/orders" className="px-5 py-2 rounded-none border border-zinc-700 text-zinc-400 hover:text-white hover:border-[#D4AF37] hover:bg-zinc-900 transition-all text-xs uppercase tracking-widest font-medium flex items-center gap-2">
                    &larr; Lịch sử mua hàng
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 relative z-10">
                {/* Thông tin giao hàng Card */}
                <div className="bg-[#121212] rounded-lg p-8 border border-zinc-800/80 relative overflow-hidden shadow-sm group hover:border-[#D4AF37]/30 transition-all duration-300">
                    <h2 className="text-xs font-bold text-white uppercase tracking-widest mb-8 flex items-center gap-3 border-b border-zinc-800 pb-3">
                        <svg className="w-4 h-4 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        Thông tin giao hàng
                    </h2>

                    <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Người nhận</p>
                            <p className="text-zinc-200 text-sm font-medium">{order.customerName || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Số điện thoại</p>
                            <p className="text-zinc-200 text-sm font-medium">{order.customerPhone || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Địa chỉ</p>
                            <p className="text-zinc-300 text-sm font-light leading-relaxed">{order.customerAddress || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Trạng thái đơn hàng</p>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <span className={`inline-flex py-1 px-3 rounded-none text-[10px] font-bold tracking-wider uppercase items-center gap-2 border ${(order.orderStatus === 'completed' || order.orderStatus === 'delivered') ? 'bg-emerald-950/30 text-emerald-400 border-emerald-800' :
                                        (order.orderStatus === 'failed' || order.orderStatus === 'cancelled') ? 'bg-red-950/30 text-red-400 border-red-900' :
                                            (order.orderStatus === 'shipping') ? 'bg-blue-950/30 text-blue-400 border-blue-900' :
                                                (order.orderStatus === 'paid') ? 'bg-blue-900/30 text-blue-400 border-blue-800' :
                                                    (order.orderStatus === 'confirmed') ? 'bg-cyan-950/30 text-cyan-400 border-cyan-900' :
                                                        (order.orderStatus === 'processing') ? 'bg-amber-950/30 text-amber-400 border-amber-900' :
                                                            'bg-zinc-800 text-zinc-300 border-zinc-700'
                                    }`}>
                                    {order.orderStatus === 'completed' ? 'Hoàn Thành' :
                                        order.orderStatus === 'delivered' ? 'Đã Giao Hàng' :
                                            order.orderStatus === 'shipping' ? 'Đang Giao Hàng' :
                                                order.orderStatus === 'paid' ? 'Đã Thanh Toán' :
                                                    order.orderStatus === 'confirmed' ? 'Đã Xác Nhận' :
                                                        order.orderStatus === 'processing' ? 'Đang Chuẩn Bị Hàng' :
                                                            order.orderStatus === 'failed' ? 'Thất Bại' :
                                                                order.orderStatus === 'cancelled' ? 'Đã Hủy' : 'Chờ Xử Lý'}
                                </span>

                                {order.orderStatus === 'pending' && order.paymentMethod !== 'COD' && timeLeft > 0 && (
                                    <span className="text-red-400 text-xs font-medium flex items-center gap-1 bg-red-950/20 px-2 py-1 border border-red-900/50">
                                        Hết hạn sau: {formatTime(timeLeft)}
                                    </span>
                                )}

                                {order.orderStatus === 'pending' && order.paymentMethod !== 'COD' && timeLeft === 0 && (
                                    <span className="text-zinc-500 text-xs italic">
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
                                        className="px-4 py-2 bg-[#D4AF37] hover:bg-[#b8942e] text-black rounded-none text-xs font-bold uppercase tracking-wider transition-colors w-fit shadow-lg"
                                    >
                                        Thử thanh toán lại
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Thông tin thanh toán Card */}
                <div className="bg-[#121212] rounded-lg p-8 border border-zinc-800/80 relative overflow-hidden shadow-sm group hover:border-[#D4AF37]/30 transition-all duration-300">
                    <h2 className="text-xs font-bold text-white uppercase tracking-widest mb-8 flex items-center gap-3 border-b border-zinc-800 pb-3">
                        <svg className="w-4 h-4 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                        Thanh toán
                    </h2>

                    <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Phương thức</p>
                            <p className="text-zinc-200 text-sm font-medium">{order.paymentMethod || 'Chưa rõ'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Mã giao dịch</p>
                            <p className="text-zinc-200 text-sm font-mono tracking-wider">{order.transactionCode || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Phí vận chuyển</p>
                            <p className="text-emerald-400 text-sm font-medium">{(order.shippingFee || 0) === 0 ? 'Miễn phí' : `${(order.shippingFee).toLocaleString('vi-VN')} ₫`}</p>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-zinc-800">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Tổng thanh toán</p>
                        <p className="text-2xl font-bold tracking-wide text-[#E6C662]">
                            {order.totalAmount.toLocaleString('vi-VN')} ₫
                        </p>
                    </div>
                </div>
            </div>

            {/* Chi tiết sản phẩm */}
            <div className="relative z-10">
                <h2 className="text-xs font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-3">
                    <svg className="w-4 h-4 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                    Sản phẩm đã đặt
                </h2>
                <div className="bg-[#121212] rounded-lg border border-zinc-800 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-800 text-zinc-400 text-[10px] uppercase tracking-widest bg-zinc-900/50">
                                    <th className="py-4 px-6 font-bold">Sản phẩm</th>
                                    <th className="py-4 px-6 font-bold text-center">Phân loại</th>
                                    <th className="py-4 px-6 font-bold text-center">Đơn giá</th>
                                    <th className="py-4 px-6 font-bold text-center">Số lượng</th>
                                    <th className="py-4 px-6 font-bold text-right">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody className="text-zinc-300 text-sm">
                                {order.items && order.items.map((item, idx) => (
                                    <tr key={item.orderItemId} className={`hover:bg-zinc-900/40 transition-colors ${idx !== order.items.length - 1 ? 'border-b border-zinc-800/60' : ''}`}>
                                        <td className="py-5 px-6 font-medium text-white flex items-center gap-4">
                                            <div>
                                                <p className="text-sm font-bold tracking-wide">{item.productName}</p>
                                                <p className="text-xs text-zinc-500 mt-1 block md:hidden">{item.color || '-'} / {item.size || '-'}</p>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-center text-zinc-400 hidden md:table-cell text-xs">
                                            {item.color || '-'} {item.size ? `• ${item.size}` : ''}
                                        </td>
                                        <td className="py-5 px-6 text-center text-zinc-400 text-xs">{item.unitPrice.toLocaleString('vi-VN')} ₫</td>
                                        <td className="py-5 px-6 text-center font-medium text-zinc-200">{item.quantity}</td>
                                        <td className="py-5 px-6 text-right font-bold text-[#D4AF37]">{item.subtotal.toLocaleString('vi-VN')} ₫</td>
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