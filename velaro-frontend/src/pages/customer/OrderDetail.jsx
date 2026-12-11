import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
    ArrowLeft,
    Clock,
    CreditCard,
    Loader2,
    MessageCircle,
    RotateCcw,
    Star,
    Truck,
} from 'lucide-react';
import orderService from '../../services/orderService';
import { TrackingModal } from '../../components/shipment';
import OrderTimeline from '../../components/order/OrderTimeline';
import OrderItemThumbnail from '../../components/order/OrderItemThumbnail';
import ReturnRequestModal from '../../components/order/ReturnRequestModal';
import { OrderDetailSkeleton } from '../../components/common/VelaroLoader';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { PATHS } from '../../constants/paths';
import { ROUTES } from '../../constants/routes';
import { getOrderStatusMeta } from '../../constants/orderStatus';

const OrderDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(0);
    const [trackingOpen, setTrackingOpen] = useState(false);
    const [returnModalOpen, setReturnModalOpen] = useState(false);
    const [retryingPayment, setRetryingPayment] = useState(false);
    const [refreshTick, setRefreshTick] = useState(0);

    const formatCleanAddress = (raw) => {
        if (!raw) return 'N/A';
        // 1. Cắt bỏ các phần chú thích (Cũ: ...) và (Gộp từ: ...)
        let clean = raw.replace(/\s*\(Cũ:[\s\S]*\)$/i, '');
        clean = clean.replace(/\s*\(Gộp từ:[\s\S]*\)$/i, '');
        clean = clean.replace(/\s*\([^)]*cũ[^)]*\)/gi, '');

        // 2. Tách dấu phẩy và loại bỏ các đoạn bị lặp trùng
        const parts = clean.split(',').map(p => p.trim()).filter(Boolean);
        const unique = [];
        for (const p of parts) {
            if (!unique.some(u => u.toLowerCase() === p.toLowerCase())) {
                unique.push(p);
            }
        }
        return unique.join(', ') || raw;
    };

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
    }, [id, refreshTick]);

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

    const handleRetryPayment = async () => {
        if (!order || retryingPayment) return;
        const method = (order.paymentMethod || '').toLowerCase();
        if (method === 'sepay') {
            navigate(`/customer/checkout/bank-transfer/${order.orderCode}`, {
                state: { amount: order.totalAmount },
            });
            return;
        }

        setRetryingPayment(true);
        try {
            const res = await api.post(API_ENDPOINTS.PAYMENT_RETRY, {
                orderCode: order.orderCode,
                amount: order.totalAmount,
                redirectUrl: window.location.origin + '/customer/payments/return',
                origin: window.location.origin,
            });
            if (res.data?.payUrl) {
                window.location.href = res.data.payUrl;
            } else {
                toast.error('Không nhận được đường dẫn thanh toán mới.');
            }
        } catch {
            toast.error('Không thể tạo yêu cầu thanh toán mới. Vui lòng thử lại sau.');
        } finally {
            setRetryingPayment(false);
        }
    };

    if (loading) return <OrderDetailSkeleton />;
    if (!order) return <div className="p-8 text-center text-red-500 bg-primary min-h-screen">Không tìm thấy đơn hàng.</div>;

    const normalizedStatus = (order.orderStatus || '').toLowerCase();
    const statusMeta = getOrderStatusMeta(normalizedStatus);
    const firstProductId = order.items?.find((i) => i.productId)?.productId;
    const canReview = normalizedStatus === 'delivered' && Boolean(firstProductId);
    const canReturn = normalizedStatus === 'delivered';
    const isOnlinePending = normalizedStatus === 'pending' && order.paymentMethod !== 'COD';
    const canRetryPayment =
        (normalizedStatus === 'pending' || normalizedStatus === 'failed')
        && order.paymentMethod !== 'COD'
        && !(normalizedStatus === 'pending' && timeLeft === 0);

    return (
        <div className="max-w-5xl mx-auto p-6 md:p-10 mt-10 mb-20 bg-primary text-textSecondary rounded-xl border border-borderColor shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-accentGold/5 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-borderColor pb-8 mb-8 gap-6 relative z-10">
                <div>
                    <h1 className="text-2xl md:text-3xl font-light text-textPrimary tracking-widest uppercase">
                        ĐƠN HÀNG <span className="font-bold text-[#D4AF37]">#{order.orderCode}</span>
                    </h1>
                    <p className="text-textSecondary mt-2 text-sm flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-accentGold animate-pulse shadow-[0_0_8px_rgba(212,175,55,0.5)]"></span>
                        Đã đặt lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </p>
                </div>
                <Link
                    to={ROUTES.ORDERS}
                    className="px-4 py-2.5 rounded-lg border border-borderColor bg-secondary/50 text-textSecondary hover:text-textPrimary hover:border-[#c2a45a] hover:bg-tertiary transition-all text-xs font-medium inline-flex items-center gap-2"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Lịch sử mua hàng
                </Link>
            </div>

            {/* Order Lifecycle Timeline */}
            <OrderTimeline order={order} />

            {/* Quick Action Strip */}
            <div className="bg-secondary rounded-lg px-6 py-4 border border-borderColor mb-8 flex flex-wrap items-center justify-between gap-3 relative z-10">
                <p className="text-xs text-textSecondary">
                    Trạng thái hiện tại:{" "}
                    <span className="font-semibold text-textPrimary">{statusMeta.label}</span>
                    {order.trackingCode && (
                        <>
                            {" "}· Mã vận đơn:{" "}
                            <span className="font-mono font-semibold text-accentGold">{order.trackingCode}</span>
                        </>
                    )}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                    {canRetryPayment && (
                        <button
                            type="button"
                            onClick={handleRetryPayment}
                            disabled={retryingPayment}
                            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#c2a45a] text-white dark:text-black hover:bg-accentHover transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
                        >
                            {retryingPayment ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <CreditCard className="w-3.5 h-3.5" />
                            )}
                            <span>{retryingPayment ? 'Đang chuyển hướng...' : 'Thanh toán lại'}</span>
                        </button>
                    )}
                    {canReview && (
                        <Link
                            to={`${PATHS.PRODUCT_DETAIL(firstProductId)}?focus=review-form`}
                            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#c2a45a] text-white dark:text-black hover:bg-accentHover transition-colors inline-flex items-center gap-1.5 shadow-xs"
                        >
                            <Star className="w-3.5 h-3.5" />
                            <span>Đánh giá sản phẩm</span>
                        </Link>
                    )}
                    {order.trackingCode && (
                        <button
                            type="button"
                            onClick={() => setTrackingOpen(true)}
                            className="px-4 py-2 rounded-lg text-xs font-medium border border-borderColor bg-primary text-textPrimary hover:border-accentGold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <Truck className="w-3.5 h-3.5 text-accentGold" />
                            <span>Theo dõi vận đơn</span>
                        </button>
                    )}
                    {canReturn && (
                        <button
                            type="button"
                            onClick={() => setReturnModalOpen(true)}
                            className="px-4 py-2 rounded-lg text-xs font-medium border border-orange-400/50 text-orange-500 hover:bg-orange-500/10 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Yêu cầu trả hàng</span>
                        </button>
                    )}
                    <Link
                        to={ROUTES.CUSTOMER_SUPPORT}
                        className="px-4 py-2 rounded-lg text-xs font-medium border border-borderColor bg-primary/60 text-textSecondary hover:text-textPrimary hover:border-accentGold transition-colors inline-flex items-center gap-1.5"
                    >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Liên hệ hỗ trợ</span>
                    </Link>
                </div>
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
                            <p className="text-textSecondary text-sm font-light leading-relaxed">{formatCleanAddress(order.customerAddress)}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-2.5">Trạng thái đơn hàng</p>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span className={`inline-flex py-1.5 px-3.5 rounded-full text-[11px] font-semibold tracking-wide uppercase items-center justify-center border ${statusMeta.badgeClass}`}>
                                    {statusMeta.label}
                                </span>

                                {isOnlinePending && timeLeft > 0 && (
                                    <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 text-[11px] font-medium bg-red-50 dark:bg-red-950/30 px-3.5 py-1.5 rounded-full border border-red-200 dark:border-red-900/60">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>Hết hạn sau: {formatTime(timeLeft)}</span>
                                    </span>
                                )}

                                {isOnlinePending && timeLeft === 0 && (
                                    <span className="text-textMuted text-xs italic px-1 py-1">
                                        Đơn hàng đã hết hạn
                                    </span>
                                )}

                                {canRetryPayment && (
                                    <button
                                        type="button"
                                        onClick={handleRetryPayment}
                                        disabled={retryingPayment}
                                        className="px-4 py-2 bg-[#c2a45a] hover:bg-accentHover text-white dark:text-black rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
                                    >
                                        {retryingPayment ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            <CreditCard className="w-3.5 h-3.5" />
                                        )}
                                        <span>{retryingPayment ? 'Đang chuyển hướng...' : 'Thử thanh toán lại'}</span>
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
                            <p className="text-emerald-500 text-sm font-medium whitespace-nowrap">{(order.shippingFee || 0) === 0 ? 'Miễn phí' : `${(order.shippingFee).toLocaleString('vi-VN')}\u00A0₫`}</p>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-borderColor">
                        <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-2">Tổng thanh toán</p>
                        <p className="text-2xl font-bold tracking-wide text-accentGold whitespace-nowrap">
                            {order.totalAmount.toLocaleString('vi-VN')}&nbsp;₫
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
                                        <td className="py-5 px-6 font-medium text-textPrimary flex items-center gap-3.5">
                                            <OrderItemThumbnail
                                                src={item.imageUrl}
                                                alt={item.productName || 'Sản phẩm'}
                                                size="sm"
                                            />
                                            <div>
                                                <p className="text-sm font-bold tracking-wide">{item.productName}</p>
                                                <p className="text-xs text-textSecondary mt-1 block md:hidden">{item.color || '-'} / {item.size || '-'}</p>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-center text-textSecondary hidden md:table-cell text-xs">
                                            {item.color || '-'} {item.size ? `• ${item.size}` : ''}
                                        </td>
                                        <td className="py-5 px-6 text-center text-textSecondary text-xs whitespace-nowrap">{item.unitPrice.toLocaleString('vi-VN')}&nbsp;₫</td>
                                        <td className="py-5 px-6 text-center font-medium text-textPrimary">{item.quantity}</td>
                                        <td className="py-5 px-6 text-right font-bold text-accentGold whitespace-nowrap">{item.subtotal.toLocaleString('vi-VN')}&nbsp;₫</td>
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

            {returnModalOpen && (
                <ReturnRequestModal
                    order={order}
                    onClose={() => setReturnModalOpen(false)}
                    onSuccess={() => {
                        setReturnModalOpen(false);
                        setRefreshTick((t) => t + 1);
                    }}
                />
            )}
        </div>
    );
};

export default OrderDetail;