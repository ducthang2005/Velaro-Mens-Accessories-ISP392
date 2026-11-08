import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import paymentService from '../../services/paymentService';
import cartService from '../../services/cartService';
import { shipmentService } from '../../services/shipmentService';
import profileService from '../../services/profileService';
import voucherService from '../../services/voucherService';
import { useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";
import codLogo from '../../assets/images/cod_logo.png';
import vietqrLogo from '../../assets/images/VietQR_Logo.png';
import vnpayLogo from '../../assets/images/vnpay_logo.svg';

const CheckoutPage = () => {
    const [loading, setLoading] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [amount, setAmount] = useState(0);
    const [shippingFee, setShippingFee] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('vnpay');
    const navigate = useNavigate();
    const [errors, setErrors] = useState({});

    // Voucher states
    const [voucherCode, setVoucherCode] = useState('');
    const [voucherDiscount, setVoucherDiscount] = useState(0);
    const [voucherInfo, setVoucherInfo] = useState(null);
    const [voucherLoading, setVoucherLoading] = useState(false);
    const [voucherError, setVoucherError] = useState('');
    const [availableVouchers, setAvailableVouchers] = useState([]);
    const [showVouchers, setShowVouchers] = useState(false);

    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);

    const [shippingInfo, setShippingInfo] = useState({
        fullName: '',
        phone: '',
        email: '',
        address: '',
        province: null,
        district: null,
        ward: null
    });

    useEffect(() => {
        const fetchProvinces = async () => {
            try {
                const data = await shipmentService.getProvinces();
                setProvinces(data);
            } catch (error) {
                console.error("Lỗi lấy danh sách tỉnh thành:", error);
            }
        };
        fetchProvinces();

        const fetchVouchers = async () => {
            try {
                const data = await voucherService.getAvailableVouchers();
                setAvailableVouchers(data);
            } catch (err) {
                console.error("Lỗi tải voucher:", err);
            }
        };
        fetchVouchers();

        const fetchData = async () => {
            try {
                const user = await profileService.getProfile();
                if (user) {
                    setShippingInfo((prev) => ({
                        ...prev,
                        fullName: user.fullName || "",
                        phone: user.phone || "",
                        email: user.email || "",
                        address: user.address || "",
                    }));
                }
            } catch (error) { }

            try {
                const cart = await cartService.getCart();
                if (cart) {
                    setAmount(cart.totalAmount || 0);
                    setCartItems(cart.items || []);
                }
            } catch (error) { }
        };

        fetchData();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setShippingInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleProvinceChange = async (selectedOption) => {
        setShippingInfo(prev => ({
            ...prev,
            province: selectedOption ? selectedOption.original : null,
            district: null,
            ward: null
        }));
        setDistricts([]);
        setWards([]);
        setShippingFee(0);

        if (selectedOption) {
            try {
                const data = await shipmentService.getDistricts(selectedOption.value);
                setDistricts(data);
            } catch (error) {
                console.error("Lỗi lấy quận huyện:", error);
            }
        }
    };

    const handleDistrictChange = async (selectedOption) => {
        setShippingInfo(prev => ({
            ...prev,
            district: selectedOption ? selectedOption.original : null,
            ward: null
        }));
        setWards([]);
        setShippingFee(0);

        if (selectedOption) {
            try {
                const data = await shipmentService.getWards(selectedOption.value);
                setWards(data);
            } catch (error) {
                console.error("Lỗi lấy phường xã:", error);
            }
        }
    };

    const handleWardChange = async (selectedOption) => {
        const selectedWard = selectedOption ? selectedOption.original : null;
        setShippingInfo(prev => ({ ...prev, ward: selectedWard }));

        if (selectedWard && shippingInfo.district) {
            try {
                const feeData = await shipmentService.calculateFee({
                    toDistrictId: shippingInfo.district.DistrictID,
                    toWardCode: selectedWard.WardCode,
                    weight: 500,
                    insuranceValue: amount
                });

                if (feeData && feeData.data && feeData.data.total) {
                    setShippingFee(feeData.data.total);
                } else if (feeData && feeData.data && feeData.data.MONEY_TOTAL) {
                    setShippingFee(feeData.data.MONEY_TOTAL);
                } else {
                    setShippingFee(35000);
                }
            } catch (error) {
                console.error("Lỗi tính phí ship:", error);
                setShippingFee(35000);
            }
        } else {
            setShippingFee(0);
        }
    };

    // ── Voucher handlers ──────────────────────────────────────────────────────

    const handleApplyVoucher = async () => {
        const code = voucherCode.trim().toUpperCase();
        if (!code) {
            setVoucherError('Vui lòng nhập mã voucher.');
            return;
        }
        setVoucherLoading(true);
        setVoucherError('');
        try {
            const result = await voucherService.previewVoucher(code, amount, cartItems.length || 1);
            setVoucherDiscount(Number(result.discount));
            setVoucherInfo(result);
            toast.success(`Áp dụng voucher thành công! Giảm ${Number(result.discount).toLocaleString('vi-VN')}₫`);
        } catch (err) {
            const msg = err?.response?.data?.message || 'Mã voucher không hợp lệ hoặc đã hết hạn.';
            setVoucherError(msg);
            setVoucherDiscount(0);
            setVoucherInfo(null);
        } finally {
            setVoucherLoading(false);
        }
    };

    const handleRemoveVoucher = () => {
        setVoucherCode('');
        setVoucherDiscount(0);
        setVoucherInfo(null);
        setVoucherError('');
        toast.info("Đã gỡ voucher.");
    };

    const handleSelectSuggestedVoucher = async (code) => {
        setVoucherCode(code);
        setShowVouchers(false);
        setVoucherLoading(true);
        setVoucherError('');
        try {
            const result = await voucherService.previewVoucher(code, amount, cartItems.length || 1);
            setVoucherDiscount(Number(result.discount));
            setVoucherInfo(result);
            toast.success(`Áp dụng voucher ${code} thành công! Giảm ${Number(result.discount).toLocaleString('vi-VN')}₫`);
        } catch (err) {
            const msg = err?.response?.data?.message || 'Mã voucher không hợp lệ hoặc đã hết hạn.';
            setVoucherError(msg);
            setVoucherDiscount(0);
            setVoucherInfo(null);
        } finally {
            setVoucherLoading(false);
        }
    };

    // ── Custom React-Select styles (Thanh lịch & Kích thước vừa vặn) ──────────
    const customStyles = {
        control: (provided, state) => ({
            ...provided,
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: state.isFocused ? '1.5px solid var(--text-primary)' : '1px solid var(--border-color)',
            borderRadius: 0,
            boxShadow: 'none',
            padding: 0,
            minHeight: '40px',
            '&:hover': { borderBottom: '1.5px solid var(--text-primary)' }
        }),
        valueContainer: (provided) => ({ ...provided, padding: '0' }),
        input: (provided) => ({ ...provided, margin: '0', padding: '0', fontSize: '0.875rem', color: 'var(--text-primary)' }),
        singleValue: (provided) => ({ ...provided, fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: '500' }),
        placeholder: (provided) => ({ ...provided, fontSize: '0.875rem', color: 'var(--text-muted)' }),
        indicatorSeparator: () => ({ display: 'none' }),
        dropdownIndicator: (provided) => ({ ...provided, color: 'var(--text-muted)', padding: '4px' }),
        menu: (provided) => ({
            ...provided,
            zIndex: 50,
            backgroundColor: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            overflow: 'hidden',
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
        }),
        option: (provided, state) => ({
            ...provided,
            fontSize: '0.875rem',
            color: 'var(--text-primary)',
            backgroundColor: state.isSelected ? 'var(--bg-secondary)' : state.isFocused ? 'var(--bg-tertiary)' : 'transparent',
            cursor: 'pointer'
        })
    };

    const validateForm = () => {
        const newErrors = {};
        if (!shippingInfo.fullName.trim()) newErrors.fullName = 'Vui lòng nhập họ và tên';
        if (!shippingInfo.phone.trim()) newErrors.phone = 'Vui lòng nhập số điện thoại';
        if (!shippingInfo.email.trim()) newErrors.email = 'Vui lòng nhập email';
        if (!shippingInfo.address.trim()) newErrors.address = 'Vui lòng nhập địa chỉ';
        if (!shippingInfo.province) newErrors.province = 'Vui lòng chọn tỉnh/thành phố';
        if (!shippingInfo.district) newErrors.district = 'Vui lòng chọn quận/huyện';
        if (!shippingInfo.ward) newErrors.ward = 'Vui lòng chọn phường/xã';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePayment = async () => {
        if (!validateForm()) return;
        setLoading(true);

        try {
            const totalPayment = Math.max(0, amount - voucherDiscount + shippingFee);

            const addressString = `${shippingInfo.address}, ${shippingInfo.ward ? shippingInfo.ward.WardName : ''}, ${shippingInfo.district ? shippingInfo.district.DistrictName : ''}, ${shippingInfo.province ? shippingInfo.province.ProvinceName : ''}`;

            const payload = {
                amount: totalPayment,
                shippingFee: shippingFee,
                voucherCode: voucherInfo ? voucherCode.trim().toUpperCase() : null,
                shippingName: shippingInfo.fullName,
                shippingPhone: shippingInfo.phone,
                shippingAddress: addressString,
                shippingWardCode: shippingInfo.ward ? shippingInfo.ward.WardCode : null,
                shippingDistrictId: shippingInfo.district ? shippingInfo.district.DistrictID : null,
                redirectUrl: window.location.origin + '/customer/payments/return',
                origin: window.location.origin
            };

            if (paymentMethod === "vnpay") {
                const payment = await paymentService.createVnPayPayment(payload);
                if (payment?.payUrl) {
                    window.location.href = payment.payUrl;
                } else {
                    toast.error("Không lấy được URL thanh toán từ VNPAY.");
                }
            } else if (paymentMethod === "cod") {
                const response = await paymentService.createCodPayment(payload);
                if (response?.orderCode) {
                    toast.success("Đặt hàng thành công!");
                    navigate('/customer/orders');
                } else {
                    toast.error("Lỗi khi tạo đơn hàng COD.");
                }
            } else if (paymentMethod === "sepay") {
                const response = await paymentService.createSepayPayment(payload);
                if (response?.orderCode) {
                    navigate(`/customer/checkout/bank-transfer/${response.orderCode}`, { state: { amount: totalPayment } });
                } else {
                    toast.error("Lỗi khi tạo đơn hàng chuyển khoản.");
                }
            } else {
                toast.error("Phương thức thanh toán này hiện chưa được hỗ trợ.");
            }
        } catch (error) {
            console.error("Lỗi khi tạo thanh toán:", error);
            const errMsg = error.response?.data?.error || error.response?.data?.message || "Có lỗi xảy ra khi gọi API thanh toán.";
            toast.error(errMsg);
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-transparent border-0 border-b border-borderColor focus:ring-0 focus:border-textPrimary px-0 py-2 sm:py-2.5 text-sm text-textPrimary font-medium placeholder-textMuted/60 transition-colors";
    const labelClass = "block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1";

    const totalPayment = Math.max(0, amount - voucherDiscount + shippingFee);

    return (
        <div className="min-h-screen bg-primary pt-6 sm:pt-8 pb-16 transition-colors duration-300">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                    
                    {/* ── CỘT TRÁI: FORM GIAO HÀNG & PHƯƠNG THỨC THANH TOÁN (7/12 cột) ── */}
                    <div className="lg:col-span-7 space-y-8">
                        
                        {/* Section 1: Thông tin giao hàng */}
                        <section className="bg-secondary/30 p-5 sm:p-6 rounded-2xl border border-borderColor/60 space-y-6">
                            <div className="flex items-center gap-3 pb-3 border-b border-borderColor">
                                <span className="w-1.5 h-4 bg-accentGold rounded-full"></span>
                                <h2 className="text-sm sm:text-base font-bold text-textPrimary uppercase tracking-[0.16em]">
                                    Thông tin giao hàng
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                                <div>
                                    <label className={labelClass}>Họ và tên <span className="text-red-500">*</span></label>
                                    <input type="text" name="fullName" value={shippingInfo.fullName} onChange={handleInputChange} className={inputClass} placeholder="Nguyễn Văn A" />
                                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Số điện thoại <span className="text-red-500">*</span></label>
                                    <input type="text" name="phone" value={shippingInfo.phone} onChange={handleInputChange} className={inputClass} placeholder="09xxxxxxxx" />
                                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Email <span className="text-red-500">*</span></label>
                                    <input type="email" name="email" value={shippingInfo.email} onChange={handleInputChange} className={inputClass} placeholder="email@example.com" />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>

                                <div className="md:col-span-2">
                                    <label className={labelClass}>Thành phố / Tỉnh <span className="text-red-500">*</span></label>
                                    <Select
                                        value={shippingInfo.province ? { value: shippingInfo.province.ProvinceID, label: shippingInfo.province.ProvinceName } : null}
                                        onChange={handleProvinceChange}
                                        options={provinces.map(p => ({ value: p.ProvinceID, label: p.ProvinceName, original: p }))}
                                        placeholder="Chọn thành phố / tỉnh"
                                        styles={customStyles}
                                        isSearchable
                                    />
                                    {errors.province && <p className="text-red-500 text-xs mt-1">{errors.province}</p>}
                                </div>

                                <div>
                                    <label className={labelClass}>Quận / Huyện <span className="text-red-500">*</span></label>
                                    <Select
                                        value={shippingInfo.district ? { value: shippingInfo.district.DistrictID, label: shippingInfo.district.DistrictName } : null}
                                        onChange={handleDistrictChange}
                                        options={districts.map(d => ({ value: d.DistrictID, label: d.DistrictName, original: d }))}
                                        placeholder="Chọn quận / huyện"
                                        styles={customStyles}
                                        isDisabled={!shippingInfo.province}
                                        isSearchable
                                    />
                                    {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
                                </div>

                                <div>
                                    <label className={labelClass}>Phường / Xã <span className="text-red-500">*</span></label>
                                    <Select
                                        value={shippingInfo.ward ? { value: shippingInfo.ward.WardCode, label: shippingInfo.ward.WardName } : null}
                                        onChange={handleWardChange}
                                        options={wards.map(w => ({ value: w.WardCode, label: w.WardName, original: w }))}
                                        placeholder="Chọn phường / xã"
                                        styles={customStyles}
                                        isDisabled={!shippingInfo.district}
                                        isSearchable
                                    />
                                    {errors.ward && <p className="text-red-500 text-xs mt-1">{errors.ward}</p>}
                                </div>

                                <div className="md:col-span-2">
                                    <label className={labelClass}>Địa chỉ chi tiết <span className="text-red-500">*</span></label>
                                    <input type="text" name="address" value={shippingInfo.address} onChange={handleInputChange} className={inputClass} placeholder="Số nhà, tên đường, khu dân cư..." />
                                    {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Section 2: Phương thức thanh toán */}
                        <section className="bg-secondary/30 p-5 sm:p-6 rounded-2xl border border-borderColor/60 space-y-4">
                            <div className="flex items-center gap-3 pb-3 border-b border-borderColor">
                                <span className="w-1.5 h-4 bg-accentGold rounded-full"></span>
                                <h2 className="text-sm sm:text-base font-bold text-textPrimary uppercase tracking-[0.16em]">
                                    Phương thức thanh toán
                                </h2>
                            </div>

                            <div className="space-y-3">
                                {/* COD */}
                                <label
                                    onClick={() => setPaymentMethod('cod')}
                                    className={`flex items-center justify-between p-3.5 sm:p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                                        paymentMethod === 'cod'
                                            ? 'border-accentGold bg-accentGold/10 shadow-xs'
                                            : 'border-borderColor hover:border-borderColor/80 bg-primary/40'
                                    }`}
                                >
                                    <div className="flex items-center gap-3.5">
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="cod"
                                            checked={paymentMethod === 'cod'}
                                            onChange={() => setPaymentMethod('cod')}
                                            className="w-4 h-4 text-accentGold focus:ring-accentGold accent-accentGold cursor-pointer"
                                        />
                                        <div>
                                            <p className="text-xs sm:text-sm font-semibold text-textPrimary">Thanh toán khi nhận hàng (COD)</p>
                                            <p className="text-[11px] sm:text-xs text-textSecondary mt-0.5">Thanh toán bằng tiền mặt khi giao hàng</p>
                                        </div>
                                    </div>
                                    <img src={codLogo} alt="COD" className="w-12 h-7 object-contain" />
                                </label>

                                {/* VNPAY */}
                                <label
                                    onClick={() => setPaymentMethod('vnpay')}
                                    className={`flex items-center justify-between p-3.5 sm:p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                                        paymentMethod === 'vnpay'
                                            ? 'border-accentGold bg-accentGold/10 shadow-xs'
                                            : 'border-borderColor hover:border-borderColor/80 bg-primary/40'
                                    }`}
                                >
                                    <div className="flex items-center gap-3.5">
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="vnpay"
                                            checked={paymentMethod === 'vnpay'}
                                            onChange={() => setPaymentMethod('vnpay')}
                                            className="w-4 h-4 text-accentGold focus:ring-accentGold accent-accentGold cursor-pointer"
                                        />
                                        <div>
                                            <p className="text-xs sm:text-sm font-semibold text-textPrimary">Cổng thanh toán VNPAY</p>
                                            <p className="text-[11px] sm:text-xs text-textSecondary mt-0.5">Thẻ ATM / VNPAY-QR / Thẻ Visa, Master</p>
                                        </div>
                                    </div>
                                    <img src={vnpayLogo} alt="VNPAY" className="h-7 w-20 object-contain rounded-md" />
                                </label>

                                {/* VietQR */}
                                <label
                                    onClick={() => setPaymentMethod('sepay')}
                                    className={`flex items-center justify-between p-3.5 sm:p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                                        paymentMethod === 'sepay'
                                            ? 'border-accentGold bg-accentGold/10 shadow-xs'
                                            : 'border-borderColor hover:border-borderColor/80 bg-primary/40'
                                    }`}
                                >
                                    <div className="flex items-center gap-3.5">
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="sepay"
                                            checked={paymentMethod === 'sepay'}
                                            onChange={() => setPaymentMethod('sepay')}
                                            className="w-4 h-4 text-accentGold focus:ring-accentGold accent-accentGold cursor-pointer"
                                        />
                                        <div>
                                            <p className="text-xs sm:text-sm font-semibold text-textPrimary">Chuyển khoản VietQR</p>
                                            <p className="text-[11px] sm:text-xs text-textSecondary mt-0.5">Quét mã QR để thanh toán tự động</p>
                                        </div>
                                    </div>
                                    <img src={vietqrLogo} alt="VietQR" className="w-16 h-7 object-contain" />
                                </label>
                            </div>
                        </section>
                    </div>

                    {/* ── CỘT PHẢI: TÓM TẮT ĐƠN HÀNG STICKY (5/12 cột) ── */}
                    <div className="lg:col-span-5">
                        <div className="bg-secondary/60 p-5 sm:p-6 rounded-2xl border border-borderColor shadow-lg backdrop-blur-md sticky top-24 space-y-5">
                            <h2 className="text-xs sm:text-sm font-bold text-textPrimary uppercase tracking-[0.16em] pb-3 border-b border-borderColor">
                                Đơn hàng của bạn ({cartItems.length})
                            </h2>

                            {/* Danh sách mặt hàng */}
                            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1.5 custom-scrollbar">
                                {cartItems.map((item, index) => (
                                    <div key={index} className="flex gap-3 items-center bg-primary/60 p-2.5 rounded-xl border border-borderColor/60 shadow-2xs">
                                        <div className="relative shrink-0">
                                            <img src={item.imageUrl} alt={item.productName} className="w-13 h-13 object-cover rounded-lg bg-tertiary border border-borderColor/50" />
                                            <span className="absolute -top-1.5 -right-1.5 bg-accentGold text-black font-bold text-[10px] w-4.5 h-4.5 flex items-center justify-center rounded-full shadow-xs">
                                                {item.quantity}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xs font-semibold text-textPrimary truncate">{item.productName}</h3>
                                            {item.comboId ? (
                                                item.comboSelections && (
                                                    <div className="text-[11px] text-textSecondary mt-0.5 space-y-0.5">
                                                        {item.comboSelections.split(' | ').map((sel, idx) => (
                                                            <p key={idx} className="truncate">• {sel}</p>
                                                        ))}
                                                    </div>
                                                )
                                            ) : (
                                                <p className="text-[11px] text-textSecondary mt-0.5 truncate">
                                                    {[item.color, item.size].filter(Boolean).join(' / ')}
                                                </p>
                                            )}
                                            <p className="text-xs font-bold text-accentGold mt-1">
                                                {((item.price || item.unitPrice || 0) * item.quantity).toLocaleString('vi-VN')}₫
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* ── Mã giảm giá / Voucher ── */}
                            <div className="pt-2 border-t border-borderColor/60">
                                {voucherInfo ? (
                                    <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-base leading-none">🎟️</span>
                                            <div>
                                                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{voucherCode.toUpperCase()}</p>
                                                <p className="text-[11px] text-emerald-600/90 dark:text-emerald-400/90">Giảm {voucherDiscount.toLocaleString('vi-VN')}₫</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleRemoveVoucher}
                                            className="text-textMuted hover:text-red-500 transition-colors text-base leading-none px-1.5 cursor-pointer"
                                            title="Gỡ voucher"
                                        >
                                            &times;
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <label className="block text-[11px] font-semibold text-textSecondary uppercase tracking-wider">Mã giảm giá</label>
                                            <button
                                                type="button"
                                                onClick={() => setShowVouchers(!showVouchers)}
                                                className="text-[11px] font-semibold text-accentGold hover:underline cursor-pointer"
                                            >
                                                {showVouchers ? 'Ẩn danh sách' : 'Xem Voucher khả dụng'}
                                            </button>
                                        </div>

                                        {showVouchers && (() => {
                                            const itemCount = cartItems.length || 1;
                                            const eligibleVouchers = availableVouchers.filter(v =>
                                                amount >= (v.minOrderValue || 0) &&
                                                itemCount >= (v.minItemQuantity || 1)
                                            );
                                            if (eligibleVouchers.length === 0) {
                                                return <p className="text-xs text-textSecondary italic">Không có voucher nào phù hợp với đơn hàng hiện tại.</p>;
                                            }
                                            return (
                                                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                                    {eligibleVouchers.map(v => {
                                                        const discountText = v.discountType === 'percentage'
                                                            ? `Giảm ${v.discountValue}%${v.maxDiscount ? ` (tối đa ${Number(v.maxDiscount).toLocaleString('vi-VN')}₫)` : ''}`
                                                            : `Giảm ${Number(v.discountValue).toLocaleString('vi-VN')}₫`;
                                                        return (
                                                            <div
                                                                key={v.voucherCode}
                                                                onClick={() => handleSelectSuggestedVoucher(v.voucherCode)}
                                                                className="p-2.5 border border-accentGold/30 bg-accentGold/5 rounded-xl flex justify-between items-center cursor-pointer hover:bg-accentGold/10 transition-all"
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-sm">🎟️</span>
                                                                    <div>
                                                                        <p className="text-xs font-bold text-accentGold">{v.voucherCode}</p>
                                                                        <p className="text-[10px] text-textSecondary">{discountText}</p>
                                                                    </div>
                                                                </div>
                                                                <span className="text-[10px] bg-accentGold text-black px-2 py-0.5 rounded-full font-bold uppercase whitespace-nowrap">Áp dụng</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        })()}

                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={voucherCode}
                                                onChange={e => { setVoucherCode(e.target.value.toUpperCase()); setVoucherError(''); }}
                                                onKeyDown={e => e.key === 'Enter' && handleApplyVoucher()}
                                                placeholder="Nhập mã voucher"
                                                className="flex-1 bg-primary/80 border border-borderColor rounded-xl px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted/60 focus:outline-none focus:border-accentGold transition-colors"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleApplyVoucher}
                                                disabled={voucherLoading}
                                                className="px-3.5 py-2 bg-textPrimary text-primary hover:bg-accentGold hover:text-black text-xs font-bold rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap uppercase tracking-wider cursor-pointer"
                                            >
                                                {voucherLoading ? '...' : 'Áp dụng'}
                                            </button>
                                        </div>
                                        {voucherError && <p className="text-red-500 text-xs">{voucherError}</p>}
                                    </div>
                                )}
                            </div>

                            {/* Chi tiết thanh toán */}
                            <div className="border-t border-borderColor/70 pt-3.5 space-y-2 text-xs">
                                <div className="flex justify-between text-textSecondary">
                                    <span>Tạm tính</span>
                                    <span className="font-semibold text-textPrimary">{amount.toLocaleString('vi-VN')}₫</span>
                                </div>
                                {voucherDiscount > 0 && (
                                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                                        <span>Giảm giá</span>
                                        <span>- {voucherDiscount.toLocaleString('vi-VN')}₫</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-textSecondary">
                                    <span>Phí vận chuyển</span>
                                    <span className="text-textPrimary font-semibold">
                                        {shippingFee > 0 ? `${shippingFee.toLocaleString('vi-VN')}₫` : (shippingInfo.ward ? 'Đang tính...' : 'Vui lòng chọn địa chỉ')}
                                    </span>
                                </div>
                            </div>

                            {/* Tổng cộng */}
                            <div className="border-t border-borderColor/70 pt-3 flex justify-between items-baseline">
                                <div>
                                    <span className="text-xs uppercase tracking-wider font-bold text-textPrimary">Tổng cộng</span>
                                    <p className="text-[10px] text-textSecondary font-light">Đã bao gồm thuế GTGT</p>
                                </div>
                                <span className="text-xl sm:text-2xl font-luxury font-bold text-accentGold">
                                    {totalPayment.toLocaleString('vi-VN')}₫
                                </span>
                            </div>

                            {/* Nút Hoàn tất đặt hàng */}
                            <button
                                type="button"
                                onClick={handlePayment}
                                disabled={loading || amount <= 0 || (shippingInfo.ward && shippingFee === 0)}
                                className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-[0.16em] transition-all duration-300 shadow-md ${
                                    (loading || amount <= 0)
                                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                        : 'bg-accentGold hover:bg-accentHover text-black hover:shadow-xl cursor-pointer'
                                }`}
                            >
                                {loading ? 'Đang xử lý...' : 'Hoàn tất đặt hàng'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
