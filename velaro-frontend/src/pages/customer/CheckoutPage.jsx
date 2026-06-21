import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import paymentService from '../../services/paymentService';
import cartService from '../../services/cartService';
import { useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";
import profileService from '../../services/profileService';
const CheckoutPage = () => {
    const [loading, setLoading] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [amount, setAmount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('momo');
    const navigate = useNavigate();
    const [errors, setErrors] = useState({});

    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);

    const [shippingInfo, setShippingInfo] = useState({
        fullName: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        district: ''
    });

    useEffect(() => {
        const fetchProvinces = async () => {
            try {
                const response = await fetch('https://provinces.open-api.vn/api/?depth=2');
                const data = await response.json();
                setProvinces(data);
            } catch (error) {
                console.error("Lỗi lấy danh sách tỉnh thành:", error);
            }
        };
        fetchProvinces();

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
            } catch (error) {
                console.error("Lỗi lấy thông tin user:", error);
            }

            try {
                const cart = await cartService.getCart();

                if (cart) {
                    setAmount(cart.totalAmount || 0);
                    setCartItems(cart.items || []);
                }
            } catch (error) {
                console.error("Lỗi lấy giỏ hàng:", error);
            }
        };

        fetchData();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setShippingInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleCityChange = (selectedOption) => {
        const selectedCityName = selectedOption ? selectedOption.value : '';
        setShippingInfo(prev => ({ ...prev, city: selectedCityName, district: '' }));

        if (selectedOption && selectedOption.original && selectedOption.original.districts) {
            setDistricts(selectedOption.original.districts);
        } else {
            setDistricts([]);
        }
    };

    const handleDistrictChange = (selectedOption) => {
        setShippingInfo(prev => ({ ...prev, district: selectedOption ? selectedOption.value : '' }));
    };

    const customStyles = {
        control: (provided, state) => ({
            ...provided,
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: state.isFocused ? '2px solid #151b2b' : '2px solid rgba(21, 27, 43, 0.3)',
            borderRadius: 0,
            boxShadow: 'none',
            padding: 0,
            minHeight: '48px',
            '&:hover': {
                borderBottom: '2px solid #151b2b',
            }
        }),
        valueContainer: (provided) => ({
            ...provided,
            padding: '0',
        }),
        input: (provided) => ({
            ...provided,
            margin: '0',
            padding: '0',
            fontSize: '1.125rem',
            fontWeight: 600,
            color: 'black'
        }),
        singleValue: (provided) => ({
            ...provided,
            fontSize: '1.125rem',
            fontWeight: 600,
            color: 'black'
        }),
        placeholder: (provided) => ({
            ...provided,
            fontSize: '1.125rem',
            color: '#9ca3af',
            fontWeight: 600
        }),
        indicatorSeparator: () => ({
            display: 'none',
        }),
        menu: (provided) => ({
            ...provided,
            zIndex: 50
        }),
        option: (provided, state) => ({
            ...provided,
            color: 'black',
            backgroundColor: state.isFocused ? '#f3f4f6' : 'white',
            cursor: 'pointer'
        })
    };

    const validateForm = () => {
        const newErrors = {};
        if (!shippingInfo.fullName.trim()) newErrors.fullName = 'Vui lòng nhập họ và tên';

        if (!shippingInfo.phone.trim()) {
            newErrors.phone = 'Vui lòng nhập số điện thoại';
        } else if (!/(84|0[3|5|7|8|9])+([0-9]{8})\b/.test(shippingInfo.phone)) {
            newErrors.phone = 'Số điện thoại không hợp lệ';
        }

        if (!shippingInfo.email.trim()) {
            newErrors.email = 'Vui lòng nhập email';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingInfo.email)) {
            newErrors.email = 'Email không hợp lệ';
        }

        if (!shippingInfo.address.trim()) newErrors.address = 'Vui lòng nhập địa chỉ giao hàng';
        if (!shippingInfo.city.trim()) newErrors.city = 'Vui lòng nhập thành phố / tỉnh';
        if (!shippingInfo.district.trim()) newErrors.district = 'Vui lòng nhập quận / huyện';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePayment = async () => {
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            if (paymentMethod === "momo") {
                const payment = await paymentService.createPayment({
                    amount,
                });

                if (payment?.payUrl) {
                    window.location.href = payment.payUrl;
                } else {
                    toast.error("Không lấy được URL thanh toán từ MoMo.");
                }
            } else {
                toast.error(
                    "Phương thức thanh toán này hiện chưa được hỗ trợ. Vui lòng chọn MoMo."
                );
            }
        } catch (error) {
            console.error("Lỗi khi tạo thanh toán MoMo:", error);
            toast.error("Có lỗi xảy ra khi gọi API thanh toán.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-transparent border-0 border-b-2 border-[#151b2b]/30 focus:ring-0 focus:border-[#151b2b] px-0 py-3 text-lg text-black font-semibold placeholder-gray-400 transition-colors";
    const labelClass = "block text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1";

    return (
        <div className="min-h-screen bg-white pt-8 pb-20">
            <div className="max-w-6xl mx-auto p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* CỘT TRÁI: THÔNG TIN GIAO HÀNG & THANH TOÁN */}
                    <div className="lg:col-span-2 space-y-10">

                        {/* THÔNG TIN GIAO HÀNG */}
                        <section>
                            <h2 className="text-lg font-bold text-black uppercase tracking-widest mb-8 flex items-center gap-4">
                                <span className="w-8 h-0.5 bg-[#151b2b]"></span>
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
                                    <label className={labelClass}>Email nhận thông báo <span className="text-red-500">*</span></label>
                                    <input type="email" name="email" value={shippingInfo.email} onChange={handleInputChange} className={inputClass} placeholder="Nhập email" />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Địa chỉ giao hàng <span className="text-red-500">*</span></label>
                                    <input type="text" name="address" value={shippingInfo.address} onChange={handleInputChange} className={inputClass} placeholder="Số nhà, tên đường, phường/xã..." />
                                    {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Thành phố / Tỉnh <span className="text-red-500">*</span></label>
                                    <Select
                                        name="city"
                                        value={shippingInfo.city ? { value: shippingInfo.city, label: shippingInfo.city } : null}
                                        onChange={handleCityChange}
                                        options={provinces.map(p => ({ value: p.name, label: p.name, original: p }))}
                                        placeholder="Chọn thành phố / tỉnh"
                                        styles={customStyles}
                                        isSearchable
                                        noOptionsMessage={() => "Không tìm thấy"}
                                    />
                                    {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Quận / Huyện <span className="text-red-500">*</span></label>
                                    <Select
                                        name="district"
                                        value={shippingInfo.district ? { value: shippingInfo.district, label: shippingInfo.district } : null}
                                        onChange={handleDistrictChange}
                                        options={districts.map(d => ({ value: d.name, label: d.name }))}
                                        placeholder="Chọn quận / huyện"
                                        styles={customStyles}
                                        isDisabled={!shippingInfo.city}
                                        isSearchable
                                        noOptionsMessage={() => "Không tìm thấy"}
                                    />
                                    {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
                                </div>
                            </div>
                        </section>

                        {/* PHƯƠNG THỨC THANH TOÁN */}
                        <section>
                            <h2 className="text-lg font-bold text-black uppercase tracking-widest mb-6 flex items-center gap-4">
                                <span className="w-8 h-0.5 bg-[#151b2b]"></span>
                                Phương thức thanh toán
                            </h2>

                            <div className="space-y-4">
                                {/* VNPay */}
                                <label className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'vnpay' ? 'border-[#151b2b] bg-[#151b2b]/5' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="vnpay" checked={paymentMethod === 'vnpay'} onChange={() => setPaymentMethod('vnpay')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-gray-300" />
                                        <div>
                                            <p className="font-semibold text-black">VNPay</p>
                                            <p className="text-sm text-gray-500">Thanh toán qua mã QR hoặc thẻ ATM nội địa</p>
                                        </div>
                                    </div>
                                    <img src="https://pub-7003f991c9ee426fa678b8266bdcd9a6.r2.dev/Screenshot%202026-06-20%20091611.png" alt="VNPay" className="h-8 object-contain" />
                                </label>

                                {/* MoMo */}
                                <label className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'momo' ? 'border-[#151b2b] bg-[#151b2b]/5' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="momo" checked={paymentMethod === 'momo'} onChange={() => setPaymentMethod('momo')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-gray-300" />
                                        <div>
                                            <p className="font-semibold text-black">Ví MoMo</p>
                                            <p className="text-sm text-gray-500">Thanh toán nhanh qua ứng dụng MoMo</p>
                                        </div>
                                    </div>
                                    <img src="https://pub-7003f991c9ee426fa678b8266bdcd9a6.r2.dev/Screenshot%202026-06-17%20164959.png" alt="MoMo" className="h-8 w-8 object-cover rounded-md" />
                                </label>

                                {/* COD */}
                                <label className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-[#151b2b] bg-[#151b2b]/5' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-gray-300" />
                                        <div>
                                            <p className="font-semibold text-black">Thanh toán khi nhận hàng (COD)</p>
                                            <p className="text-sm text-gray-500">Kiểm tra hàng trước khi thanh toán</p>
                                        </div>
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                                    </svg>
                                </label>
                            </div>
                        </section>
                    </div>

                    {/* CỘT PHẢI: ĐƠN HÀNG CỦA BẠN */}
                    <div className="lg:col-span-1">
                        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 sticky top-24">
                            <h2 className="text-lg font-bold text-gray-800 uppercase tracking-widest mb-6">
                                Đơn hàng của bạn
                            </h2>

                            <div className="space-y-4 mb-6 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
                                {cartItems.map((item, index) => (
                                    <div key={index} className="flex gap-4 items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                                        <div className="relative">
                                            <img src={item.imageUrl || "https://via.placeholder.com/60"} alt={item.productName} className="w-16 h-16 object-cover rounded-md" />
                                            <span className="absolute -top-2 -right-2 bg-gray-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                                                {item.quantity}
                                            </span>
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-sm font-bold text-gray-900 line-clamp-2">{item.productName}</h3>
                                            <p className="text-xs text-gray-500 mt-1">{item.color} {item.size ? `/ ${item.size}` : ''}</p>
                                            <p className="text-sm font-semibold text-yellow-600 mt-1">{((item.price || item.unitPrice || 0) * item.quantity).toLocaleString('vi-VN')}₫</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-gray-200 pt-4 space-y-3 mb-6">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Tạm tính</span>
                                    <span>{amount.toLocaleString('vi-VN')}₫</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Phí vận chuyển</span>
                                    <span className="text-green-600 font-medium">Miễn phí</span>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4 mb-8 flex justify-between items-center">
                                <span className="text-base font-bold text-gray-900 uppercase tracking-wider">Tổng cộng</span>
                                <span className="text-2xl font-bold text-yellow-600">{amount.toLocaleString('vi-VN')}₫</span>
                            </div>

                            <button
                                onClick={handlePayment}
                                disabled={loading || amount <= 0}
                                className={`w-full py-4 rounded-lg font-bold text-white tracking-widest uppercase transition-all duration-300 shadow-md ${(loading || amount <= 0) ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#151b2b] hover:bg-[#0f131f] hover:shadow-xl'}`}
                            >
                                {loading ? 'Đang xử lý...' : 'Hoàn tất đặt hàng'}
                            </button>

                            <p className="text-xs text-center text-gray-500 mt-4 leading-relaxed px-4">
                                Bằng cách nhấn đặt hàng, bạn đồng ý với <a href="#" className="underline hover:text-gray-800">Điều khoản dịch vụ</a> và <a href="#" className="underline hover:text-gray-800">Chính sách bảo mật</a> của VELARO.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;