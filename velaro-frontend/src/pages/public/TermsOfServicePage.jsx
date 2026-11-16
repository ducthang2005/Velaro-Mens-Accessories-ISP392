import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FileText, Shield, Award, Lock, Scale, Mail, Phone } from "lucide-react";
import { ROUTES } from "../../constants/routes";

export default function TermsOfServicePage() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const sections = [
        {
            title: "1. Giới Thiệu & Chấp Thuận Điều Khoản",
            icon: FileText,
            content: [
                "Chào mừng bạn đến với Velaro Men's Accessories (sau đây gọi tắt là 'Velaro'). Khi truy cập, đăng ký tài khoản hoặc mua sắm tại website của chúng tôi, bạn đồng ý tuân thủ và chịu ràng buộc bởi các điều khoản dịch vụ này.",
                "Nếu bạn không đồng ý với bất kỳ phần nào trong các điều khoản này, vui lòng ngừng sử dụng dịch vụ của Velaro."
            ]
        },
        {
            title: "2. Tài Khoản & Bảo Mật Người Dùng",
            icon: Lock,
            content: [
                "Để sử dụng một số tính năng như lưu sổ địa chỉ, tích lũy voucher và theo dõi đơn hàng, bạn cần đăng ký tài khoản bằng địa chỉ email hợp lệ.",
                "Bạn có trách nhiệm bảo mật thông tin đăng nhập và mật khẩu cá nhân. Mọi thao tác đổi mật khẩu nhạy cảm đều yêu cầu xác thực bằng mã OTP gửi về email cá nhân của bạn.",
                "Velaro cam kết không chia sẻ hoặc bán dữ liệu cá nhân của khách hàng cho bất kỳ bên thứ ba nào vì mục đích thương mại."
            ]
        },
        {
            title: "3. Quyền Sở Hữu Trí Tuệ & Thương Hiệu",
            icon: Shield,
            content: [
                "Toàn bộ nhãn hiệu, logo biểu tượng vương miện Velaro, hình ảnh sản phẩm, thiết kế giao diện, mã nguồn và nội dung bài viết đều thuộc quyền sở hữu trí tuệ độc quyền của Velaro.",
                "Nghiêm cấm mọi hành vi sao chép, trích xuất dữ liệu, mạo danh thương hiệu hoặc phân phối lại hình ảnh sản phẩm của Velaro cho các mục đích thương mại khi chưa có sự đồng ý bằng văn bản."
            ]
        },
        {
            title: "4. Cam Kết Chất Lượng & Tính Chính Xác",
            icon: Award,
            content: [
                "Velaro cam kết 100% sản phẩm phụ kiện nam (ví da, đồng hồ, kính mắt, thắt lưng) được chế tác từ chất liệu cao cấp đúng như mô tả thông số kỹ thuật.",
                "Hình ảnh sản phẩm được chụp thực tế với độ phân giải cao; tuy nhiên, màu sắc hiển thị có thể có độ chênh lệch rất nhỏ tùy thuộc vào thiết bị và độ sáng màn hình hiển thị của bạn."
            ]
        },
        {
            title: "5. Thanh Toán & Bảo Mật Giao Dịch",
            icon: Scale,
            content: [
                "Mọi giao dịch thanh toán trực tuyến qua cổng VNPAY đều được xử lý mã hóa theo tiêu chuẩn quốc tế (SHA512 checksum) và xác thực 3D Secure của ngân hàng phát hành.",
                "Hệ thống Velaro tuyệt đối không lưu trữ thông tin số thẻ tín dụng hoặc mật khẩu thanh toán của khách hàng trên máy chủ lưu trữ."
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-primary text-textPrimary py-12 md:py-16 transition-colors duration-300">
            <div className="max-w-[1200px] mx-auto px-6 sm:px-10">

                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-textSecondary mb-8">
                    <Link to={ROUTES.HOME} className="hover:text-accentGold transition-colors">Trang chủ</Link>
                    <span>/</span>
                    <span className="text-textPrimary font-semibold">Điều khoản dịch vụ</span>
                </div>

                {/* Hero Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#a77d45]/10 text-[#a77d45] dark:text-[#cca43b] text-xs font-semibold tracking-widest uppercase mb-4">
                        <Scale className="w-4 h-4" /> Khung Pháp Lý & Minh Bạch
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-luxury font-bold tracking-tight mb-4">
                        Điều Khoản Dịch Vụ
                    </h1>
                    <p className="text-sm sm:text-base text-textSecondary font-light leading-relaxed">
                        Cập nhật lần cuối: Tháng 11/2026. Các điều khoản dưới đây quy định quyền lợi, nghĩa vụ và trách nhiệm pháp lý giữa khách hàng và thương hiệu Velaro Men's Accessories.
                    </p>
                </div>

                {/* Main Terms Sections */}
                <div className="flex flex-col gap-8 mb-16">
                    {sections.map((sec, idx) => {
                        const IconComponent = sec.icon;
                        return (
                            <div
                                key={idx}
                                className="p-8 sm:p-10 rounded-3xl bg-secondary/30 border border-borderColor hover:border-[#a77d45]/30 transition-all duration-300"
                            >
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-[#a77d45]/10 text-[#a77d45] flex items-center justify-center shrink-0">
                                        <IconComponent className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl sm:text-2xl font-luxury font-bold text-textPrimary">
                                        {sec.title}
                                    </h2>
                                </div>
                                <div className="space-y-3 pl-0 sm:pl-14">
                                    {sec.content.map((p, pIdx) => (
                                        <p key={pIdx} className="text-sm text-textSecondary font-light leading-relaxed">
                                            {p}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Contact for Inquiries */}
                <div className="bg-secondary/40 border border-borderColor rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="text-xl font-luxury font-bold mb-2">Thắc Mắc Về Pháp Lý & Dịch Vụ?</h3>
                        <p className="text-xs sm:text-sm text-textSecondary font-light">
                            Vui lòng liên hệ với ban pháp chế và quản trị của Velaro qua các kênh chính thức.
                        </p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                        <a href="mailto:velaro.fpt@gmail.com" className="flex items-center gap-2 text-textPrimary hover:text-accentGold transition-colors font-medium">
                            <Mail className="w-4 h-4 text-[#a77d45]" /> velaro.fpt@gmail.com
                        </a>
                        <a href="tel:0967567061" className="flex items-center gap-2 text-textPrimary hover:text-accentGold transition-colors font-medium">
                            <Phone className="w-4 h-4 text-[#a77d45]" /> 0967 567 061
                        </a>
                    </div>
                </div>

            </div>
        </div>
    );
}

