import { useState } from 'react';
import { toast } from 'react-toastify';
import contactImg from '../../assets/images/contact_img.png';

export default function ContactSection() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            toast.warning('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/public/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                toast.success(data.message || 'Gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất có thể.');
                setFormData({ name: '', email: '', subject: '', message: '' });
            } else {
                toast.error(data.message || 'Lỗi khi gửi liên hệ, vui lòng thử lại sau.');
            }
        } catch (error) {
            toast.error('Lỗi kết nối máy chủ');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="bg-secondary text-textPrimary py-20 px-6 md:px-20">
            <div className="max-w-[1200px] mx-auto">
                {/* Tiêu đề */}
                <div className="mb-16">
                    <h2 className="text-5xl font-serif mb-4">Liên hệ</h2>
                    <p className="text-textSecondary max-w-lg">
                        Trải nghiệm sự tinh xảo trong dịch vụ chăm sóc khách hàng.
                        Đội ngũ chuyên gia của chúng tôi luôn sẵn sàng hỗ trợ quý khách trên toàn cầu.
                    </p>
                </div>

                {/* Nội dung chính chia 2 cột */}
                <div className="grid md:grid-cols-2 gap-16">

                    {/* Cột trái: Thông tin */}
                    <div className="space-y-12">
                        <div>
                            <h4 className="text-[11px] uppercase tracking-[0.3em] text-textMuted mb-6">Hệ thống cửa hàng</h4>
                            <div className="grid grid-cols-2 gap-8">
                                <div>
                                    <h3 className="font-semibold mb-2">FPTU</h3>
                                    <p className="text-textSecondary text-sm mb-2">7 Đ. D1, Tăng Nhơn Phú, Hồ Chí Minh 700000, Việt Nam</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-2">VELARO SHOWROOM</h3>
                                    <p className="text-textSecondary text-sm mb-2">191 Lê Văn Việt, Hiệp Phú, Quận 9, Hồ Chí Minh, Vietnam</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-[11px] uppercase tracking-[0.3em] text-textMuted mb-6">Kết nối trực tuyến</h4>
                            <p className="flex items-center gap-3 mb-3"><span className="text-xl">✉</span> velaro.fpt@gmail.com</p>
                            <p className="flex items-center gap-3"><span className="text-xl">✆</span> 0393 702 857</p>
                        </div>

                        <div className="rounded-2xl overflow-hidden h-64 bg-tertiary">
                            <img
                                src={contactImg}
                                alt="Showroom"
                                className="w-full h-full object-cover opacity-80"
                            />
                        </div>
                    </div>

                    {/* Cột phải: Form */}
                    <div className="bg-tertiary p-8 md:p-12 rounded-xl">
                        <h3 className="text-3xl font-serif mb-8">Gửi liên hệ</h3>
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <div>
                                <label className="block text-xs uppercase text-textMuted mb-2">Họ và tên</label>
                                <input 
                                    type="text" 
                                    className="w-full bg-transparent border-b border-borderColor py-2 focus:border-textPrimary outline-none" 
                                    placeholder="Nhập tên của quý khách" 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs uppercase text-textMuted mb-2">Email</label>
                                    <input 
                                        type="email" 
                                        className="w-full bg-transparent border-b border-borderColor py-2 focus:border-textPrimary outline-none" 
                                        placeholder="example@domain.com" 
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase text-textMuted mb-2">Chủ đề</label>
                                    <input 
                                        type="text" 
                                        className="w-full bg-transparent border-b border-borderColor py-2 focus:border-textPrimary outline-none" 
                                        placeholder="Dịch vụ khách hàng" 
                                        value={formData.subject}
                                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-textMuted mb-2">Tin nhắn</label>
                                <textarea 
                                    className="w-full bg-transparent border-b border-borderColor py-2 h-32 focus:border-textPrimary outline-none resize-none" 
                                    placeholder="Quý khách cần hỗ trợ điều gì?"
                                    value={formData.message}
                                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                                ></textarea>
                            </div>
                            <button 
                                type="submit"
                                disabled={loading}
                                className="w-full bg-textPrimary text-primary py-4 font-bold hover:bg-accentGold transition-colors duration-300 disabled:opacity-50"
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