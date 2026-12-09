import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useNotifications } from '../../context/NotificationContext';

const BankTransferPage = () => {
    const { orderCode } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [amount, setAmount] = useState(location.state?.amount || 0);
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const { lastPaymentEvent, sseConnected } = useNotifications();

    // Thông tin ngân hàng từ SePay
    const BANK_ID = "MBBank";
    const ACCOUNT_NO = "0967567061";
    const ACCOUNT_NAME = "NGUYEN DUC THANG";

    // Real-time SSE confirmation listener
    useEffect(() => {
        if (!orderCode || isSuccess || !lastPaymentEvent) return;
        if (
            lastPaymentEvent.orderCode === orderCode
            && (lastPaymentEvent.status === 'paid' || lastPaymentEvent.status === 'completed')
        ) {
            setIsSuccess(true);
            toast.success("Thanh toán thành công! Cảm ơn bạn.");
        }
    }, [lastPaymentEvent, orderCode, isSuccess]);

    useEffect(() => {
        if (!orderCode) {
            navigate('/customer/checkout');
            return;
        }
        if (isSuccess) return;

        let isFinished = false;
        const pollMs = sseConnected ? 10000 : 3000;

        // Fallback polling (10s khi có SSE, 3s nếu SSE chưa kết nối)
        const interval = setInterval(async () => {
            if (isFinished) return;
            try {
                const response = await api.get(`/payments/sepay/status/${orderCode}`);
                if (response.data && (response.data.status === 'paid' || response.data.status === 'completed')) {
                    if (!isFinished) {
                        isFinished = true;
                        clearInterval(interval);
                        setIsSuccess(true);
                        toast.success("Thanh toán thành công! Cảm ơn bạn.");
                    }
                }
            } catch (error) {
                console.error("Polling error:", error);
            }
        }, pollMs);

        return () => {
            isFinished = true;
            clearInterval(interval);
        };
    }, [orderCode, navigate, isSuccess, sseConnected]);

    if (loading) return <div className="text-center py-20">Đang tải...</div>;

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-primary flex items-center justify-center p-4 transition-colors duration-300">
                <div className="bg-secondary p-10 rounded-xl shadow-lg max-w-md w-full text-center border border-borderColor transition-colors duration-300">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-200">
                        <svg className="w-10 h-10 stroke-current" fill="none" strokeWidth="4" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <h2 className="text-3xl font-bold text-green-600 mb-2">Thanh toán thành công!</h2>
                    <p className="text-accentGold font-semibold mb-8">Đơn hàng <span className="font-extrabold">{orderCode}</span> đã được thanh toán và xác nhận.</p>
                    <button
                        onClick={() => navigate('/customer/orders', { replace: true })}
                        className="w-full py-3 bg-tertiary text-textPrimary border border-borderColor rounded-lg hover:border-accentGold hover:text-accentGold transition font-bold tracking-wider uppercase text-sm"
                    >
                        Xem Lịch sử Đơn hàng
                    </button>
                </div>
            </div>
        );
    }

    const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact.png?amount=${amount}&addInfo=${orderCode}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-primary flex items-center justify-center p-4 transition-colors duration-300">
            <div className="bg-white dark:bg-secondary p-6 rounded-xl shadow-lg max-w-md w-full text-center border border-transparent dark:border-borderColor transition-colors duration-300">
                <h2 className="text-xl font-bold text-gray-800 dark:text-textPrimary mb-2 uppercase tracking-wider whitespace-nowrap">Thanh toán chuyển khoản</h2>
                <p className="text-gray-600 dark:text-textSecondary mb-4">Mã đơn hàng: <span className="font-bold text-[#151b2b] dark:text-blue-400">{orderCode}</span></p>

                <div className="bg-tertiary p-3 rounded-lg mb-4 border border-borderColor">
                    <p className="text-sm text-textSecondary mb-1 uppercase tracking-wider font-semibold">Số tiền cần thanh toán</p>
                    <p className="text-2xl font-bold text-accentGold">{Number(amount).toLocaleString('vi-VN')}₫</p>
                </div>

                <div className="flex justify-center mb-4">
                    <div className="p-2 border-2 border-dashed border-borderColor rounded-xl bg-white shadow-inner">
                        <img src={qrUrl} alt="Mã QR Thanh Toán" className="w-56 h-56 object-contain" />
                    </div>
                </div>

                <div className="text-left bg-tertiary p-3 rounded-lg text-sm text-textSecondary space-y-1 mb-4 border border-borderColor">
                    <p className="flex justify-between">Ngân hàng: <span className="font-semibold text-textPrimary">{BANK_ID}</span></p>
                    <p className="flex justify-between">Chủ tài khoản: <span className="font-semibold text-textPrimary">{ACCOUNT_NAME}</span></p>
                    <p className="flex justify-between">Số tài khoản: <span className="font-semibold text-textPrimary">{ACCOUNT_NO}</span></p>
                    <p className="flex justify-between">Nội dung chuyển khoản: <span className="font-bold text-accentGold">{orderCode}</span></p>
                </div>

                <div className="flex items-center justify-center gap-3 text-sm text-accentGold bg-tertiary p-4 rounded-lg font-bold border border-borderColor">
                    <div className="w-5 h-5 border-2 border-accentGold border-t-transparent rounded-full animate-spin"></div>
                    Đang chờ hệ thống xác nhận thanh toán...
                </div>
            </div>
        </div>
    );
};

export default BankTransferPage;
