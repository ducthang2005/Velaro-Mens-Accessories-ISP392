import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';

const BankTransferPage = () => {
    const { orderCode } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [amount, setAmount] = useState(location.state?.amount || 0);
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // Thông tin ngân hàng từ SePay
    const BANK_ID = "MBBank";
    const ACCOUNT_NO = "0967567061";
    const ACCOUNT_NAME = "NGUYEN DUC THANG";

    useEffect(() => {
        if (!orderCode) {
            navigate('/customer/checkout');
            return;
        }

        let isFinished = false;

        // Tạo vòng lặp kiểm tra trạng thái đơn hàng mỗi 3 giây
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
        }, 3000);

        return () => {
            isFinished = true;
            clearInterval(interval);
        };
    }, [orderCode, navigate]);

    if (loading) return <div className="text-center py-20">Đang tải...</div>;

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white p-10 rounded-xl shadow-lg max-w-md w-full text-center border border-gray-100">
                    <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <h2 className="text-3xl font-bold text-green-600 mb-2">Thanh toán thành công!</h2>
                    <p className="text-gray-600 mb-8">Đơn hàng <span className="font-bold">{orderCode}</span> đã được thanh toán và xác nhận.</p>
                    <button
                        onClick={() => navigate('/customer/orders', { replace: true })}
                        className="w-full py-3 bg-[#151b2b] text-white rounded-lg hover:bg-gray-800 transition font-semibold"
                    >
                        Xem Lịch sử Đơn hàng
                    </button>
                </div>
            </div>
        );
    }

    const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact.png?amount=${amount}&addInfo=${orderCode}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-xl shadow-lg max-w-md w-full text-center">
                <h2 className="text-xl font-bold text-gray-800 mb-2 uppercase tracking-wider whitespace-nowrap">Thanh toán chuyển khoản</h2>
                <p className="text-gray-600 mb-4">Mã đơn hàng: <span className="font-bold text-[#151b2b]">{orderCode}</span></p>

                <div className="bg-blue-50 p-3 rounded-lg mb-4 border border-blue-100">
                    <p className="text-sm text-gray-500 mb-1 uppercase tracking-wider">Số tiền cần thanh toán</p>
                    <p className="text-2xl font-bold text-blue-600">{Number(amount).toLocaleString('vi-VN')}₫</p>
                </div>

                <div className="flex justify-center mb-4">
                    <div className="p-2 border-2 border-dashed border-gray-300 rounded-xl bg-white shadow-inner">
                        <img src={qrUrl} alt="Mã QR Thanh Toán" className="w-56 h-56 object-contain" />
                    </div>
                </div>

                <div className="text-left bg-gray-50 p-3 rounded-lg text-sm text-gray-700 space-y-1 mb-4 border border-gray-200">
                    <p className="flex justify-between">Ngân hàng: <span className="font-semibold">{BANK_ID}</span></p>
                    <p className="flex justify-between">Chủ tài khoản: <span className="font-semibold">{ACCOUNT_NAME}</span></p>
                    <p className="flex justify-between">Số tài khoản: <span className="font-semibold">{ACCOUNT_NO}</span></p>
                    <p className="flex justify-between">Nội dung chuyển khoản: <span className="font-bold text-blue-600">{orderCode}</span></p>
                </div>

                <div className="flex items-center justify-center gap-3 text-sm text-green-700 bg-green-50 p-4 rounded-lg font-semibold border border-green-200">
                    <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                    Đang chờ hệ thống xác nhận thanh toán...
                </div>
            </div>
        </div>
    );
};

export default BankTransferPage;
