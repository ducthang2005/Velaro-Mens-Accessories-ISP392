import React, { useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import momoLogo from '../../assets/images/momo_logo.svg';

const MomoCheckoutPage = () => {
    const { orderCode } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const amount = searchParams.get('amount') || 0;
    const [processing, setProcessing] = useState(false);

    const formattedAmount = Number(amount).toLocaleString('vi-VN') + '₫';

    // Xử lý mô phỏng thanh toán thành công
    const handleSuccess = () => {
        setProcessing(true);
        const transId = 'MOMO_SB_' + Date.now();
        const successUrl = `${ROUTES.PAYMENT_RETURN}?orderId=${encodeURIComponent(orderCode)}&amount=${amount}&resultCode=0&transId=${transId}&message=${encodeURIComponent('Thanh toán qua ví MoMo thành công')}`;
        navigate(successUrl);
    };

    // Xử lý mô phỏng hủy thanh toán
    const handleCancel = () => {
        setProcessing(true);
        const cancelUrl = `${ROUTES.PAYMENT_RETURN}?orderId=${encodeURIComponent(orderCode)}&amount=${amount}&resultCode=1006&message=${encodeURIComponent('Giao dịch MoMo bị hủy bởi người dùng')}`;
        navigate(cancelUrl);
    };

    const qrData = `2|99|0967567061|VELARO MENS ACCESSORIES|contact@velaro.vn|0|0|${amount}|${orderCode}|transfer_p2p`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(qrData)}`;

    return (
        <div className="min-h-screen bg-[#FBF9F5] dark:bg-primary py-10 px-4 transition-colors duration-300 flex items-center justify-center">
            <div className="max-w-3xl w-full bg-white dark:bg-secondary rounded-2xl shadow-xl border border-gray-200 dark:border-borderColor overflow-hidden transition-colors duration-300">
                {/* Header MoMo */}
                <div className="bg-gradient-to-r from-[#A50064] to-[#D82D8B] p-6 text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white rounded-xl p-1.5 shadow-md flex items-center justify-center">
                            <img src={momoLogo} alt="MoMo Logo" className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">Cổng thanh toán MoMo</h1>
                            <p className="text-xs text-pink-100 uppercase tracking-widest font-medium">Đối tác thanh toán chính thức</p>
                        </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/30">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        Môi trường Thử nghiệm (Sandbox)
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    {/* Left: Thông tin đơn hàng */}
                    <div className="space-y-6">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-[#A50064] dark:text-pink-400">Thông tin thanh toán</span>
                            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-textPrimary mt-1">Velaro Men's Accessories</h2>
                        </div>

                        <div className="bg-gray-50 dark:bg-tertiary p-5 rounded-xl border border-gray-200 dark:border-borderColor space-y-3 text-sm">
                            <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-borderColor">
                                <span className="text-gray-500 dark:text-textSecondary">Mã đơn hàng:</span>
                                <span className="font-bold text-gray-900 dark:text-textPrimary font-mono">{orderCode}</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-borderColor">
                                <span className="text-gray-500 dark:text-textSecondary">Phương thức:</span>
                                <span className="font-semibold text-gray-800 dark:text-textPrimary flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-[#D82D8B]"></span>
                                    Ví điện tử MoMo
                                </span>
                            </div>
                            <div className="flex justify-between items-center pt-1">
                                <span className="text-gray-600 dark:text-textSecondary font-semibold">Số tiền cần trả:</span>
                                <span className="text-2xl font-black text-[#A50064] dark:text-pink-400">{formattedAmount}</span>
                            </div>
                        </div>

                        <div className="bg-pink-50 dark:bg-pink-950/20 border border-pink-200 dark:border-pink-900/40 rounded-xl p-4 text-xs text-pink-900 dark:text-pink-200 leading-relaxed">
                            <p className="font-semibold flex items-center gap-1 mb-1">
                                <svg className="w-4 h-4 text-[#D82D8B]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                Hướng dẫn Sandbox
                            </p>
                            Bạn đang thực hiện thanh toán trên môi trường Sandbox. Bạn có thể quét mã QR bằng App MoMo hoặc nhấn nút <strong>"Xác nhận thanh toán"</strong> bên dưới để hoàn tất giao dịch mô phỏng tức thì.
                        </div>
                    </div>

                    {/* Right: Mã QR & Thao tác */}
                    <div className="flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-tertiary rounded-2xl border border-gray-200 dark:border-borderColor text-center">
                        <div className="relative p-3 bg-white rounded-xl shadow-md border-2 border-[#D82D8B]/30 mb-4">
                            <img
                                src={qrUrl}
                                alt="Mã QR MoMo Sandbox"
                                className="w-52 h-52 object-contain"
                            />
                            {/* Logo MoMo mini giữa QR */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-10 h-10 bg-white rounded-lg p-1 shadow-md border border-pink-100 flex items-center justify-center">
                                    <img src={momoLogo} alt="MoMo Icon" className="w-full h-full object-contain" />
                                </div>
                            </div>
                        </div>

                        <p className="text-xs text-gray-500 dark:text-textSecondary mb-5">
                            Quét mã QR bằng ứng dụng MoMo để thanh toán
                        </p>

                        <div className="w-full space-y-2.5">
                            <button
                                onClick={handleSuccess}
                                disabled={processing}
                                className="w-full py-3 px-4 bg-gradient-to-r from-[#A50064] to-[#D82D8B] hover:from-[#8e0056] hover:to-[#be257a] text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-pink-500/25 transition-all transform active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                                {processing ? 'Đang xử lý...' : 'Xác nhận thanh toán MoMo'}
                            </button>

                            <button
                                onClick={handleCancel}
                                disabled={processing}
                                className="w-full py-2.5 px-4 bg-transparent hover:bg-gray-200/50 dark:hover:bg-primary text-gray-600 dark:text-textSecondary hover:text-gray-900 dark:hover:text-textPrimary font-semibold text-xs uppercase tracking-wider rounded-xl border border-gray-300 dark:border-borderColor transition-all disabled:opacity-50"
                            >
                                Hủy giao dịch
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MomoCheckoutPage;

