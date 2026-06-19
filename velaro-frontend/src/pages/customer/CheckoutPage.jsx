import React, { useState, useEffect } from 'react';
import paymentService from '../../services/paymentService';
import cartService from '../../services/cartService';
import { useNavigate } from 'react-router-dom';

const CheckoutPage = () => {
    const [loading, setLoading] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [amount, setAmount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('momo');
    const navigate = useNavigate();

    const [shippingInfo, setShippingInfo] = useState({
        fullName: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        district: ''
    });

    useEffect(() => {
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

    const handlePayment = async () => {
        setLoading(true);

        try {
            if (paymentMethod === "momo") {
                const payment = await paymentService.createPayment({
                    amount,
                });

                if (payment?.payUrl) {
                    window.location.href = payment.payUrl;
                } else {
                    alert("Không lấy được URL thanh toán từ MoMo.");
                }
            } else {
                alert(
                    "Phương thức thanh toán này hiện chưa được hỗ trợ. Vui lòng chọn MoMo."
                );
            }
        } catch (error) {
            console.error("Lỗi khi tạo thanh toán MoMo:", error);
            alert("Có lỗi xảy ra khi gọi API thanh toán.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-transparent border-0 border-b-2 border-yellow-600/50 focus:ring-0 focus:border-yellow-400 px-0 py-3 text-lg text-white font-semibold placeholder-gray-600 transition-colors";
    const labelClass = "block text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1";

    return (
        <div className="max-w-6xl mx-auto p-6 mt-8 mb-20">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* CỘT TRÁI: THÔNG TIN GIAO HÀNG & THANH TOÁN */}
                <div className="lg:col-span-2 space-y-10">

                    {/* THÔNG TIN GIAO HÀNG */}
                    <section>
                        <h2 className="text-lg font-bold text-white uppercase tracking-widest mb-8 flex items-center gap-4">
                            <span className="w-8 h-[1px] bg-yellow-500"></span>
                            Thông tin giao hàng
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <div>
                                <label className={labelClass}>Họ và tên</label>
                                <input type="text" name="fullName" value={shippingInfo.fullName} onChange={handleInputChange} className={inputClass} placeholder="Nhập họ và tên" />
                            </div>
                            <div>
                                <label className={labelClass}>Số điện thoại</label>
                                <input type="text" name="phone" value={shippingInfo.phone} onChange={handleInputChange} className={inputClass} placeholder="Nhập số điện thoại" />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Email nhận thông báo</label>
                                <input type="email" name="email" value={shippingInfo.email} onChange={handleInputChange} className={inputClass} placeholder="Nhập email" />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Địa chỉ giao hàng</label>
                                <input type="text" name="address" value={shippingInfo.address} onChange={handleInputChange} className={inputClass} placeholder="Số nhà, tên đường, phường/xã..." />
                            </div>
                            <div>
                                <label className={labelClass}>Thành phố / Tỉnh</label>
                                <input type="text" name="city" value={shippingInfo.city} onChange={handleInputChange} className={inputClass} placeholder="Nhập thành phố / tỉnh" />
                            </div>
                            <div>
                                <label className={labelClass}>Quận / Huyện</label>
                                <input type="text" name="district" value={shippingInfo.district} onChange={handleInputChange} className={inputClass} placeholder="Nhập quận / huyện" />
                            </div>
                        </div>
                    </section>

                    {/* PHƯƠNG THỨC THANH TOÁN */}
                    <section>
                        <h2 className="text-lg font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-4">
                            <span className="w-8 h-[1px] bg-yellow-500"></span>
                            Phương thức thanh toán
                        </h2>

                        <div className="space-y-4">
                            {/* VNPay */}
                            <label className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'vnpay' ? 'border-yellow-500 bg-yellow-50/10' : 'border-gray-600 hover:border-gray-400 bg-black/20'}`}>
                                <div className="flex items-center gap-4">
                                    <input type="radio" name="payment" value="vnpay" checked={paymentMethod === 'vnpay'} onChange={() => setPaymentMethod('vnpay')} className="w-5 h-5 text-yellow-500 focus:ring-yellow-500 border-gray-500" />
                                    <div>
                                        <p className="font-semibold text-white">VNPay</p>
                                        <p className="text-sm text-gray-400">Thanh toán qua mã QR hoặc thẻ ATM nội địa</p>
                                    </div>
                                </div>
                                <div className="text-blue-500 font-bold text-xl tracking-widest">VNPAY</div>
                            </label>

                            {/* MoMo */}
                            <label className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'momo' ? 'border-yellow-500 bg-yellow-50/10' : 'border-gray-600 hover:border-gray-400 bg-black/20'}`}>
                                <div className="flex items-center gap-4">
                                    <input type="radio" name="payment" value="momo" checked={paymentMethod === 'momo'} onChange={() => setPaymentMethod('momo')} className="w-5 h-5 text-yellow-500 focus:ring-yellow-500 border-gray-500" />
                                    <div>
                                        <p className="font-semibold text-white">Ví MoMo</p>
                                        <p className="text-sm text-gray-400">Thanh toán nhanh qua ứng dụng MoMo</p>
                                    </div>
                                </div>
                                <img src="https://pub-7003f991c9ee426fa678b8266bdcd9a6.r2.dev/Screenshot%202026-06-17%20164959.png" alt="MoMo" className="h-8 w-8 object-cover rounded-md" />
                            </label>

                            {/* COD */}
                            <label className={`flex items-center justify-between p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-yellow-500 bg-yellow-50/10' : 'border-gray-600 hover:border-gray-400 bg-black/20'}`}>
                                <div className="flex items-center gap-4">
                                    <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-5 h-5 text-yellow-500 focus:ring-yellow-500 border-gray-500" />
                                    <div>
                                        <p className="font-semibold text-white">Thanh toán khi nhận hàng (COD)</p>
                                        <p className="text-sm text-gray-400">Kiểm tra hàng trước khi thanh toán</p>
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

                        <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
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
                            className={`w-full py-4 rounded-lg font-bold text-white tracking-widest uppercase transition-all duration-300 shadow-md ${(loading || amount <= 0) ? 'bg-gray-400 cursor-not-allowed' : 'bg-gray-900 hover:bg-black hover:shadow-xl'}`}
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
    );
};

export default CheckoutPage;