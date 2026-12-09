import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import contactImg from '../../assets/images/contact_img.webp';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useAuth } from '../../context/AuthContext';

export default function ContactSection() {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user) return;
        setFormData((prev) => ({
            ...prev,
            name: prev.name || user.fullName || '',
            email: prev.email || user.email || '',
        }));
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            toast.warning('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setLoading(true);
        try {
            const { data } = await api.post(API_ENDPOINTS.PUBLIC_CONTACT, formData);
            toast.success(data?.message || 'Gửi liên hệ thành công. Yêu cầu hỗ trợ đã được tạo!');
            setFormData({
                name: user?.fullName || '',
                email: user?.email || '',
                subject: '',
                message: ''
            });
        } catch (error) {
            const msg = error?.response?.data?.message || error?.response?.data?.error;
            toast.error(msg || 'Lỗi khi gửi liên hệ, vui lòng thử lại sau.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="bg-secondary text-textPrimary py-8 md:py-14 px-4 sm:px-6 md:px-12 rounded-2xl border border-borderColor/60 transition-colors duration-300">
            <div className="max-w-[1140px] mx-auto">
                {/* Tiêu đề mục liên hệ tinh gọn */}
                <div className="mb-8 md:mb-10">
                    <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#a77d45] dark:text-[#cca43b]">
                        Dịch Vụ Khách Hàng Cao Cấp
                    </span>
                    <h2 className="text-3xl md:text-4xl font-luxury font-bold text-textPrimary mt-1 mb-2 leading-tight">
                        Liên hệ
                    </h2>
                    <p className="text-xs sm:text-sm text-textSecondary max-w-lg font-light leading-relaxed">
                        Trải nghiệm sự tinh xảo trong dịch vụ chăm sóc khách hàng.
                        Đội ngũ chuyên gia của chúng tôi luôn sẵn sàng hỗ trợ quý khách.
                    </p>
                </div>

                {/* Nội dung chính chia 2 cột cân đối */}
                <div className="grid md:grid-cols-12 gap-8 lg:gap-10 items-start">

                    {/* Cột trái: Thông tin liên hệ & Showroom (5/12 cột) */}
                    <div className="md:col-span-5 space-y-6">
                        <div>
                            <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#a77d45] dark:text-[#cca43b] mb-3">
                                Hệ thống cửa hàng
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4 text-xs">
                                <div className="p-3 rounded-xl bg-primary/40 border border-borderColor/50">
                                    <h3 className="font-semibold text-textPrimary mb-1">FPTU SHOWROOM</h3>
                                    <p className="text-textSecondary leading-relaxed text-[11px]">7 Đ. D1, Tăng Nhơn Phú, Thủ Đức, TP. Hồ Chí Minh</p>
                                </div>
                                <div className="p-3 rounded-xl bg-primary/40 border border-borderColor/50">
                                    <h3 className="font-semibold text-textPrimary mb-1">VELARO BOUTIQUE</h3>
                                    <p className="text-textSecondary leading-relaxed text-[11px]">191 Lê Văn Việt, Hiệp Phú, Thủ Đức, TP. Hồ Chí Minh</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#a77d45] dark:text-[#cca43b] mb-2.5">
                                Kết nối trực tuyến
                            </h4>
                            <div className="space-y-1.5 text-xs text-textSecondary">
                                <p className="flex items-center gap-2">
                                    <span className="text-accentGold">✉</span> 
                                    <a href="mailto:velaro.fpt@gmail.com" className="hover:text-accentGold transition-colors">
                                        velaro.fpt@gmail.com
                                    </a>
                                </p>
                                <p className="flex items-center gap-2">
                                    <span className="text-accentGold">✆</span> 
                                    <a href="tel:0967567061" className="font-semibold text-textPrimary hover:text-accentGold transition-colors">
                                        0967567061
                                    </a>
                                    <span className="text-[11px] text-textMuted">(8:00 - 21:00)</span>
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl overflow-hidden h-40 sm:h-44 bg-tertiary border border-borderColor/60 shadow-xs">
                            <img
                                src={contactImg}
                                alt="Velaro Showroom"
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover opacity-85 hover:scale-102 transition-transform duration-500"
                            />
                        </div>
                    </div>

                    {/* Cột phải: Form Gửi liên hệ (7/12 cột) */}
                    <div className="md:col-span-7 bg-tertiary/70 border border-borderColor/70 p-4 sm:p-6 md:p-8 rounded-2xl shadow-sm backdrop-blur-xs">
                        <h3 className="text-xl sm:text-2xl font-luxury font-semibold mb-5 text-textPrimary">
                            Gửi liên hệ
                        </h3>
                        <form className="space-y-4" onSubmit={handleSubmit}>
                            <div>
                                <label className="block text-[11px] uppercase font-semibold tracking-wider text-textSecondary mb-1.5">
                                    Họ và tên <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="text" 
                                    className="w-full bg-primary/60 border border-borderColor rounded-xl px-3.5 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted/60 focus:border-accentGold outline-none transition-colors" 
                                    placeholder="Nhập họ và tên của quý khách" 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] uppercase font-semibold tracking-wider text-textSecondary mb-1.5">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input 
                                        type="email" 
                                        className="w-full bg-primary/60 border border-borderColor rounded-xl px-3.5 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted/60 focus:border-accentGold outline-none transition-colors" 
                                        placeholder="example@domain.com" 
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] uppercase font-semibold tracking-wider text-textSecondary mb-1.5">
                                        Chủ đề <span className="text-red-500">*</span>
                                    </label>
                                    <input 
                                        type="text" 
                                        className="w-full bg-primary/60 border border-borderColor rounded-xl px-3.5 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted/60 focus:border-accentGold outline-none transition-colors" 
                                        placeholder="Dịch vụ khách hàng" 
                                        value={formData.subject}
                                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[11px] uppercase font-semibold tracking-wider text-textSecondary mb-1.5">
                                    Tin nhắn <span className="text-red-500">*</span>
                                </label>
                                <textarea 
                                    className="w-full bg-primary/60 border border-borderColor rounded-xl px-3.5 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted/60 h-24 focus:border-accentGold outline-none resize-none transition-colors" 
                                    placeholder="Quý khách cần hỗ trợ điều gì?"
                                    value={formData.message}
                                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                                ></textarea>
                            </div>
                            <button 
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 rounded-xl bg-accentGold hover:bg-accentHover text-black text-xs font-bold uppercase tracking-[0.16em] shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? "ĐANG GỬI..." : "GỬI TIN NHẮN"}
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </section>
    );
}
