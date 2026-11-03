import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import momoLogo from '../../assets/images/momo_logo.svg';

const MomoCheckoutPage = () => {
    const { orderCode } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const amount = searchParams.get('amount') || 0;
    const formattedAmount = Number(amount).toLocaleString('vi-VN') + 'đ';

    // Lấy tên khách hàng từ localStorage nếu có
    const userStr = localStorage.getItem("user");
    let customerName = "Khách hàng Velaro";
    try {
        if (userStr) {
            const user = JSON.parse(userStr);
            customerName = user?.fullName || user?.name || user?.email || customerName;
        }
    } catch (e) {
        // ignore
    }

    // Bộ đếm thời gian hết hạn đơn hàng: 01 giờ 45 phút 00 giây
    const [timeLeft, setTimeLeft] = useState(6300); // 1h 45m in seconds
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const hours = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
    const seconds = String(timeLeft % 60).padStart(2, '0');

    // Xác nhận mô phỏng thanh toán thành công
    const handleConfirmSuccess = () => {
        setProcessing(true);
        setTimeout(() => {
            const transId = 'MOMO_' + Date.now();
            const successUrl = `${ROUTES.PAYMENT_RETURN}?orderId=${encodeURIComponent(orderCode)}&amount=${amount}&resultCode=0&transId=${transId}&message=${encodeURIComponent('Thanh toán đơn hàng qua cổng MoMo thành công')}`;
            navigate(successUrl);
        }, 600);
    };

    // Hủy giao dịch và quay về
    const handleCancel = () => {
        const cancelUrl = `${ROUTES.PAYMENT_RETURN}?orderId=${encodeURIComponent(orderCode)}&amount=${amount}&resultCode=1006&message=${encodeURIComponent('Giao dịch MoMo đã bị hủy')}`;
        navigate(cancelUrl);
    };

    const qrData = `2|99|0967567061|VELARO STORE|contact@velaro.vn|0|0|${amount}|${orderCode}|transfer_p2p`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(qrData)}`;

    return (
        <div className="min-h-screen bg-[#F5F6F8] text-gray-800 font-sans antialiased flex flex-col justify-between">
            {/* 1. Header Cổng thanh toán MoMo chuẩn gốc */}
            <header className="bg-white border-b border-gray-200 px-6 py-3.5 shadow-xs">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-[#A50064] rounded-lg p-1.5 flex items-center justify-center shadow-xs">
                            <img src={momoLogo} alt="MoMo" className="w-full h-full object-contain brightness-0 invert" />
                        </div>
                        <span className="text-sm md:text-base font-semibold text-gray-700 tracking-tight">
                            Cổng thanh toán MoMo
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-pink-50 border border-pink-200 rounded-full text-xs font-semibold text-[#A50064]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Sandbox Gateway
                        </span>
                    </div>
                </div>
            </header>

            {/* 2. Main Content: Layout 2 cột chuẩn 100% như ảnh gốc */}
            <main className="flex-1 flex items-center justify-center p-4 md:p-8">
                <div className="max-w-4xl w-full flex flex-col md:flex-row gap-6 items-stretch justify-center">
                    {/* CỘT TRÁI: THÔNG TIN ĐƠN HÀNG */}
                    <div className="w-full md:w-80 flex flex-col justify-between space-y-4">
                        {/* Khung thông tin đơn hàng */}
                        <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 space-y-4">
                            <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                                Thông tin đơn hàng
                            </h3>

                            <div>
                                <p className="text-xs text-gray-400 font-medium mb-1">Nhà cung cấp</p>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded-full bg-pink-100 flex items-center justify-center text-[10px] font-bold text-[#A50064]">
                                        V
                                    </div>
                                    <p className="text-xs font-semibold text-gray-800">
                                        MoMo Payment / Velaro Store
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs text-gray-400 font-medium mb-1">Mã đơn hàng</p>
                                <p className="text-sm font-bold text-gray-800 font-mono tracking-tight break-all">
                                    {orderCode}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-400 font-medium mb-1">Mô tả</p>
                                <p className="text-xs text-gray-700 leading-relaxed font-medium">
                                    Khách hàng: <span className="font-semibold text-gray-900">{customerName}</span>. Nội dung: Thanh toán tại VELARO
                                </p>
                            </div>

                            <div className="pt-1">
                                <p className="text-xs text-gray-400 font-medium mb-0.5">Số tiền</p>
                                <p className="text-2xl font-bold text-gray-900 tracking-tight">
                                    {formattedAmount}
                                </p>
                            </div>
                        </div>

                        {/* Khung đếm ngược hết hạn đơn hàng */}
                        <div className="bg-[#FFF0F6] rounded-xl p-4 text-center border border-pink-100 shadow-xs">
                            <p className="text-xs font-medium text-pink-600 mb-2.5">
                                Đơn hàng sẽ hết hạn sau:
                            </p>
                            <div className="flex items-center justify-center gap-2">
                                <div>
                                    <div className="bg-white text-pink-600 rounded-md py-1 px-2.5 font-bold font-mono text-sm border border-pink-200 shadow-xs min-w-[36px]">
                                        {hours}
                                    </div>
                                    <span className="text-[10px] text-pink-400 block mt-1 font-medium">Giờ</span>
                                </div>
                                <span className="font-bold text-pink-400 -mt-3.5">:</span>
                                <div>
                                    <div className="bg-white text-pink-600 rounded-md py-1 px-2.5 font-bold font-mono text-sm border border-pink-200 shadow-xs min-w-[36px]">
                                        {minutes}
                                    </div>
                                    <span className="text-[10px] text-pink-400 block mt-1 font-medium">Phút</span>
                                </div>
                                <span className="font-bold text-pink-400 -mt-3.5">:</span>
                                <div>
                                    <div className="bg-white text-pink-600 rounded-md py-1 px-2.5 font-bold font-mono text-sm border border-pink-200 shadow-xs min-w-[36px]">
                                        {seconds}
                                    </div>
                                    <span className="text-[10px] text-pink-400 block mt-1 font-medium">Giây</span>
                                </div>
                            </div>
                        </div>

                        {/* Nút Quay về */}
                        <div className="text-center pt-1">
                            <button
                                onClick={handleCancel}
                                className="text-xs font-semibold text-[#D82D8B] hover:underline transition"
                            >
                                Quay về
                            </button>
                        </div>
                    </div>

                    {/* CỘT PHẢI: KHUNG HỒNG QUÉT MÃ QR MOMO */}
                    <div className="w-full md:w-[480px] bg-gradient-to-br from-[#D82D8B] via-[#C2185B] to-[#A50064] rounded-2xl p-6 md:p-8 shadow-xl text-center relative overflow-hidden flex flex-col items-center justify-between">
                        {/* Wavy subtle watermark pattern */}
                        <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
                        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-black/10 rounded-full blur-xl pointer-events-none"></div>

                        {/* Tiêu đề quét mã */}
                        <h2 className="text-lg md:text-xl font-bold text-white tracking-tight mb-5">
                            Quét mã QR để thanh toán
                        </h2>

                        {/* Khung viền QR trắng kèm 4 góc quét chuẩn MoMo */}
                        <div className="relative bg-white p-4 rounded-2xl shadow-xl border-4 border-white/20 mb-4 inline-block">
                            {/* 4 góc khung quét tím hồng */}
                            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#A50064] rounded-tl-sm pointer-events-none"></div>
                            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#A50064] rounded-tr-sm pointer-events-none"></div>
                            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#A50064] rounded-bl-sm pointer-events-none"></div>
                            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#A50064] rounded-br-sm pointer-events-none"></div>

                            {/* Ảnh QR */}
                            <img
                                src={qrUrl}
                                alt="Mã QR MoMo"
                                className="w-56 h-56 object-contain block"
                            />

                            {/* Logo MoMo mini giữa QR */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-10 h-10 bg-[#A50064] rounded-lg p-1.5 shadow-md border-2 border-white flex items-center justify-center">
                                    <img src={momoLogo} alt="MoMo" className="w-full h-full object-contain brightness-0 invert" />
                                </div>
                            </div>
                        </div>

                        {/* Hướng dẫn dưới QR */}
                        <div className="space-y-1.5 text-xs text-white/95 max-w-xs mx-auto mb-4">
                            <p className="flex items-center justify-center gap-1.5 leading-relaxed">
                                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                                <span>Sử dụng <strong>App MoMo</strong> hoặc ứng dụng camera hỗ trợ QR code để quét mã</span>
                            </p>
                            <p className="text-[11px] text-white/80">
                                Gặp khó khăn khi thanh toán? <span className="text-yellow-300 font-semibold underline cursor-pointer">Xem Hướng dẫn</span>
                            </p>
                        </div>

                        {/* Nút giả lập thanh toán hoàn tất cho Sandbox */}
                        <div className="w-full max-w-xs pt-1">
                            <button
                                onClick={handleConfirmSuccess}
                                disabled={processing}
                                className="w-full py-2.5 px-4 bg-white hover:bg-pink-50 text-[#A50064] font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-[#A50064] border-t-transparent rounded-full animate-spin"></div>
                                        <span>Đang xử lý kết quả...</span>
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                                        <span>Xác nhận đã quét mã MoMo</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* 3. Footer mờ */}
            <footer className="py-3 text-center text-xs text-gray-400 border-t border-gray-200 bg-white">
                © 2026 MoMo Payment Gateway. All rights reserved.
            </footer>
        </div>
    );
};

export default MomoCheckoutPage;
