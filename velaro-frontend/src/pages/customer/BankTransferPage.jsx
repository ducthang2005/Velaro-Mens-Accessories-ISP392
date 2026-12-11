import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowRight,
    Check,
    CheckCircle2,
    Copy,
    History,
    Mail,
    RefreshCw,
    ShieldCheck,
    ShoppingBag,
} from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useNotifications } from '../../context/NotificationContext';
import VelaroLoader from '../../components/common/VelaroLoader';
import { getPaymentToastId, markRecentPaymentToast } from '../../utils/paymentToast';

const POLL_INTERVAL_MS = 3000;

const BankTransferPage = () => {
    const { orderCode } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [amount, setAmount] = useState(location.state?.amount || 0);
    const [orderId, setOrderId] = useState(location.state?.orderId || null);
    const [loading, setLoading] = useState(!location.state?.amount);
    const [checkingNow, setCheckingNow] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [copiedCode, setCopiedCode] = useState(false);
    const { lastPaymentEvent, fetchUnreadCount } = useNotifications();
    const successHandledRef = useRef(false);

    // Thông tin ngân hàng từ SePay
    const BANK_ID = "MBBank";
    const ACCOUNT_NO = "0967567061";
    const ACCOUNT_NAME = "NGUYEN DUC THANG";

    const handleCopyOrderCode = async () => {
        if (!orderCode || !navigator?.clipboard) return;
        try {
            await navigator.clipboard.writeText(orderCode);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 1800);
        } catch {
            // Ignore clipboard errors
        }
    };

    const handlePaidSuccess = useCallback(() => {
        if (successHandledRef.current || !orderCode) return;
        successHandledRef.current = true;
        setIsSuccess(true);
        setLoading(false);
        markRecentPaymentToast(orderCode);
        toast.success("Thanh toán thành công! Cảm ơn bạn.", {
            toastId: getPaymentToastId(orderCode),
        });
        fetchUnreadCount?.();
    }, [orderCode, fetchUnreadCount]);

    const checkSepayStatus = useCallback(async ({ manual = false } = {}) => {
        if (!orderCode || successHandledRef.current) return false;
        if (manual) {
            setCheckingNow(true);
        }
        try {
            const response = await api.get(`/payments/sepay/status/${orderCode}`);
            const data = response?.data;
            if (data) {
                if (Number(data.amount) > 0) {
                    setAmount((prev) => (Number(prev) > 0 ? prev : Number(data.amount)));
                }
                if (data.orderId) {
                    setOrderId((prev) => prev || data.orderId);
                }
                if (data.status === 'paid' || data.status === 'completed') {
                    handlePaidSuccess();
                    return true;
                }
            }
            if (manual) {
                toast.info("Hệ thống chưa ghi nhận giao dịch mới. Vui lòng đợi 5-10 giây rồi thử kiểm tra lại.");
            }
        } catch (error) {
            console.error("Polling error:", error);
            if (manual) {
                toast.error("Không thể kiểm tra trạng thái thanh toán lúc này.");
            }
        } finally {
            setLoading(false);
            if (manual) {
                setCheckingNow(false);
            }
        }
        return false;
    }, [orderCode, handlePaidSuccess]);

    // Real-time SSE confirmation listener
    useEffect(() => {
        if (!orderCode || isSuccess || !lastPaymentEvent) return;
        if (
            lastPaymentEvent.orderCode === orderCode
            && (lastPaymentEvent.status === 'paid' || lastPaymentEvent.status === 'completed')
        ) {
            handlePaidSuccess();
        }
    }, [lastPaymentEvent, orderCode, isSuccess, handlePaidSuccess]);

    useEffect(() => {
        if (!orderCode) {
            navigate('/customer/checkout');
            return undefined;
        }
        if (isSuccess) return undefined;

        let cancelled = false;
        const runCheck = async () => {
            if (!cancelled) {
                await checkSepayStatus({ manual: false });
            }
        };

        void runCheck();
        const interval = setInterval(runCheck, POLL_INTERVAL_MS);

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, [orderCode, navigate, isSuccess, checkSepayStatus]);

    if (loading) return <VelaroLoader label="Đang tải thông tin thanh toán..." />;

    if (isSuccess) {
        return (
            <div className="min-h-[calc(100vh-80px)] bg-primary flex items-center justify-center px-4 py-10 transition-colors duration-300">
                <div className="w-full max-w-md rounded-2xl bg-secondary border border-borderColor shadow-2xl overflow-hidden transition-colors duration-300">
                    {/* Top Accent Strip */}
                    <div className="h-1.5 w-full bg-gradient-to-r from-[#c2a45a] via-emerald-500 to-[#c2a45a]" />

                    <div className="p-6 sm:p-8 text-center">
                        {/* Success Halo Icon */}
                        <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-emerald-500/15 animate-pulse" />
                            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shadow-sm">
                                <CheckCircle2 className="h-9 w-9 stroke-[2.25]" />
                            </div>
                        </div>

                        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Giao dịch đã xác nhận
                        </div>

                        <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-textPrimary tracking-tight">
                            Thanh toán thành công!
                        </h2>
                        <p className="mt-2 text-sm text-textSecondary leading-relaxed">
                            Cảm ơn bạn đã mua sắm tại Velaro. Đơn hàng của bạn đã được ghi nhận và đang được chuẩn bị.
                        </p>

                        {/* Order Receipt Summary Card */}
                        <div className="mt-6 rounded-xl border border-borderColor bg-primary/80 p-4 text-left text-xs space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-textSecondary">Mã đơn hàng</span>
                                <button
                                    type="button"
                                    onClick={handleCopyOrderCode}
                                    title="Sao chép mã đơn hàng"
                                    className="inline-flex items-center gap-1.5 font-mono font-bold text-textPrimary hover:text-[#c2a45a] transition cursor-pointer"
                                >
                                    <span>{orderCode}</span>
                                    {copiedCode ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5 text-textMuted" />
                                    )}
                                </button>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <span className="text-textSecondary">Phương thức</span>
                                <span className="font-medium text-textPrimary">
                                    Chuyển khoản QR · SePay ({BANK_ID})
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <span className="text-textSecondary">Trạng thái</span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    Đã thanh toán
                                </span>
                            </div>

                            {Number(amount) > 0 && (
                                <div className="pt-2.5 border-t border-dashed border-borderColor flex items-center justify-between gap-2">
                                    <span className="text-textSecondary font-medium">Số tiền đã thanh toán</span>
                                    <span className="text-base font-bold text-[#a77d45] dark:text-[#cca43b]">
                                        {Number(amount).toLocaleString('vi-VN')} ₫
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="mt-6 space-y-2.5">
                            <button
                                type="button"
                                onClick={() => navigate(`/customer/orders/${orderId || orderCode}`, { replace: true })}
                                className="w-full py-3 px-4 rounded-xl bg-[#c2a45a] hover:bg-accentHover text-white dark:text-black font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                            >
                                <span>Xem chi tiết đơn hàng</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => navigate('/customer/orders', { replace: true })}
                                    className="py-2.5 px-3 rounded-xl border border-borderColor bg-primary hover:bg-tertiary text-xs font-semibold text-textPrimary inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                    <History className="w-3.5 h-3.5 text-textSecondary" />
                                    <span>Lịch sử đơn</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate('/', { replace: true })}
                                    className="py-2.5 px-3 rounded-xl border border-borderColor bg-primary hover:bg-tertiary text-xs font-semibold text-textSecondary hover:text-textPrimary inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                    <span>Trang chủ</span>
                                </button>
                            </div>
                        </div>

                        <p className="mt-5 inline-flex items-center justify-center gap-1.5 text-[11px] text-textMuted">
                            <Mail className="w-3.5 h-3.5 shrink-0" />
                            <span>Thông báo xác nhận đơn hàng đã được gửi qua email & chuông.</span>
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact.png?amount=${amount}&addInfo=${orderCode}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

    return (
        <div className="min-h-[calc(100vh-80px)] bg-primary flex items-center justify-center p-4 transition-colors duration-300">
            <div className="bg-secondary rounded-2xl shadow-xl max-w-md w-full text-center border border-borderColor overflow-hidden transition-colors duration-300">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#c2a45a] via-amber-500 to-[#c2a45a]" />
                <div className="p-6">
                    <h2 className="text-xl font-bold text-textPrimary mb-1 uppercase tracking-wider whitespace-nowrap">
                        Thanh toán chuyển khoản
                    </h2>
                    <p className="text-sm text-textSecondary mb-4">
                        Mã đơn hàng: <span className="font-mono font-bold text-textPrimary">{orderCode}</span>
                    </p>

                    <div className="bg-primary p-3.5 rounded-xl mb-4 border border-borderColor">
                        <p className="text-xs text-textSecondary mb-1 uppercase tracking-wider font-semibold">
                            Số tiền cần thanh toán
                        </p>
                        <p className="text-2xl font-bold text-accentGold">{Number(amount).toLocaleString('vi-VN')} ₫</p>
                    </div>

                    <div className="flex justify-center mb-4">
                        <div className="p-2.5 border-2 border-dashed border-borderColor rounded-xl bg-white shadow-inner">
                            <img src={qrUrl} alt="Mã QR Thanh Toán" className="w-56 h-56 object-contain" />
                        </div>
                    </div>

                    <div className="text-left bg-primary p-3.5 rounded-xl text-xs sm:text-sm text-textSecondary space-y-1.5 mb-4 border border-borderColor">
                        <p className="flex justify-between gap-2">Ngân hàng: <span className="font-semibold text-textPrimary">{BANK_ID}</span></p>
                        <p className="flex justify-between gap-2">Chủ tài khoản: <span className="font-semibold text-textPrimary">{ACCOUNT_NAME}</span></p>
                        <p className="flex justify-between gap-2">Số tài khoản: <span className="font-mono font-semibold text-textPrimary">{ACCOUNT_NO}</span></p>
                        <p className="flex justify-between gap-2">Nội dung chuyển khoản: <span className="font-mono font-bold text-accentGold">{orderCode}</span></p>
                    </div>

                    <div className="flex items-center justify-center gap-3 text-sm text-accentGold bg-primary p-3.5 rounded-xl font-semibold border border-borderColor mb-3">
                        <div className="w-4 h-4 border-2 border-accentGold border-t-transparent rounded-full animate-spin shrink-0"></div>
                        <span>Đang chờ hệ thống xác nhận thanh toán...</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => checkSepayStatus({ manual: true })}
                        disabled={checkingNow}
                        className="w-full py-2.5 px-4 rounded-xl border border-borderColor bg-primary hover:border-[#c2a45a] text-sm font-semibold text-textPrimary inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                    >
                        <RefreshCw className={`w-4 h-4 text-[#c2a45a] ${checkingNow ? 'animate-spin' : ''}`} />
                        <span>{checkingNow ? 'Đang kiểm tra giao dịch...' : 'Tôi đã chuyển khoản — Kiểm tra ngay'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BankTransferPage;
