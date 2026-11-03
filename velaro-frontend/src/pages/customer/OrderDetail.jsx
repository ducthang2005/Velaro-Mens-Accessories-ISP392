import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import orderService from '../../services/orderService';
import { TrackingModal } from '../../components/shipment';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

const OrderDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(0);
    const [trackingOpen, setTrackingOpen] = useState(false);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                let actualId = id;
                // Nếu id truyền vào là orderCode (VD: VLR-xxx)
                if (isNaN(Number(id))) {
                    const allOrders = await orderService.getAll();
                    const matchedOrder = allOrders.find(o => o.orderCode === id);
                    if (matchedOrder) {
                        actualId = matchedOrder.orderId;
                        // Tùy chọn: Đổi URL lại cho đúng id số nếu muốn
                        window.history.replaceState(null, '', `/customer/orders/${actualId}`);
                    } else {
                        throw new Error("Không tìm thấy đơn hàng");
                    }
                }
                const fetchedOrder = await orderService.getById(actualId);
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

    if (loading) return <div className="p-8 text-center text-textSecondary bg-primary min-h-screen">Đang tải chi tiết đơn hàng...</div>;
    if (!order) return <div className="p-8 text-center text-red-500 bg-primary min-h-screen">Không tìm thấy đơn hàng.</div>;

    return (
        <div className="max-w-5xl mx-auto p-6 md:p-10 mt-10 mb-20 bg-primary text-textSecondary rounded-xl border border-borderColor shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-accentGold/5 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-borderColor pb-8 mb-10 gap-6 relative z-10">
                <div>
                    <h1 className="text-2xl md:text-3xl font-light text-textPrimary tracking-widest uppercase">
                        ĐƠN HÀNG <span className="font-bold text-[#D4AF37]">#{order.orderCode}</span>
                    </h1>
                    <p className="text-textSecondary mt-2 text-sm flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-accentGold animate-pulse shadow-[0_0_8px_rgba(212,175,55,0.5)]"></span>
                        Đã đặt lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </p>
                </div>
                <Link to="/customer/orders" className="px-5 py-2 rounded-none border border-borderColor text-textSecondary hover:text-textPrimary hover:border-accentGold hover:bg-tertiary transition-all text-xs uppercase tracking-widest font-medium flex items-center gap-2">
                    &larr; Lịch sử mua hàng
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 relative z-10">
                {/* Thông tin giao hàng Card */}
                <div className="bg-secondary rounded-lg p-8 border border-borderColor relative overflow-hidden shadow-sm group hover:border-accentGold/30 transition-all duration-300">
                    <h2 className="text-xs font-bold text-textPrimary uppercase tracking-widest mb-8 flex items-center gap-3 border-b border-borderColor pb-3">
                        <svg className="w-4 h-4 text-accentGold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        Thông tin giao hàng
                    </h2>

                    <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-1.5">Người nhận</p>
                            <p className="text-textPrimary text-sm font-medium">{order.customerName || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-1.5">Số điện thoại</p>
                            <p className="text-textPrimary text-sm font-medium">{order.customerPhone || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-1.5">Địa chỉ</p>
                            <p className="text-textSecondary text-sm font-light leading-relaxed">{order.customerAddress || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-2">Trạng thái đơn hàng</p>
                            <div className="flex flex-row items-stretch gap-2 overflow-x-auto custom-scrollbar pb-1">
                                <span className={`inline-flex py-2 px-3 rounded-none text-[10px] font-bold tracking-wider uppercase items-center justify-center border whitespace-nowrap ${(order.orderStatus === 'completed' || order.orderStatus === 'delivered' || order.orderStatus === 'returned') ? 'bg-emerald-100 text-emerald-600 border-emerald-200' :
                                        (order.orderStatus === 'failed' || order.orderStatus === 'cancelled') ? 'bg-red-100 text-red-600 border-red-200' :
                                            (order.orderStatus === 'shipping') ? 'bg-blue-100 text-blue-600 border-blue-200' :
                                                (order.orderStatus === 'paid') ? 'bg-blue-100 text-blue-600 border-blue-200' :
                                                    (order.orderStatus === 'confirmed') ? 'bg-cyan-100 text-cyan-600 border-cyan-200' :
                                                        (order.orderStatus === 'processing') ? 'bg-amber-100 text-amber-600 border-amber-200' :
                                                            (order.orderStatus === 'returning') ? 'bg-purple-100 text-purple-600 border-purple-200' :
                                                                'bg-tertiary text-textSecondary border-borderColor'
                                    }`}>
                                    {order.orderStatus === 'completed' ? 'Hoàn Thành' :
                                        order.orderStatus === 'delivered' ? 'Đã Giao Hàng' :
                                            order.orderStatus === 'shipping' ? 'Đang Giao Hàng' :
                                                order.orderStatus === 'paid' ? 'Đã Thanh Toán' :
                                                    order.orderStatus === 'confirmed' ? 'Đã Xác Nhận' :
                                                        order.orderStatus === 'processing' ? 'Đang Chuẩn Bị Hàng' :
                                                            order.orderStatus === 'returning' ? 'Đang Hoàn Trả' :
                                                                order.orderStatus === 'returned' ? 'Hoàn Trả Thành Công' :
                                                                    order.orderStatus === 'failed' ? 'Thất Bại' :
                                                                        order.orderStatus === 'cancelled' ? 'Đã Hủy' : 'Chờ Xử Lý'}
                                </span>

                                {order.orderStatus === 'pending' && order.paymentMethod !== 'COD' && timeLeft > 0 && (
                                    <span className="text-red-600 text-[11px] font-medium flex items-center justify-center bg-red-50 px-3 py-2 border border-red-200 whitespace-nowrap">
                                        Hết hạn sau: {formatTime(timeLeft)}
                                    </span>
                                )}

                                {order.orderStatus === 'pending' && order.paymentMethod !== 'COD' && timeLeft === 0 && (
                                    <span className="text-textSecondary text-[11px] italic flex items-center px-2 py-2">
                                        Đơn hàng đã hết hạn
                                    </span>
                                )}

                                {(order.orderStatus === 'pending' || order.orderStatus === 'failed') && order.paymentMethod !== 'COD' && !(order.orderStatus === 'pending' && timeLeft === 0) && (
                                    <button
                                        onClick={async () => {
                                            const method = (order.paymentMethod || '').toLowerCase();
                                            if (method === 'sepay') {
                                                navigate(`/customer/checkout/bank-transfer/${order.orderCode}`, { state: { amount: order.totalAmount } });
                                                return;
                                            }
                                            
                                            try {
                                                const res = await api.post(API_ENDPOINTS.PAYMENT_RETRY, {
                                                    orderCode: order.orderCode,
                                                    amount: order.totalAmount,
                                                    redirectUrl: window.location.origin + '/customer/payments/return',
                                                    origin: window.location.origin
                                                });
                                                if (res.data && res.data.payUrl) {
                                                    if (res.data.payUrl.includes('/customer/payments/momo-checkout/')) {
                                                        const relativePath = res.data.payUrl.substring(res.data.payUrl.indexOf('/customer/payments/momo-checkout/'));
                                                        navigate(relativePath);
                                                    } else if (res.data.payUrl.startsWith('http://') || res.data.payUrl.startsWith('https://')) {
                                                        window.location.href = res.data.payUrl;
                                                    } else {
                                                        navigate(res.data.payUrl);
                                                    }
                                                }
                                            } catch (err) {
                                                alert("Không thể tạo yêu cầu thanh toán mới. Vui lòng thử lại sau.");
                                            }
                                        }}
                                        className="px-4 py-2 bg-accentGold hover:bg-accentHover text-black rounded-none text-xs font-bold uppercase tracking-wider transition-colors w-fit shadow-lg whitespace-nowrap shrink-0"
                                    >
                                        Thử thanh toán lại
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Thông tin thanh toán Card */}
                <div className="bg-secondary rounded-lg p-8 border border-borderColor relative overflow-hidden shadow-sm group hover:border-accentGold/30 transition-all duration-300">
                    <h2 className="text-xs font-bold text-textPrimary uppercase tracking-widest mb-8 flex items-center gap-3 border-b border-borderColor pb-3">
                        <svg className="w-4 h-4 text-accentGold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                        Thanh toán
                    </h2>

                    <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-1.5">Phương thức</p>
                            <p className="text-textPrimary text-sm font-medium">{order.paymentMethod || 'Chưa rõ'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-1.5">Mã giao dịch</p>
                            <p className="text-textPrimary text-sm font-mono tracking-wider">{order.transactionCode || 'N/A'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-1.5">Phí vận chuyển</p>
                            <p className="text-emerald-500 text-sm font-medium">{(order.shippingFee || 0) === 0 ? 'Miễn phí' : `${(order.shippingFee).toLocaleString('vi-VN')} ₫`}</p>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-borderColor">
                        <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-2">Tổng thanh toán</p>
                        <p className="text-2xl font-bold tracking-wide text-accentGold">
                            {order.totalAmount.toLocaleString('vi-VN')} ₫
                        </p>
                    </div>
                </div>
            </div>

            {/* Chi tiết sản phẩm */}
            <div className="relative z-10">
                <h2 className="text-xs font-bold text-textPrimary uppercase tracking-widest mb-6 flex items-center gap-3">
                    <svg className="w-4 h-4 text-accentGold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                    Sản phẩm đã đặt
                </h2>
                <div className="bg-secondary rounded-lg border border-borderColor overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-borderColor text-textSecondary text-[10px] uppercase tracking-widest bg-tertiary">
                                    <th className="py-4 px-6 font-bold">Sản phẩm</th>
                                    <th className="py-4 px-6 font-bold text-center">Phân loại</th>
                                    <th className="py-4 px-6 font-bold text-center">Đơn giá</th>
                                    <th className="py-4 px-6 font-bold text-center">Số lượng</th>
                                    <th className="py-4 px-6 font-bold text-right">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody className="text-textSecondary text-sm">
                                {order.items && order.items.map((item, idx) => (
                                    <tr key={item.orderItemId} className={`hover:bg-tertiary transition-colors ${idx !== order.items.length - 1 ? 'border-b border-borderColor' : ''}`}>
                                        <td className="py-5 px-6 font-medium text-textPrimary flex items-center gap-4">
                                            <div>
                                                <p className="text-sm font-bold tracking-wide">{item.productName}</p>
                                                <p className="text-xs text-textSecondary mt-1 block md:hidden">{item.color || '-'} / {item.size || '-'}</p>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-center text-textSecondary hidden md:table-cell text-xs">
                                            {item.color || '-'} {item.size ? `• ${item.size}` : ''}
                                        </td>
                                        <td className="py-5 px-6 text-center text-textSecondary text-xs">{item.unitPrice.toLocaleString('vi-VN')} ₫</td>
                                        <td className="py-5 px-6 text-center font-medium text-textPrimary">{item.quantity}</td>
                                        <td className="py-5 px-6 text-right font-bold text-accentGold">{item.subtotal.toLocaleString('vi-VN')} ₫</td>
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