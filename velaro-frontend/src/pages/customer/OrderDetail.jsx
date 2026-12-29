import { useState, useEffect } from 'react';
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
    Copy,
    Check,
    ShoppingBag,
    MapPin,
    User,
    ShieldCheck,
    Gift,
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
    const [copiedKey, setCopiedKey] = useState(null);

    const formatCleanAddress = (raw) => {
        if (!raw) return 'N/A';
        // 1. Cắt bỏ các phần chú thích (Cũ: ...) và (Gộp từ: ...)
        let clean = raw.replace(/\s*\(Cũ:[\s\S]*\)$/i, '');
        clean = clean.replace(/\s*\(Gộp từ:[\s\S]*\)$/i, '');
        clean = clean.replace(/\s*\([^)]*cũ[^)]*\)/gi, '');

        // 2. Tách dấu phẩy và loại bỏ các đoạn bị lặp trùng
        const parts = clean.split(',').map((p) => p.trim()).filter(Boolean);
        const unique = [];
        for (const p of parts) {
            if (!unique.some((u) => u.toLowerCase() === p.toLowerCase())) {
                unique.push(p);
            }
        }
        return unique.join(', ') || raw;
    };

    const handleCopy = async (value, key, label) => {
        if (!value) return;
        try {
            await navigator.clipboard?.writeText(String(value));
            setCopiedKey(key);
            toast.success(`Đã sao chép ${label}`);
            setTimeout(() => {
                setCopiedKey((prev) => (prev === key ? null : prev));
            }, 1500);
        } catch {
            toast.error('Không thể sao chép vào bộ nhớ tạm.');
        }
    };

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                let actualId = id;
                // Nếu id truyền vào là orderCode (VD: VLR-xxx)
                if (isNaN(Number(id))) {
                    const allOrders = await orderService.getAll();
                    const matchedOrder = allOrders.find((o) => o.orderCode === id);
                    if (matchedOrder) {
                        actualId = matchedOrder.orderId;
                        window.history.replaceState(null, '', `/customer/orders/${actualId}`);
                    } else {
                        throw new Error('Không tìm thấy đơn hàng');
                    }
                }
                const fetchedOrder = await orderService.getById(actualId);
                setOrder(fetchedOrder);
            } catch (error) {
                console.error('Lỗi lấy chi tiết đơn hàng:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();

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
                setTimeLeft(diff <= 0 ? 0 : diff);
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
    if (!order) {
        return (
            <div className="p-10 text-center text-rose-500 bg-primary min-h-screen">
                Không tìm thấy đơn hàng.
            </div>
        );
    }

    const normalizedStatus = (order.orderStatus || '').toLowerCase();
    const statusMeta = getOrderStatusMeta(normalizedStatus);
    const items = Array.isArray(order.items) ? order.items : [];
    const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);
    const shippingFee = Number(order.shippingFee) || 0;
    const totalAmount = Number(order.totalAmount) || 0;
    const discountAmount = Math.max(0, itemsSubtotal + shippingFee - totalAmount);

    const firstProductId = items.find((i) => i.productId)?.productId;
    const canReview = normalizedStatus === 'delivered' && Boolean(firstProductId);
    const canReturn = normalizedStatus === 'delivered';
    const isOnlinePending = normalizedStatus === 'pending' && order.paymentMethod !== 'COD';
    const canRetryPayment =
        (normalizedStatus === 'pending' || normalizedStatus === 'failed') &&
        order.paymentMethod !== 'COD' &&
        !(normalizedStatus === 'pending' && timeLeft === 0);

    return (
        <div className="min-h-screen bg-primary text-textPrimary transition-colors duration-300">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
                {/* Hero Header */}
                <header className="mb-6 space-y-3">
                    <Link
                        to={ROUTES.ORDERS}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-textSecondary hover:text-accentGold transition whitespace-nowrap"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Lịch sử mua hàng</span>
                    </Link>

                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accentGold mb-1.5">
                                Chi tiết đơn&nbsp;hàng
                            </p>
                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                                <h1 className="font-luxury text-2xl sm:text-3xl font-bold text-textPrimary tracking-tight text-balance">
                                    Đơn hàng <span className="text-accentGold">#{order.orderCode}</span>
                                </h1>

                                <button
                                    type="button"
                                    onClick={() => handleCopy(order.orderCode, 'orderCode', 'mã đơn hàng')}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-borderColor bg-secondary/40 px-2.5 py-1 text-xs font-medium text-textSecondary hover:border-accentGold/60 hover:text-textPrimary transition cursor-pointer whitespace-nowrap"
                                    title="Sao chép mã đơn hàng"
                                >
                                    {copiedKey === 'orderCode' ? (
                                        <>
                                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>Đã chép</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-3.5 h-3.5" />
                                            <span>Sao chép</span>
                                        </>
                                    )}
                                </button>

                                <span
                                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${statusMeta.badgeClass}`}
                                >
                                    {statusMeta.label}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 mt-2 text-xs text-textSecondary">
                                <span className="inline-flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-accentGold shadow-[0_0_8px_rgba(167,125,69,0.45)]" />
                                    <span>Đặt lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}</span>
                                </span>

                                {isOnlinePending && timeLeft > 0 && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-300 whitespace-nowrap">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>Hết hạn sau: {formatTime(timeLeft)}</span>
                                    </span>
                                )}

                                {isOnlinePending && timeLeft === 0 && (
                                    <span className="inline-flex items-center rounded-full border border-borderColor bg-secondary px-2.5 py-0.5 text-[11px] italic text-textMuted whitespace-nowrap">
                                        Đơn hàng đã hết hạn
                                    </span>
                                )}

                                {order.trackingCode && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-borderColor bg-secondary/70 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-accentGold whitespace-nowrap">
                                        Mã vận đơn: {order.trackingCode}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Contextual Action Bar */}
                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            {canRetryPayment && (
                                <button
                                    type="button"
                                    onClick={handleRetryPayment}
                                    disabled={retryingPayment}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-accentGold px-4 py-2 text-xs font-bold uppercase tracking-wider text-white dark:text-black hover:bg-accentHover transition shadow-xs cursor-pointer whitespace-nowrap disabled:opacity-60"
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
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-accentGold px-4 py-2 text-xs font-bold uppercase tracking-wider text-white dark:text-black hover:bg-accentHover transition shadow-xs whitespace-nowrap"
                                >
                                    <Star className="w-3.5 h-3.5" />
                                    <span>Đánh giá sản phẩm</span>
                                </Link>
                            )}

                            {order.trackingCode && (
                                <button
                                    type="button"
                                    onClick={() => setTrackingOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-primary px-4 py-2 text-xs font-semibold text-textPrimary hover:border-accentGold hover:text-accentGold transition cursor-pointer whitespace-nowrap"
                                >
                                    <Truck className="w-3.5 h-3.5 text-accentGold" />
                                    <span>Theo dõi vận đơn</span>
                                </button>
                            )}

                            {canReturn && (
                                <button
                                    type="button"
                                    onClick={() => setReturnModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 transition cursor-pointer whitespace-nowrap"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>Yêu cầu trả hàng</span>
                                </button>
                            )}

                            <Link
                                to={ROUTES.CUSTOMER_SUPPORT}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-primary px-4 py-2 text-xs font-semibold text-textPrimary hover:border-accentGold hover:text-accentGold transition whitespace-nowrap"
                            >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Liên hệ hỗ trợ</span>
                            </Link>
                        </div>
                    </div>
                </header>

                {/* Order Lifecycle Timeline */}
                <OrderTimeline order={order} />

                {/* Asymmetric 2-Column Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Column (8/12): Product List Card */}
                    <section className="lg:col-span-8 rounded-2xl border border-borderColor bg-primary shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)] overflow-hidden">
                        <div className="px-5 sm:px-6 py-4 border-b border-borderColor/80 flex items-center justify-between gap-2">
                            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-textPrimary flex items-center gap-2 text-balance">
                                <ShoppingBag className="w-4 h-4 text-accentGold shrink-0" />
                                <span>Sản phẩm đã&nbsp;đặt</span>
                            </h2>
                            <span className="rounded-full border border-borderColor bg-secondary/60 px-2.5 py-0.5 text-xs font-semibold text-textSecondary whitespace-nowrap">
                                {totalQuantity || items.length} sản phẩm
                            </span>
                        </div>

                        <div className="p-5 sm:p-6 space-y-3.5">
                            {items.length === 0 ? (
                                <p className="text-sm text-textSecondary text-center py-6">
                                    Không có dữ liệu sản phẩm.
                                </p>
                            ) : (
                                items.map((item) => {
                                    const productLink = item.productId
                                        ? PATHS.PRODUCT_DETAIL(item.productId)
                                        : null;
                                    const variantLabel = !item.color && !item.size;

                                    return (
                                        <div
                                            key={item.orderItemId}
                                            className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-borderColor/80 bg-secondary/25 hover:border-accentGold/40 transition"
                                        >
                                            {productLink ? (
                                                <Link to={productLink} className="shrink-0 self-start sm:self-center">
                                                    <OrderItemThumbnail
                                                        src={item.imageUrl}
                                                        alt={item.productName || 'Sản phẩm'}
                                                        size="md"
                                                    />
                                                </Link>
                                            ) : (
                                                <OrderItemThumbnail
                                                    src={item.imageUrl}
                                                    alt={item.productName || 'Sản phẩm'}
                                                    size="md"
                                                />
                                            )}

                                            <div className="min-w-0 flex-1">
                                                {productLink ? (
                                                    <Link
                                                        to={productLink}
                                                        className="text-sm sm:text-base font-bold text-textPrimary hover:text-accentGold transition leading-snug line-clamp-2"
                                                    >
                                                        {item.productName}
                                                    </Link>
                                                ) : (
                                                    <p className="text-sm sm:text-base font-bold text-textPrimary leading-snug line-clamp-2">
                                                        {item.productName}
                                                    </p>
                                                )}

                                                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                                    {item.color && (
                                                        <span className="rounded-full border border-borderColor bg-primary px-2.5 py-0.5 text-[11px] font-medium text-textSecondary whitespace-nowrap">
                                                            {item.color}
                                                        </span>
                                                    )}
                                                    {item.size && (
                                                        <span className="rounded-full border border-borderColor bg-primary px-2.5 py-0.5 text-[11px] font-medium text-textSecondary whitespace-nowrap">
                                                            {item.size}
                                                        </span>
                                                    )}
                                                    {variantLabel && (
                                                        <span className="rounded-full border border-borderColor bg-primary px-2.5 py-0.5 text-[11px] font-medium text-textMuted whitespace-nowrap">
                                                            Tiêu chuẩn
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="text-xs text-textMuted mt-2 whitespace-nowrap">
                                                    Đơn giá: {(Number(item.unitPrice) || 0).toLocaleString('vi-VN')}&nbsp;₫
                                                </p>
                                            </div>

                                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-borderColor/60 shrink-0">
                                                <span className="rounded-md border border-borderColor/80 bg-secondary px-2.5 py-0.5 text-xs font-semibold text-textSecondary whitespace-nowrap">
                                                    SL: {item.quantity}
                                                </span>
                                                <p className="text-base sm:text-lg font-bold text-accentGold whitespace-nowrap">
                                                    {(Number(item.subtotal) || 0).toLocaleString('vi-VN')}&nbsp;₫
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Velaro Assurance Strip */}
                        <div className="px-5 sm:px-6 py-3.5 border-t border-borderColor/80 bg-secondary/40 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-textSecondary">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-accentGold shrink-0" />
                                <span className="whitespace-nowrap">Chính hãng 100%</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <RotateCcw className="w-4 h-4 text-accentGold shrink-0" />
                                <span className="whitespace-nowrap">Đổi trả 7&nbsp;ngày</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Gift className="w-4 h-4 text-accentGold shrink-0" />
                                <span className="whitespace-nowrap">Hộp quà Velaro</span>
                            </div>
                        </div>
                    </section>

                    {/* Right Column (4/12): Payment Summary + Shipping Address */}
                    <aside className="lg:col-span-4 space-y-5">
                        {/* Payment Summary Card */}
                        <div className="rounded-2xl border border-borderColor bg-primary shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)] overflow-hidden">
                            <div className="px-5 py-4 border-b border-borderColor/80 flex items-center justify-between gap-2">
                                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-textPrimary flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-accentGold shrink-0" />
                                    <span>Thanh&nbsp;toán</span>
                                </h2>
                                <span className="rounded-md border border-accentGold/30 bg-accentGold/10 px-2.5 py-0.5 text-[11px] font-bold text-accentGold whitespace-nowrap">
                                    {order.paymentMethod || 'Chưa rõ'}
                                </span>
                            </div>

                            <div className="p-5 space-y-3 text-xs">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-textSecondary">Mã giao dịch</span>
                                    {order.transactionCode ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCopy(order.transactionCode, 'txCode', 'mã giao dịch')
                                            }
                                            className="inline-flex items-center gap-1.5 font-mono font-semibold text-textPrimary hover:text-accentGold transition cursor-pointer"
                                            title="Sao chép mã giao dịch"
                                        >
                                            <span>{order.transactionCode}</span>
                                            {copiedKey === 'txCode' ? (
                                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                            ) : (
                                                <Copy className="w-3 h-3 text-textMuted" />
                                            )}
                                        </button>
                                    ) : (
                                        <span className="font-mono text-textMuted">N/A</span>
                                    )}
                                </div>

                                <div className="border-t border-dashed border-borderColor my-2" />

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-textSecondary">
                                        Tạm tính ({totalQuantity || items.length} món)
                                    </span>
                                    <span className="font-medium text-textPrimary whitespace-nowrap">
                                        {itemsSubtotal.toLocaleString('vi-VN')}&nbsp;₫
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-textSecondary">Phí vận chuyển</span>
                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                                        {shippingFee === 0
                                            ? 'Miễn phí'
                                            : `${shippingFee.toLocaleString('vi-VN')}\u00A0₫`}
                                    </span>
                                </div>

                                {discountAmount > 0 && (
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-textSecondary">Giảm giá</span>
                                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                                            -{discountAmount.toLocaleString('vi-VN')}&nbsp;₫
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="px-5 py-4 border-t border-borderColor/80 bg-accentGold/10 flex items-center justify-between gap-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-textPrimary whitespace-nowrap">
                                    Tổng thanh toán
                                </span>
                                <span className="text-xl font-bold text-accentGold whitespace-nowrap">
                                    {totalAmount.toLocaleString('vi-VN')}&nbsp;₫
                                </span>
                            </div>
                        </div>

                        {/* Shipping Info Card */}
                        <div className="rounded-2xl border border-borderColor bg-primary shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)] overflow-hidden">
                            <div className="px-5 py-4 border-b border-borderColor/80">
                                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-textPrimary flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-accentGold shrink-0" />
                                    <span>Thông tin nhận&nbsp;hàng</span>
                                </h2>
                            </div>

                            <div className="p-5 space-y-3.5 text-xs">
                                <div className="flex items-start gap-2.5">
                                    <User className="w-4 h-4 text-accentGold shrink-0 mt-0.5" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-textPrimary break-words">
                                            {order.customerName || 'N/A'}
                                        </p>
                                        <p className="mt-0.5 font-mono text-textSecondary">
                                            {order.customerPhone || 'N/A'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5">
                                    <MapPin className="w-4 h-4 text-accentGold shrink-0 mt-0.5" />
                                    <p className="leading-relaxed text-textSecondary text-pretty">
                                        {formatCleanAddress(order.customerAddress)}
                                    </p>
                                </div>

                                {order.trackingCode && (
                                    <div className="pt-3 border-t border-borderColor/80 flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-textMuted">
                                            Mã vận đơn
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setTrackingOpen(true)}
                                            className="rounded-lg border border-borderColor bg-secondary px-2.5 py-1 font-mono font-semibold text-accentGold hover:border-accentGold/60 transition cursor-pointer whitespace-nowrap"
                                        >
                                            {order.trackingCode}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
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
