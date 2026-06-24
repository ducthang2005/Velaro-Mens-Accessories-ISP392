import contactImg from '../../assets/images/contact_img.png';

export default function ContactSection() {
    return (
        <section className="bg-neutral-900 text-white py-20 px-6 md:px-20">
            <div className="max-w-[1200px] mx-auto">
                {/* Tiêu đề */}
                <div className="mb-16">
                    <h2 className="text-5xl font-serif mb-4">Liên hệ</h2>
                    <p className="text-neutral-400 max-w-lg">
                        Trải nghiệm sự tinh xảo trong dịch vụ chăm sóc khách hàng.
                        Đội ngũ chuyên gia của chúng tôi luôn sẵn sàng hỗ trợ quý khách trên toàn cầu.
                    </p>
                </div>

                {/* Nội dung chính chia 2 cột */}
                <div className="grid md:grid-cols-2 gap-16">

                    {/* Cột trái: Thông tin */}
                    <div className="space-y-12">
                        <div>
                            <h4 className="text-[11px] uppercase tracking-[0.3em] text-neutral-500 mb-6">Hệ thống cửa hàng</h4>
                            <div className="grid grid-cols-2 gap-8">
                                <div>
                                    <h3 className="font-semibold mb-2">FPTU</h3>
                                    <p className="text-neutral-400 text-sm mb-2">7 Đ. D1, Tăng Nhơn Phú, Hồ Chí Minh 700000, Việt Nam</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-2">VELARO SHOWROOM</h3>
                                    <p className="text-neutral-400 text-sm mb-2">191 Lê Văn Việt, Hiệp Phú, Quận 9, Hồ Chí Minh, Vietnam</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-[11px] uppercase tracking-[0.3em] text-neutral-500 mb-6">Kết nối trực tuyến</h4>
                            <p className="flex items-center gap-3 mb-3"><span className="text-xl">✉</span> velaro.fpt@gmail.com</p>
                            <p className="flex items-center gap-3"><span className="text-xl">✆</span> 0393 702 857</p>
                        </div>

                        <div className="rounded-2xl overflow-hidden h-64 bg-neutral-800">
                            <img
                                src={contactImg}
                                alt="Showroom"
                                className="w-full h-full object-cover opacity-80"
                            />
                        </div>
                    </div>

                    {/* Cột phải: Form */}
                    <div className="bg-neutral-800 p-8 md:p-12 rounded-xl">
                        <h3 className="text-3xl font-serif mb-8">Gửi liên hệ</h3>
                        <form className="space-y-6">
                            <div>
                                <label className="block text-xs uppercase text-neutral-500 mb-2">Họ và tên</label>
                                <input type="text" className="w-full bg-transparent border-b border-neutral-700 py-2 focus:border-white outline-none" placeholder="Nhập tên của quý khách" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs uppercase text-neutral-500 mb-2">Email</label>
                                    <input type="email" className="w-full bg-transparent border-b border-neutral-700 py-2 focus:border-white outline-none" placeholder="example@domain.com" />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase text-neutral-500 mb-2">Chủ đề</label>
                                    <input type="text" className="w-full bg-transparent border-b border-neutral-700 py-2 focus:border-white outline-none" placeholder="Dịch vụ khách hàng" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-500 mb-2">Tin nhắn</label>
                                <textarea className="w-full bg-transparent border-b border-neutral-700 py-2 h-32 focus:border-white outline-none" placeholder="Quý khách cần hỗ trợ điều gì?"></textarea>
                            </div>
                            <button className="w-full bg-white text-black py-4 font-bold hover:bg-[#f1d299] transition-colors duration-300">
                                GỬI TIN NHẮN
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </section>
    );
}