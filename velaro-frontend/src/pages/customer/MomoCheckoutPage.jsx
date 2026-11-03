import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import momoLogo from '../../assets/images/momo_logo.svg';

const MomoCheckoutPage = () => {
    const { orderCode } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const amount = searchParams.get('amount') || 0;
    const formattedAmount = Number(amount).toLocaleString('vi-VN') + '₫';

    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [otpCountdown, setOtpCountdown] = useState(60);
    const [otpLoading, setOtpLoading] = useState(false);
    const [otpError, setOtpError] = useState('');
    const [processing, setProcessing] = useState(false);

    // Countdown cho OTP
    useEffect(() => {
        let timer;
        if (showOtpModal && otpCountdown > 0) {
            timer = setInterval(() => setOtpCountdown(prev => prev - 1), 1000);
        }
        return () => clearInterval(timer);
    }, [showOtpModal, otpCountdown]);

    // Mở modal xác thực OTP khi bấm "Xác nhận thanh toán MoMo"
    const handleOpenOtp = () => {
        setOtpCode('');
        setOtpError('');
        setOtpCountdown(60);
        setShowOtpModal(true);
    };

    // Xác nhận mã OTP để hoàn tất thanh toán
    const handleConfirmSuccess = () => {
        if (showOtpModal && otpCode && otpCode !== '123456' && otpCode !== '000000') {
            setOtpError("Mã OTP không đúng! (Sandbox test: nhập 123456 hoặc bấm 'Xác nhận ngay')");
            return;
        }

        setOtpLoading(true);
        setTimeout(() => {
            setOtpLoading(false);
            setShowOtpModal(false);
            const transId = 'MOMO_SB_' + Date.now();
            const successUrl = `${ROUTES.PAYMENT_RETURN}?orderId=${encodeURIComponent(orderCode)}&amount=${amount}&resultCode=0&transId=${transId}&message=${encodeURIComponent('Thanh toán qua ví MoMo thành công')}`;
            navigate(successUrl);
        }, 800);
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
                {/* Header MoMo chuẩn nguyên bản */}
                <div className="bg-gradient-to-r from-[#A50064] to-[#D82D8B] p-6 text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white rounded-xl p-1.5 shadow-md flex items-center justify-center">
                            <img src={momoLogo} alt="MoMo Logo" className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">Cổng thanh toán MoMo</h1>
                            <p className="text-xs text-pink-100 uppercase tracking-widest font-medium">ĐỐI TÁC THANH TOÁN CHÍNH THỨC</p>
                        </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/30">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        Môi trường Thử nghiệm (Sandbox)
                    </div>
                </div>

                {/* Content: Layout 2 cột chuẩn gốc như ảnh 2 */}
                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    {/* Left: Thông tin đơn hàng */}
                    <div className="space-y-6">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-[#A50064] dark:text-pink-400">THÔNG TIN THANH TOÁN</span>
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
                            Bạn đang thực hiện thanh toán trên môi trường Sandbox. Bạn có thể quét mã QR bằng App MoMo hoặc nhấn nút <strong>"XÁC NHẬN THANH TOÁN MOMO"</strong> bên dưới để hoàn tất giao dịch mô phỏng tức thì.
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
                                onClick={handleOpenOtp}
                                disabled={processing}
                                className="w-full py-3 px-4 bg-gradient-to-r from-[#A50064] to-[#D82D8B] hover:from-[#8e0056] hover:to-[#be257a] text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-pink-500/25 transition-all transform active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                                {processing ? 'Đang xử lý...' : 'XÁC NHẬN THANH TOÁN MOMO'}
                            </button>

                            <button
                                onClick={handleCancel}
                                disabled={processing}
                                className="w-full py-2.5 px-4 bg-transparent hover:bg-gray-200/50 dark:hover:bg-primary text-gray-600 dark:text-textSecondary hover:text-gray-900 dark:hover:text-textPrimary font-semibold text-xs uppercase tracking-wider rounded-xl border border-gray-300 dark:border-borderColor transition-all disabled:opacity-50"
                            >
                                HỦY GIAO DỊCH
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL XÁC THỰC OTP SANDBOX CHUẨN MOMO */}
            {showOtpModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-secondary rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-borderColor overflow-hidden">
                        {/* Header Modal */}
                        <div className="bg-gradient-to-r from-[#A50064] to-[#D82D8B] p-5 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 bg-white rounded-lg p-1 flex items-center justify-center">
                                    <img src={momoLogo} alt="MoMo" className="w-full h-full object-contain" />
                                </div>
                                <h4 className="font-bold text-sm uppercase tracking-wider">Xác thực OTP MoMo Sandbox</h4>
                            </div>
                            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-mono font-semibold">Sandbox</span>
                        </div>

                        {/* Body Modal */}
                        <div className="p-6 space-y-5 text-center">
                            <div className="space-y-1">
                                <p className="text-xs text-gray-500 dark:text-textSecondary uppercase font-semibold">Thanh toán đơn hàng</p>
                                <h3 className="text-lg font-serif font-bold text-gray-900 dark:text-textPrimary">VELARO MEN'S ACCESSORIES</h3>
                                <p className="text-2xl font-black text-[#A50064] dark:text-pink-400 pt-1">{formattedAmount}</p>
                            </div>

                            <div className="bg-gray-50 dark:bg-tertiary p-3.5 rounded-xl border border-gray-200 dark:border-borderColor text-xs text-gray-600 dark:text-textSecondary space-y-1.5 text-left">
                                <div className="flex justify-between">
                                    <span>Mã đơn hàng:</span>
                                    <span className="font-mono font-bold text-gray-900 dark:text-textPrimary">{orderCode}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Ví điện tử MoMo:</span>
                                    <span className="font-mono font-semibold text-gray-900 dark:text-textPrimary">0967 ••• 061</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Trạng thái:</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">Chờ xác thực OTP</span>
                                </div>
                            </div>

                            {/* Ô nhập OTP */}
                            <div className="space-y-2">
                                <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary uppercase tracking-wider">
                                    Nhập mã xác thực OTP (6 số)
                                </label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    placeholder="123456"
                                    value={otpCode}
                                    onChange={(e) => {
                                        setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                                        setOtpError('');
                                    }}
                                    className="w-48 mx-auto text-center font-mono text-2xl font-bold tracking-[0.4em] px-4 py-2.5 rounded-xl border-2 border-[#D82D8B] bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary focus:ring-2 focus:ring-[#D82D8B]/50 outline-none transition"
                                    autoFocus
                                />

                                {otpError && (
                                    <p className="text-xs text-red-500 font-semibold">{otpError}</p>
                                )}

                                <div className="pt-1">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setOtpCode('123456');
                                            setOtpError('');
                                        }}
                                        className="text-xs text-[#A50064] dark:text-pink-400 hover:underline font-semibold"
                                    >
                                        ✨ Nhấn để điền mã OTP Sandbox mẫu: <span className="font-mono font-bold">123456</span>
                                    </button>
                                </div>
                            </div>

                            <p className="text-xs text-gray-400">
                                Mã có hiệu lực trong: <span className="font-bold text-gray-700 dark:text-textPrimary">{otpCountdown}s</span>
                            </p>

                            {/* Action Buttons */}
                            <div className="pt-2 flex flex-col gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleConfirmSuccess}
                                    disabled={otpLoading}
                                    className="w-full py-3 bg-gradient-to-r from-[#A50064] to-[#D82D8B] text-white font-bold uppercase tracking-wider text-xs rounded-xl shadow-lg shadow-pink-500/25 transition hover:brightness-105 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {otpLoading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            <span>Đang xác thực giao dịch...</span>
                                        </>
                                    ) : (
                                        <span>Xác thực & Hoàn tất thanh toán</span>
                                    )}
                                </button>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowOtpModal(false)}
                                        disabled={otpLoading}
                                        className="flex-1 py-2.5 bg-gray-100 dark:bg-tertiary text-gray-700 dark:text-textSecondary hover:bg-gray-200 font-bold uppercase tracking-wider text-xs rounded-xl transition"
                                    >
                                        Quay lại
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleConfirmSuccess}
                                        disabled={otpLoading}
                                        className="flex-1 py-2.5 bg-pink-50 dark:bg-pink-950/40 text-[#A50064] dark:text-pink-300 border border-pink-200 dark:border-pink-800 hover:bg-pink-100 font-bold uppercase tracking-wider text-xs rounded-xl transition"
                                    >
                                        Xác nhận ngay (Bỏ qua OTP)
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MomoCheckoutPage;
