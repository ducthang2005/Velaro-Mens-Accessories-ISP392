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

    // ─────────────────────────────────────────────────────────────────────────

    const customStyles = {
        control: (provided, state) => ({
            ...provided,
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: state.isFocused ? '2px solid var(--text-primary)' : '2px solid var(--border-color)',
            borderRadius: 0,
            boxShadow: 'none',
            padding: 0,
            minHeight: '48px',
            '&:hover': { borderBottom: '2px solid var(--text-primary)' }
        }),
        valueContainer: (provided) => ({ ...provided, padding: '0' }),
        input: (provided) => ({ ...provided, margin: '0', padding: '0', fontSize: '1rem', color: 'var(--text-primary)' }),
        singleValue: (provided) => ({ ...provided, fontSize: '1rem', color: 'var(--text-primary)' }),
        placeholder: (provided) => ({ ...provided, fontSize: '1rem', color: 'var(--text-muted)' }),
        indicatorSeparator: () => ({ display: 'none' }),
        menu: (provided) => ({ ...provided, zIndex: 50, backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)' }),
        option: (provided, state) => ({
            ...provided,
            color: 'var(--text-primary)',
            backgroundColor: state.isFocused ? 'var(--bg-secondary)' : 'transparent',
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

            if (paymentMethod === "momo") {
                const payment = await paymentService.createPayment(payload);
                if (payment?.payUrl) {
                    if (payment.payUrl.includes('/customer/payments/momo-checkout/')) {
                        const relativePath = payment.payUrl.substring(payment.payUrl.indexOf('/customer/payments/momo-checkout/'));
                        navigate(relativePath);
                    } else if (payment.payUrl.startsWith('http://') || payment.payUrl.startsWith('https://')) {
                        window.location.href = payment.payUrl;
                    } else {
                        navigate(payment.payUrl);
                    }
                } else {
                    toast.error("Không lấy được URL thanh toán từ MoMo.");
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

    const inputClass = "w-full bg-transparent border-0 border-b-2 border-borderColor focus:ring-0 focus:border-textPrimary px-0 py-3 text-base text-textPrimary font-medium placeholder-gray-400 transition-colors";
    const labelClass = "block text-sm font-semibold text-textSecondary uppercase tracking-wider mb-1";

    const totalPayment = Math.max(0, amount - voucherDiscount + shippingFee);

    return (
        <div className="min-h-screen bg-primary pt-8 pb-20">
            <div className="max-w-6xl mx-auto p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-10">
                        <section>
                            <h2 className="text-lg font-bold text-textPrimary uppercase tracking-widest mb-8 flex items-center gap-4">
                                <span className="w-8 h-0.5 bg-textPrimary"></span>
                                Thông tin giao hàng
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <div>
                                    <label className={labelClass}>Họ và tên <span className="text-red-500">*</span></label>
                                    <input type="text" name="fullName" value={shippingInfo.fullName} onChange={handleInputChange} className={inputClass} placeholder="Nhập họ và tên" />
                                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Số điện thoại <span className="text-red-500">*</span></label>
                                    <input type="text" name="phone" value={shippingInfo.phone} onChange={handleInputChange} className={inputClass} placeholder="Nhập số điện thoại" />
                                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Email <span className="text-red-500">*</span></label>
                                    <input type="email" name="email" value={shippingInfo.email} onChange={handleInputChange} className={inputClass} placeholder="Nhập email" />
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
                                    <input type="text" name="address" value={shippingInfo.address} onChange={handleInputChange} className={inputClass} placeholder="Số nhà, tên đường..." />
                                    {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                                </div>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-lg font-bold text-textPrimary uppercase tracking-widest mb-6 flex items-center gap-4">
                                <span className="w-8 h-0.5 bg-textPrimary"></span>
                                Phương thức thanh toán
                            </h2>
                            <div className="space-y-4">
                                <label onClick={() => setPaymentMethod('cod')} className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-[#151b2b] bg-textPrimary/5' : 'border-borderColor hover:border-borderColor bg-primary'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-borderColor" />
                                        <div>
                                            <p className="font-semibold text-textPrimary">Thanh toán khi nhận hàng (COD)</p>
                                            <p className="text-sm text-textSecondary">Thanh toán bằng tiền mặt khi giao hàng</p>
                                        </div>
                                    </div>
                                    <img src={codLogo} alt="COD" className="w-16 h-10 object-contain" />
                                </label>

                                <label onClick={() => setPaymentMethod('momo')} className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'momo' ? 'border-[#151b2b] bg-textPrimary/5' : 'border-borderColor hover:border-borderColor bg-primary'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="momo" checked={paymentMethod === 'momo'} onChange={() => setPaymentMethod('momo')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-borderColor" />
                                        <div>
                                            <p className="font-semibold text-textPrimary">Ví MoMo</p>
                                            <p className="text-sm text-textSecondary">Thanh toán nhanh qua ứng dụng MoMo</p>
                                        </div>
                                    </div>
                                    <img src={momoLogo} alt="MoMo" className="h-8 w-8 object-cover rounded-md" />
                                </label>

                                <label onClick={() => setPaymentMethod('sepay')} className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'sepay' ? 'border-[#151b2b] bg-textPrimary/5' : 'border-borderColor hover:border-borderColor bg-primary'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="sepay" checked={paymentMethod === 'sepay'} onChange={() => setPaymentMethod('sepay')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-borderColor" />
                                        <div>
                                            <p className="font-semibold text-textPrimary">Chuyển khoản VietQR</p>
                                            <p className="text-sm text-textSecondary">Quét mã QR để thanh toán tự động</p>
                                        </div>
                                    </div>
                                    <img src={vietqrLogo} alt="VietQR" className="w-20 h-10 object-contain" />
                                </label>
                            </div>
                        </section>
                    </div>

                    {/* ── Order Summary ── */}
                    <div className="lg:col-span-1">
                        <div className="bg-tertiary p-6 rounded-xl border border-borderColor sticky top-24">
                            <h2 className="text-lg font-bold text-textPrimary uppercase tracking-widest mb-6">Đơn hàng của bạn</h2>

                            {/* Cart items */}
                            <div className="space-y-4 mb-6 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
                                {cartItems.map((item, index) => (
                                    <div key={index} className="flex gap-4 items-center bg-primary p-3 rounded-lg border border-gray-100 shadow-sm">
                                        <div className="relative">
                                            <img src={item.imageUrl} alt={item.productName} className="w-16 h-16 object-cover rounded-md" />
                                            <span className="absolute -top-2 -right-2 bg-gray-600 text-primary text-xs w-5 h-5 flex items-center justify-center rounded-full">{item.quantity}</span>
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-sm font-bold text-textPrimary line-clamp-2">{item.productName}</h3>
                                            {item.comboId ? (
                                                item.comboSelections && (
                                                    <div className="text-xs text-textSecondary mt-1 space-y-0.5">
                                                        {item.comboSelections.split(' | ').map((sel, idx) => (
                                                            <p key={idx}>• {sel}</p>
                                                        ))}
                                                    </div>
                                                )
                                            ) : (
                                                <p className="text-xs text-textSecondary mt-1">
                                                    {[item.color, item.size].filter(Boolean).join(' / ')}
                                                </p>
                                            )}
                                            <p className="text-sm font-semibold text-yellow-600 mt-1">{((item.price || item.unitPrice || 0) * item.quantity).toLocaleString('vi-VN')}₫</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* ── Voucher input ── */}
                            <div className="mb-5">
                                {voucherInfo ? (
                                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-600 text-lg">🎟️</span>
                                            <div>
                                                <p className="text-sm font-bold text-green-700">{voucherCode.toUpperCase()}</p>
                                                <p className="text-xs text-green-600">Giảm {voucherDiscount.toLocaleString('vi-VN')}₫</p>
                                            </div>
                                        </div>
                                        <button onClick={handleRemoveVoucher} className="text-textMuted hover:text-red-500 transition-colors text-lg leading-none">&times;</button>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider">Mã giảm giá</label>
                                            <button onClick={() => setShowVouchers(!showVouchers)} className="text-xs text-blue-500 hover:underline">
                                                {showVouchers ? 'Ẩn danh sách Voucher' : 'Xem Voucher khả dụng'}
                                            </button>
                                        </div>
                                        {showVouchers && (() => {
                                            const itemCount = cartItems.length || 1;
                                            const eligibleVouchers = availableVouchers.filter(v =>
                                                amount >= (v.minOrderValue || 0) &&
                                                itemCount >= (v.minItemQuantity || 1)
                                            );
                                            if (eligibleVouchers.length === 0) {
                                                return <p className="text-xs text-textSecondary mb-3 italic">Không có voucher nào phù hợp với đơn hàng hiện tại.</p>;
                                            }
                                            return (
                                                <div className="mb-3 space-y-2 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                                                    {eligibleVouchers.map(v => {
                                                        const discountText = v.discountType === 'percentage'
                                                            ? `Giảm ${v.discountValue}%${v.maxDiscount ? ` (tối đa ${Number(v.maxDiscount).toLocaleString('vi-VN')}₫)` : ''}`
                                                            : `Giảm ${Number(v.discountValue).toLocaleString('vi-VN')}₫`;
                                                        return (
                                                            <div
                                                                key={v.voucherCode}
                                                                onClick={() => handleSelectSuggestedVoucher(v.voucherCode)}
                                                                className="p-3 border border-blue-200 bg-blue-50/60 rounded-lg flex justify-between items-center cursor-pointer hover:bg-blue-100 hover:border-blue-400 transition-all"
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-base">🎟️</span>
                                                                    <div>
                                                                        <p className="text-xs font-bold text-blue-700">{v.voucherCode}</p>
                                                                        <p className="text-[10px] text-blue-600">{discountText}</p>
                                                                        {v.minOrderValue > 0 && (
                                                                            <p className="text-[10px] text-gray-400 italic">Đơn tối thiểu: {Number(v.minOrderValue).toLocaleString('vi-VN')}₫</p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-semibold whitespace-nowrap">Áp dụng</span>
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
                                                className="flex-1 bg-primary border border-borderColor rounded-lg px-3 py-2 text-sm text-textPrimary placeholder-gray-400 focus:outline-none focus:border-textPrimary transition-colors"
                                            />
                                            <button
                                                onClick={handleApplyVoucher}
                                                disabled={voucherLoading}
                                                className="px-3 py-2 bg-textPrimary text-primary text-xs font-semibold rounded-lg hover:opacity-80 transition-colors disabled:opacity-50 whitespace-nowrap uppercase tracking-wider"
                                            >
                                                {voucherLoading ? '...' : 'Áp dụng'}
                                            </button>
                                        </div>
                                        {voucherError && <p className="text-red-500 text-xs mt-1.5">{voucherError}</p>}
                                    </div>
                                )}
                            </div>

                            {/* Totals */}
                            <div className="border-t border-borderColor pt-4 space-y-3 mb-6">
                                <div className="flex justify-between text-sm text-textSecondary">
                                    <span>Tạm tính</span>
                                    <span>{amount.toLocaleString('vi-VN')}₫</span>
                                </div>
                                {voucherDiscount > 0 && (
                                    <div className="flex justify-between text-sm text-green-600">
                                        <span>Giảm giá</span>
                                        <span>- {voucherDiscount.toLocaleString('vi-VN')}₫</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm text-textSecondary">
                                    <span>Phí vận chuyển</span>
                                    <span className="text-textPrimary font-medium">
                                        {shippingFee > 0 ? `${shippingFee.toLocaleString('vi-VN')}₫` : (shippingInfo.ward ? 'Đang tính...' : 'Vui lòng chọn địa chỉ')}
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-borderColor pt-4 mb-8 flex justify-between items-center">
                                <span className="text-base font-bold text-textPrimary uppercase tracking-wider">Tổng cộng</span>
                                <span className="text-2xl font-bold text-yellow-600">{totalPayment.toLocaleString('vi-VN')}₫</span>
                            </div>

                            <button
                                onClick={handlePayment}
                                disabled={loading || amount <= 0 || (shippingInfo.ward && shippingFee === 0)}
                                className={`w-full py-4 rounded-lg font-bold text-white tracking-widest uppercase transition-all duration-300 shadow-md ${(loading || amount <= 0) ? 'bg-gray-400 cursor-not-allowed' : 'bg-accentGold hover:bg-accentHover hover:shadow-xl'}`}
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