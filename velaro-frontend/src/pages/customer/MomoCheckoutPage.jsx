import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { toast } from 'react-toastify';
import momoLogo from '../../assets/images/momo_logo.svg';

const MomoCheckoutPage = () => {
    const { orderCode } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const amount = searchParams.get('amount') || 0;
    const formattedAmount = Number(amount).toLocaleString('vi-VN') + '₫';

    // Tabs: 'qr' | 'visa' | 'atm'
    const [activeTab, setActiveTab] = useState('visa');
    const [processing, setProcessing] = useState(false);

    // Form Visa / Mastercard
    const [cardData, setCardData] = useState({
        cardNumber: '',
        cardHolder: '',
        expiry: '',
        cvv: ''
    });

    // Form ATM Nội địa
    const [atmData, setAtmData] = useState({
        bank: 'mbbank',
        cardNumber: '',
        cardHolder: '',
        issueDate: ''
    });

    // Modal OTP
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [otpCountdown, setOtpCountdown] = useState(60);
    const [otpLoading, setOtpLoading] = useState(false);
    const [otpError, setOtpError] = useState('');
    const [paymentSource, setPaymentSource] = useState('VISA');

    // Countdown cho OTP
    useEffect(() => {
        let timer;
        if (showOtpModal && otpCountdown > 0) {
            timer = setInterval(() => setOtpCountdown(prev => prev - 1), 1000);
        }
        return () => clearInterval(timer);
    }, [showOtpModal, otpCountdown]);

    // Format số thẻ cách 4 chữ số
    const formatCardNumber = (val) => {
        const clean = val.replace(/\D/g, '').slice(0, 16);
        return clean.replace(/(\d{4})/g, '$1 ').trim();
    };

    // Format ngày hết hạn MM/YY
    const formatExpiry = (val) => {
        const clean = val.replace(/\D/g, '').slice(0, 4);
        if (clean.length >= 3) {
            return `${clean.slice(0, 2)}/${clean.slice(2, 4)}`;
        }
        return clean;
    };

    // Điền nhanh thông tin thẻ test Sandbox
    const fillSandboxVisa = () => {
        setCardData({
            cardNumber: '4111 2222 3333 4444',
            cardHolder: 'NGUYEN DUC THANG',
            expiry: '12/28',
            cvv: '888'
        });
        toast.info("Đã điền thông tin Thẻ Visa Sandbox mẫu!");
    };

    const fillSandboxAtm = () => {
        setAtmData({
            bank: 'mbbank',
            cardNumber: '9704 2292 8888 9999',
            cardHolder: 'NGUYEN DUC THANG',
            issueDate: '06/23'
        });
        toast.info("Đã điền thông tin Thẻ ATM MBBank Sandbox mẫu!");
    };

    // Bắt đầu quy trình OTP
    const handleStartOtp = (source) => {
        if (source === 'VISA') {
            if (!cardData.cardNumber || cardData.cardNumber.replace(/\s/g, '').length < 16) {
                toast.error("Vui lòng nhập đủ 16 số thẻ tín dụng / ghi nợ!");
                return;
            }
            if (!cardData.cardHolder.trim()) {
                toast.error("Vui lòng nhập tên in trên thẻ!");
                return;
            }
            if (!cardData.expiry || cardData.expiry.length < 5) {
                toast.error("Vui lòng nhập ngày hết hạn (MM/YY)!");
                return;
            }
            if (!cardData.cvv || cardData.cvv.length < 3) {
                toast.error("Vui lòng nhập mã bảo mật CVV (3 số)!");
                return;
            }
        } else if (source === 'ATM') {
            if (!atmData.cardNumber || atmData.cardNumber.replace(/\s/g, '').length < 16) {
                toast.error("Vui lòng nhập đủ 16 số thẻ ATM nội địa!");
                return;
            }
            if (!atmData.cardHolder.trim()) {
                toast.error("Vui lòng nhập tên chủ thẻ ATM!");
                return;
            }
        }

        setPaymentSource(source);
        setOtpCode('');
        setOtpError('');
        setOtpCountdown(60);
        setShowOtpModal(true);
    };

    // Xác nhận mã OTP
    const handleVerifyOtp = () => {
        if (!otpCode || otpCode.trim().length !== 6) {
            setOtpError("Vui lòng nhập đủ 6 chữ số mã OTP!");
            return;
        }

        // Trong môi trường Sandbox, chấp nhận OTP mẫu 123456 hoặc bất kỳ OTP hợp lệ nào
        if (otpCode !== '123456' && otpCode !== '000000') {
            setOtpError("Mã OTP không chính xác! (Gợi ý Sandbox: nhập 123456)");
            return;
        }

        setOtpLoading(true);
        setTimeout(() => {
            setOtpLoading(false);
            setShowOtpModal(false);
            const transId = `MOMO_${paymentSource}_${Date.now()}`;
            const message = encodeURIComponent(`Thanh toán ${paymentSource} qua cổng MoMo thành công`);
            navigate(`${ROUTES.PAYMENT_RETURN}?orderId=${encodeURIComponent(orderCode)}&amount=${amount}&resultCode=0&transId=${transId}&message=${message}`);
        }, 1200);
    };

    // Hủy giao dịch
    const handleCancel = () => {
        setProcessing(true);
        const cancelUrl = `${ROUTES.PAYMENT_RETURN}?orderId=${encodeURIComponent(orderCode)}&amount=${amount}&resultCode=1006&message=${encodeURIComponent('Giao dịch MoMo bị hủy bởi người dùng')}`;
        navigate(cancelUrl);
    };

    const qrData = `2|99|0967567061|VELARO MENS ACCESSORIES|contact@velaro.vn|0|0|${amount}|${orderCode}|transfer_p2p`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(qrData)}`;

    return (
        <div className="min-h-screen bg-[#FBF9F5] dark:bg-primary py-10 px-4 transition-colors duration-300 flex items-center justify-center">
            <div className="max-w-4xl w-full bg-white dark:bg-secondary rounded-2xl shadow-2xl border border-gray-200 dark:border-borderColor overflow-hidden transition-colors duration-300">
                {/* Header MoMo chuẩn thương hiệu */}
                <div className="bg-gradient-to-r from-[#A50064] via-[#D82D8B] to-[#C1177A] p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 bg-white rounded-xl p-1.5 shadow-md flex items-center justify-center">
                            <img src={momoLogo} alt="MoMo Logo" className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">Cổng thanh toán MoMo</h1>
                            <p className="text-xs text-pink-100 uppercase tracking-widest font-medium">Hệ thống chấp nhận thẻ & ví trực tuyến</p>
                        </div>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/30">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        Môi trường Thử nghiệm (Sandbox Mode)
                    </div>
                </div>

                {/* Thanh thông tin đơn hàng tóm tắt */}
                <div className="bg-gray-50 dark:bg-tertiary px-6 py-4 border-b border-gray-200 dark:border-borderColor flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <span className="text-xs text-gray-500 dark:text-textSecondary uppercase tracking-wider font-semibold">Đơn vị nhận thanh toán:</span>
                        <p className="font-bold text-gray-900 dark:text-textPrimary">VELARO MEN'S ACCESSORIES</p>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 dark:text-textSecondary uppercase tracking-wider font-semibold">Mã đơn hàng:</span>
                        <p className="font-mono font-bold text-gray-800 dark:text-textPrimary">{orderCode}</p>
                    </div>
                    <div className="text-right">
                        <span className="text-xs text-gray-500 dark:text-textSecondary uppercase tracking-wider font-semibold">Số tiền thanh toán:</span>
                        <p className="text-2xl font-black text-[#A50064] dark:text-pink-400">{formattedAmount}</p>
                    </div>
                </div>

                {/* Tabs chọn phương thức */}
                <div className="flex border-b border-gray-200 dark:border-borderColor bg-gray-50/50 dark:bg-primary/50 text-sm font-semibold">
                    <button
                        onClick={() => setActiveTab('visa')}
                        className={`flex-1 py-4 px-4 text-center border-b-2 transition-all flex items-center justify-center gap-2 ${
                            activeTab === 'visa'
                                ? 'border-[#D82D8B] text-[#D82D8B] bg-white dark:bg-secondary'
                                : 'border-transparent text-gray-600 dark:text-textSecondary hover:text-gray-900'
                        }`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                        Thẻ Quốc tế (Visa / Master)
                    </button>
                    <button
                        onClick={() => setActiveTab('atm')}
                        className={`flex-1 py-4 px-4 text-center border-b-2 transition-all flex items-center justify-center gap-2 ${
                            activeTab === 'atm'
                                ? 'border-[#D82D8B] text-[#D82D8B] bg-white dark:bg-secondary'
                                : 'border-transparent text-gray-600 dark:text-textSecondary hover:text-gray-900'
                        }`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                        Thẻ ATM Nội địa (Napas)
                    </button>
                    <button
                        onClick={() => setActiveTab('qr')}
                        className={`flex-1 py-4 px-4 text-center border-b-2 transition-all flex items-center justify-center gap-2 ${
                            activeTab === 'qr'
                                ? 'border-[#D82D8B] text-[#D82D8B] bg-white dark:bg-secondary'
                                : 'border-transparent text-gray-600 dark:text-textSecondary hover:text-gray-900'
                        }`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                        Ví MoMo / Quét mã QR
                    </button>
                </div>

                {/* Nội dung theo Tab */}
                <div className="p-6 md:p-8">
                    {/* TAB 1: THẺ QUỐC TẾ (VISA / MASTERCARD) */}
                    {activeTab === 'visa' && (
                        <div className="max-w-xl mx-auto space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-textPrimary">Thông tin thẻ thanh toán quốc tế</h3>
                                    <p className="text-xs text-gray-500 dark:text-textSecondary">Hỗ trợ thẻ tín dụng & ghi nợ Visa, Mastercard, JCB</p>
                                </div>
                                <button
                                    onClick={fillSandboxVisa}
                                    type="button"
                                    className="px-3 py-1.5 text-xs font-bold text-[#A50064] dark:text-pink-400 bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-800 rounded-lg hover:bg-pink-100 transition flex items-center gap-1.5"
                                >
                                    ✨ Điền nhanh thẻ Visa Test
                                </button>
                            </div>

                            {/* Mô phỏng thẻ Card UI */}
                            <div className="bg-gradient-to-tr from-gray-900 via-gray-800 to-[#A50064] p-5 rounded-2xl text-white shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-xs uppercase tracking-widest text-pink-300 font-bold">VELARO LUXURY MEMBER</span>
                                    <span className="font-extrabold italic tracking-wider text-lg">VISA</span>
                                </div>
                                <p className="font-mono text-xl tracking-widest mb-6">
                                    {cardData.cardNumber || '•••• •••• •••• ••••'}
                                </p>
                                <div className="flex justify-between text-xs">
                                    <div>
                                        <p className="text-gray-400 uppercase text-[10px]">Chủ thẻ</p>
                                        <p className="font-semibold tracking-wider">{cardData.cardHolder || 'HO VA TEN'}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-400 uppercase text-[10px]">Hết hạn</p>
                                        <p className="font-semibold tracking-wider">{cardData.expiry || 'MM/YY'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Form Input */}
                            <div className="space-y-4 text-sm">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary mb-1 uppercase tracking-wider">Số thẻ Visa / Mastercard *</label>
                                    <input
                                        type="text"
                                        placeholder="4111 2222 3333 4444"
                                        value={cardData.cardNumber}
                                        onChange={(e) => setCardData({ ...cardData, cardNumber: formatCardNumber(e.target.value) })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-borderColor bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary font-mono focus:border-[#D82D8B] focus:ring-1 focus:ring-[#D82D8B] outline-none transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary mb-1 uppercase tracking-wider">Tên in trên thẻ (không dấu) *</label>
                                    <input
                                        type="text"
                                        placeholder="NGUYEN VAN A"
                                        value={cardData.cardHolder}
                                        onChange={(e) => setCardData({ ...cardData, cardHolder: e.target.value.toUpperCase() })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-borderColor bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary uppercase focus:border-[#D82D8B] focus:ring-1 focus:ring-[#D82D8B] outline-none transition"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary mb-1 uppercase tracking-wider">Hạn dùng (MM/YY) *</label>
                                        <input
                                            type="text"
                                            placeholder="12/28"
                                            value={cardData.expiry}
                                            onChange={(e) => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-borderColor bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary font-mono focus:border-[#D82D8B] focus:ring-1 focus:ring-[#D82D8B] outline-none transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary mb-1 uppercase tracking-wider">Mã bảo mật CVV *</label>
                                        <input
                                            type="password"
                                            maxLength={3}
                                            placeholder="888"
                                            value={cardData.cvv}
                                            onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.slice(0, 3) })}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-borderColor bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary font-mono focus:border-[#D82D8B] focus:ring-1 focus:ring-[#D82D8B] outline-none transition"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Nút hành động */}
                            <div className="pt-2 space-y-3">
                                <button
                                    onClick={() => handleStartOtp('VISA')}
                                    className="w-full py-3.5 bg-gradient-to-r from-[#A50064] to-[#D82D8B] hover:from-[#8e0056] hover:to-[#be257a] text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-pink-500/25 transition-all transform active:scale-[0.99] flex items-center justify-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    Tiến hành xác thực OTP & Thanh toán
                                </button>
                                <button
                                    onClick={handleCancel}
                                    className="w-full py-2.5 text-xs text-gray-500 dark:text-textSecondary hover:text-gray-900 dark:hover:text-textPrimary uppercase tracking-wider font-semibold transition"
                                >
                                    Hủy giao dịch
                                </button>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: THẺ ATM NỘI ĐỊA (NAPAS) */}
                    {activeTab === 'atm' && (
                        <div className="max-w-xl mx-auto space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-textPrimary">Thẻ ATM / Tài khoản ngân hàng nội địa</h3>
                                    <p className="text-xs text-gray-500 dark:text-textSecondary">Xác thực qua cổng Napas & OTP Ngân hàng</p>
                                </div>
                                <button
                                    onClick={fillSandboxAtm}
                                    type="button"
                                    className="px-3 py-1.5 text-xs font-bold text-[#A50064] dark:text-pink-400 bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-800 rounded-lg hover:bg-pink-100 transition flex items-center gap-1.5"
                                >
                                    ✨ Điền nhanh thẻ ATM Test
                                </button>
                            </div>

                            {/* Danh sách ngân hàng */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary mb-2 uppercase tracking-wider">Chọn ngân hàng phát hành *</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { id: 'mbbank', name: 'MBBank' },
                                        { id: 'vcb', name: 'Vietcombank' },
                                        { id: 'tcb', name: 'Techcombank' },
                                        { id: 'bidv', name: 'BIDV' },
                                        { id: 'acb', name: 'ACB' },
                                        { id: 'vpbank', name: 'VPBank' }
                                    ].map(b => (
                                        <button
                                            key={b.id}
                                            type="button"
                                            onClick={() => setAtmData({ ...atmData, bank: b.id })}
                                            className={`p-3 rounded-xl border text-center font-bold text-xs transition ${
                                                atmData.bank === b.id
                                                    ? 'border-[#D82D8B] bg-pink-50 dark:bg-pink-950/30 text-[#A50064] dark:text-pink-300'
                                                    : 'border-gray-200 dark:border-borderColor text-gray-700 dark:text-textPrimary hover:border-gray-400'
                                            }`}
                                        >
                                            {b.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4 text-sm">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary mb-1 uppercase tracking-wider">Số thẻ ATM *</label>
                                    <input
                                        type="text"
                                        placeholder="9704 2292 8888 9999"
                                        value={atmData.cardNumber}
                                        onChange={(e) => setAtmData({ ...atmData, cardNumber: formatCardNumber(e.target.value) })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-borderColor bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary font-mono focus:border-[#D82D8B] outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary mb-1 uppercase tracking-wider">Tên chủ thẻ (không dấu) *</label>
                                    <input
                                        type="text"
                                        placeholder="NGUYEN VAN A"
                                        value={atmData.cardHolder}
                                        onChange={(e) => setAtmData({ ...atmData, cardHolder: e.target.value.toUpperCase() })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-borderColor bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary uppercase focus:border-[#D82D8B] outline-none"
                                    />
                                </div>
                            </div>

                            <div className="pt-2 space-y-3">
                                <button
                                    onClick={() => handleStartOtp('ATM')}
                                    className="w-full py-3.5 bg-gradient-to-r from-[#A50064] to-[#D82D8B] hover:from-[#8e0056] hover:to-[#be257a] text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-lg transition-all"
                                >
                                    Tiếp tục xác thực OTP Ngân hàng
                                </button>
                                <button
                                    onClick={handleCancel}
                                    className="w-full py-2.5 text-xs text-gray-500 dark:text-textSecondary hover:text-gray-900 dark:hover:text-textPrimary uppercase tracking-wider font-semibold transition"
                                >
                                    Hủy giao dịch
                                </button>
                            </div>
                        </div>
                    )}

                    {/* TAB 3: VÍ MOMO / QUÉT MÃ QR */}
                    {activeTab === 'qr' && (
                        <div className="max-w-xl mx-auto flex flex-col items-center justify-center text-center space-y-4">
                            <div className="relative p-3 bg-white rounded-2xl shadow-md border-2 border-[#D82D8B]/30">
                                <img
                                    src={qrUrl}
                                    alt="Mã QR MoMo Sandbox"
                                    className="w-60 h-60 object-contain"
                                />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="w-12 h-12 bg-white rounded-xl p-1 shadow-md border border-pink-100 flex items-center justify-center">
                                        <img src={momoLogo} alt="MoMo Icon" className="w-full h-full object-contain" />
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 dark:text-textSecondary">
                                Sử dụng App MoMo để quét mã hoặc bấm nút xác nhận mô phỏng bên dưới
                            </p>

                            <div className="w-full max-w-sm space-y-2.5 pt-2">
                                <button
                                    onClick={() => handleStartOtp('MOMO_WALLET')}
                                    className="w-full py-3 px-4 bg-gradient-to-r from-[#A50064] to-[#D82D8B] text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2"
                                >
                                    Xác nhận mã OTP ví MoMo
                                </button>
                                <button
                                    onClick={handleCancel}
                                    className="w-full py-2.5 text-xs text-gray-500 dark:text-textSecondary hover:text-gray-900 dark:hover:text-textPrimary font-semibold transition"
                                >
                                    Hủy giao dịch
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL 3D-SECURE / OTP XÁC THỰC BẢO MẬT */}
            {showOtpModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-secondary rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-borderColor overflow-hidden">
                        {/* Header Modal */}
                        <div className="bg-gradient-to-r from-[#A50064] to-[#D82D8B] p-5 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 bg-white rounded-lg p-1 flex items-center justify-center">
                                    <img src={momoLogo} alt="MoMo" className="w-full h-full object-contain" />
                                </div>
                                <h4 className="font-bold text-sm uppercase tracking-wider">Xác thực 3D Secure OTP</h4>
                            </div>
                            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-mono font-semibold">Sandbox</span>
                        </div>

                        {/* Body Modal */}
                        <div className="p-6 space-y-5 text-center">
                            <div className="space-y-1">
                                <p className="text-xs text-gray-500 dark:text-textSecondary uppercase font-semibold">Giao dịch thanh toán tại</p>
                                <h3 className="text-lg font-serif font-bold text-gray-900 dark:text-textPrimary">VELARO MEN'S ACCESSORIES</h3>
                                <p className="text-2xl font-black text-[#A50064] dark:text-pink-400 pt-1">{formattedAmount}</p>
                            </div>

                            <div className="bg-gray-50 dark:bg-tertiary p-3 rounded-xl border border-gray-200 dark:border-borderColor text-xs text-gray-600 dark:text-textSecondary space-y-1 text-left">
                                <div className="flex justify-between">
                                    <span>Mã đơn:</span>
                                    <span className="font-mono font-bold text-gray-900 dark:text-textPrimary">{orderCode}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Phương thức:</span>
                                    <span className="font-semibold text-gray-900 dark:text-textPrimary">{paymentSource}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Số điện thoại nhận OTP:</span>
                                    <span className="font-mono font-semibold text-gray-900 dark:text-textPrimary">0967 ••• 061</span>
                                </div>
                            </div>

                            {/* Ô nhập OTP */}
                            <div className="space-y-2">
                                <label className="block text-xs font-semibold text-gray-700 dark:text-textSecondary uppercase tracking-wider">
                                    Nhập mã xác thực OTP (6 chữ số)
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
                                    className="w-48 mx-auto text-center font-mono text-2xl font-bold tracking-[0.5em] px-4 py-3 rounded-xl border-2 border-[#D82D8B] bg-white dark:bg-tertiary text-gray-900 dark:text-textPrimary focus:ring-2 focus:ring-[#D82D8B]/50 outline-none transition"
                                    autoFocus
                                />

                                {otpError && (
                                    <p className="text-xs text-red-500 font-semibold">{otpError}</p>
                                )}

                                {/* Helper Sandbox điền nhanh 123456 */}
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
                                Hiệu lực mã OTP: <span className="font-bold text-gray-700 dark:text-textPrimary">{otpCountdown}s</span>
                            </p>

                            {/* Buttons */}
                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowOtpModal(false)}
                                    disabled={otpLoading}
                                    className="flex-1 py-3 bg-gray-100 dark:bg-tertiary text-gray-700 dark:text-textSecondary hover:bg-gray-200 font-bold uppercase tracking-wider text-xs rounded-xl transition"
                                >
                                    Đóng
                                </button>
                                <button
                                    type="button"
                                    onClick={handleVerifyOtp}
                                    disabled={otpLoading}
                                    className="flex-1 py-3 bg-gradient-to-r from-[#A50064] to-[#D82D8B] text-white font-bold uppercase tracking-wider text-xs rounded-xl shadow-lg shadow-pink-500/25 transition hover:brightness-105 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {otpLoading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            <span>Đang xác thực...</span>
                                        </>
                                    ) : (
                                        <span>Xác thực OTP</span>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MomoCheckoutPage;
