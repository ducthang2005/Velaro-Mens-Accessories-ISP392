import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import paymentService from '../../services/paymentService';
import cartService from '../../services/cartService';
import { shipmentService } from '../../services/shipmentService';
import profileService from '../../services/profileService';
import { useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";

const CheckoutPage = () => {
    const [loading, setLoading] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [amount, setAmount] = useState(0);
    const [shippingFee, setShippingFee] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('momo');
    const navigate = useNavigate();
    const [errors, setErrors] = useState({});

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
            } catch (error) {}

            try {
                const cart = await cartService.getCart();
                if (cart) {
                    setAmount(cart.totalAmount || 0);
                    setCartItems(cart.items || []);
                }
            } catch (error) {}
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
            // Tính phí
            try {
                const feeData = await shipmentService.calculateFee({
                    toDistrictId: shippingInfo.district.DistrictID,
                    toWardCode: selectedWard.WardCode,
                    weight: 500, // gram mặc định
                    insuranceValue: amount
                });
                
                if (feeData && feeData.data && feeData.data.total) {
                    setShippingFee(feeData.data.total);
                } else if (feeData && feeData.data && feeData.data.MONEY_TOTAL) {
                    setShippingFee(feeData.data.MONEY_TOTAL);
                } else {
                    setShippingFee(35000); // Mặc định nếu API trả về cấu trúc khác
                }
            } catch (error) {
                console.error("Lỗi tính phí ship:", error);
                setShippingFee(35000); // Phí tạm tính nếu lỗi
            }
        } else {
            setShippingFee(0);
        }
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
            '&:hover': { borderBottom: '2px solid #151b2b' }
        }),
        valueContainer: (provided) => ({ ...provided, padding: '0' }),
        input: (provided) => ({ ...provided, margin: '0', padding: '0', fontSize: '1rem', color: 'black' }),
        singleValue: (provided) => ({ ...provided, fontSize: '1rem', color: 'black' }),
        placeholder: (provided) => ({ ...provided, fontSize: '1rem', color: '#9ca3af' }),
        indicatorSeparator: () => ({ display: 'none' }),
        menu: (provided) => ({ ...provided, zIndex: 50 }),
        option: (provided, state) => ({
            ...provided, color: 'black', backgroundColor: state.isFocused ? '#f3f4f6' : 'white', cursor: 'pointer'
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
            const totalPayment = amount + shippingFee;
            
            const addressString = `${shippingInfo.address}, ${shippingInfo.ward ? shippingInfo.ward.WardName : ''}, ${shippingInfo.district ? shippingInfo.district.DistrictName : ''}, ${shippingInfo.province ? shippingInfo.province.ProvinceName : ''}`;
            
            const payload = {
                amount: totalPayment,
                shippingFee: shippingFee,
                shippingName: shippingInfo.fullName,
                shippingPhone: shippingInfo.phone,
                shippingAddress: addressString,
                shippingWardCode: shippingInfo.ward ? shippingInfo.ward.WardCode : null,
                shippingDistrictId: shippingInfo.district ? shippingInfo.district.DistrictID : null
            };

            if (paymentMethod === "momo") {
                const payment = await paymentService.createPayment(payload);
                if (payment?.payUrl) {
                    window.location.href = payment.payUrl;
                } else {
                    toast.error("Không lấy được URL thanh toán từ MoMo.");
                }
            } else if (paymentMethod === "cod") {
                const response = await paymentService.createCodPayment(payload);
                if (response?.orderCode) {
                    toast.success("Đặt hàng thành công!");
                    navigate('/customer/orders'); // Navigate to orders page
                } else {
                    toast.error("Lỗi khi tạo đơn hàng COD.");
                }
            } else {
                toast.error("Phương thức thanh toán này hiện chưa được hỗ trợ.");
            }
        } catch (error) {
            console.error("Lỗi khi tạo thanh toán:", error);
            toast.error("Có lỗi xảy ra khi gọi API thanh toán.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-transparent border-0 border-b-2 border-[#151b2b]/30 focus:ring-0 focus:border-[#151b2b] px-0 py-3 text-base text-black font-medium placeholder-gray-400 transition-colors";
    const labelClass = "block text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1";

    return (
        <div className="min-h-screen bg-white pt-8 pb-20">
            <div className="max-w-6xl mx-auto p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-10">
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
                                    <label className={labelClass}>Email <span className="text-red-500">*</span></label>
                                    <input type="email" name="email" value={shippingInfo.email} onChange={handleInputChange} className={inputClass} placeholder="Nhập email" />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>
                                
                                {/* Tỉnh thành */}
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

                                {/* Quận huyện */}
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

                                {/* Phường xã */}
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

                        {/* PHƯƠNG THỨC THANH TOÁN */}
                        <section>
                            <h2 className="text-lg font-bold text-black uppercase tracking-widest mb-6 flex items-center gap-4">
                                <span className="w-8 h-0.5 bg-[#151b2b]"></span>
                                Phương thức thanh toán
                            </h2>
                            <div className="space-y-4">
                                <label onClick={() => setPaymentMethod('cod')} className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-[#151b2b] bg-[#151b2b]/5' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-gray-300" />
                                        <div>
                                            <p className="font-semibold text-black">Thanh toán khi nhận hàng (COD)</p>
                                            <p className="text-sm text-gray-500">Thanh toán bằng tiền mặt khi giao hàng</p>
                                        </div>
                                    </div>
                                    <div className="h-8 w-12 bg-gray-100 rounded flex items-center justify-center text-gray-500 text-xs font-bold border border-gray-200">COD</div>
                                </label>

                                <label onClick={() => setPaymentMethod('momo')} className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'momo' ? 'border-[#151b2b] bg-[#151b2b]/5' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="momo" checked={paymentMethod === 'momo'} onChange={() => setPaymentMethod('momo')} className="w-5 h-5 text-[#151b2b] focus:ring-[#151b2b] border-gray-300" />
                                        <div>
                                            <p className="font-semibold text-black">Ví MoMo</p>
                                            <p className="text-sm text-gray-500">Thanh toán nhanh qua ứng dụng MoMo</p>
                                        </div>
                                    </div>
                                    <img src="https://pub-7003f991c9ee426fa678b8266bdcd9a6.r2.dev/Screenshot%202026-06-17%20164959.png" alt="MoMo" className="h-8 w-8 object-cover rounded-md" />
                                </label>
                            </div>
                        </section>
                    </div>

                    <div className="lg:col-span-1">
                        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 sticky top-24">
                            <h2 className="text-lg font-bold text-gray-800 uppercase tracking-widest mb-6">Đơn hàng của bạn</h2>
                            <div className="space-y-4 mb-6 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
                                {cartItems.map((item, index) => (
                                    <div key={index} className="flex gap-4 items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                                        <div className="relative">
                                            <img src={item.imageUrl} alt={item.productName} className="w-16 h-16 object-cover rounded-md" />
                                            <span className="absolute -top-2 -right-2 bg-gray-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">{item.quantity}</span>
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-sm font-bold text-gray-900 line-clamp-2">{item.productName}</h3>
                                            <p className="text-xs text-gray-500 mt-1">{item.color} / {item.size}</p>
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
                                    <span className="text-gray-900 font-medium">
                                        {shippingFee > 0 ? `${shippingFee.toLocaleString('vi-VN')}₫` : (shippingInfo.ward ? 'Đang tính...' : 'Vui lòng chọn địa chỉ')}
                                    </span>
                                </div>
                            </div>
                            <div className="border-t border-gray-200 pt-4 mb-8 flex justify-between items-center">
                                <span className="text-base font-bold text-gray-900 uppercase tracking-wider">Tổng cộng</span>
                                <span className="text-2xl font-bold text-yellow-600">{(amount + shippingFee).toLocaleString('vi-VN')}₫</span>
                            </div>
                            <button
                                onClick={handlePayment}
                                disabled={loading || amount <= 0 || (shippingInfo.ward && shippingFee === 0)}
                                className={`w-full py-4 rounded-lg font-bold text-white tracking-widest uppercase transition-all duration-300 shadow-md ${(loading || amount <= 0) ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#151b2b] hover:bg-[#0f131f] hover:shadow-xl'}`}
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