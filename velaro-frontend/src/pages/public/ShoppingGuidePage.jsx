import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, MapPin, Tag, CreditCard, Truck, ArrowRight, HelpCircle, CheckCircle, ShieldCheck } from "lucide-react";
import { ROUTES } from "../../constants/routes";

export default function ShoppingGuidePage() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const steps = [
        {
            num: "01",
            title: "Khám Phá & Chọn Sản Phẩm",
            icon: ShoppingBag,
            desc: "Duyệt qua các bộ sưu tập phụ kiện nam thượng lưu (Kính mắt, Ví da, Thắt lưng, Đồng hồ, Vòng tay). Lựa chọn phân loại màu sắc, kích cỡ và kiểm tra chi tiết nghệ thuật chế tác tinh xảo.",
            tip: "Mẹo: Bạn có thể chọn các Combo phối sẵn để nhận mức ưu đãi hấp dẫn hơn."
        },
        {
            num: "02",
            title: "Chọn Địa Chỉ Giao Hàng",
            icon: MapPin,
            desc: "Hệ thống hỗ trợ chuẩn địa chỉ 2 cấp hiện đại nhất kết hợp đối soát Giao Hàng Nhanh (GHN). Bạn có thể dễ dàng lưu sẵn nhiều địa chỉ vào Sổ địa chỉ cá nhân để checkout nhanh chóng.",
            tip: "Địa chỉ chi tiết rõ ràng sẽ giúp nhân viên giao nhận giao hàng chuẩn xác nhất."
        },
        {
            num: "03",
            title: "Áp Dụng Mã Giảm Giá",
            icon: Tag,
            desc: "Nhập mã khuyến mãi trong kho Voucher cá nhân hoặc mã giảm giá sinh nhật được Velaro gửi tặng riêng. Hệ thống tự động khấu trừ trực tiếp vào tổng tiền thanh toán.",
            tip: "Đừng quên cập nhật ngày sinh trong hồ sơ để nhận quà sinh nhật từ Velaro!"
        },
        {
            num: "04",
            title: "Thanh Toán Đa Phương Thức",
            icon: CreditCard,
            desc: "Lựa chọn hình thức thanh toán phù hợp: Cổng thanh toán quốc gia VNPAY (Quét mã VNPAY-QR, Thẻ nội địa, Thẻ quốc tế Visa/Mastercard) hoặc Thanh toán khi nhận hàng (COD).",
            tip: "Thanh toán qua VNPAY được bảo mật bởi chuẩn mã hóa hiện đại và xác thực OTP."
        },
        {
            num: "05",
            title: "Theo Dõi & Nhận Hàng",
            icon: Truck,
            desc: "Hệ thống tự động gửi email xác nhận kèm hóa đơn chi tiết ngay khi đặt hàng. Bạn có thể theo dõi hành trình di chuyển của kiện hàng GHN theo thời gian thực trên website.",
            tip: "Khách hàng được quyền kiểm tra tình trạng hộp niêm phong trước khi nhận."
        }
    ];

    const faqs = [
        {
            q: "Phí vận chuyển tại Velaro được tính như thế nào?",
            a: "Phí giao hàng được tính tự động dựa trên khoảng cách thực tế thông qua kết nối API trực tiếp với đối tác Giao Hàng Nhanh (GHN), đảm bảo chi phí chính xác và tối ưu nhất cho khách hàng."
        },
        {
            q: "Thời gian giao hàng tiêu chuẩn là bao lâu?",
            a: "Đơn hàng nội thành TP. Hồ Chí Minh và Hà Nội thông thường được giao trong 1-2 ngày làm việc. Các tỉnh thành khác thời gian giao hàng từ 2-4 ngày làm việc."
        },
        {
            q: "Tôi có thể hủy đơn hàng sau khi đã thanh toán không?",
            a: "Bạn hoàn toàn có thể chủ động hủy đơn hàng trực tiếp trên hệ thống khi đơn hàng đang ở trạng thái 'Chờ xử lý'. Nếu đơn đã chuyển sang trạng thái vận chuyển, vui lòng liên hệ hotline để được hỗ trợ."
        },
        {
            q: "Sản phẩm Velaro có được bảo hành không?",
            a: "Mọi sản phẩm của Velaro đều được hưởng chính sách bảo hành chính hãng đối với các lỗi kỹ thuật từ nhà sản xuất và hỗ trợ đổi trả trong 7 ngày."
        }
    ];

    return (
        <div className="min-h-screen bg-primary text-textPrimary py-12 md:py-16 transition-colors duration-300">
            <div className="max-w-[1200px] mx-auto px-6 sm:px-10">

                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-textSecondary mb-8">
                    <Link to={ROUTES.HOME} className="hover:text-accentGold transition-colors">Trang chủ</Link>
                    <span>/</span>
                    <span className="text-textPrimary font-semibold">Hướng dẫn mua hàng</span>
                </div>

                {/* Hero Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#a77d45]/10 text-[#a77d45] dark:text-[#cca43b] text-xs font-semibold tracking-widest uppercase mb-4">
                        <ShoppingBag className="w-4 h-4" /> Trải Nghiệm Mua Sắm Thượng Lưu
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-luxury font-bold tracking-tight mb-4">
                        Hướng Dẫn Mua Hàng & Thanh Toán
                    </h1>
                    <p className="text-sm sm:text-base text-textSecondary font-light leading-relaxed">
                        Đặt trọn tâm huyết vào trải nghiệm khách hàng, Velaro thiết kế quy trình mua hàng trực tuyến 5 bước tinh giản, an toàn và hoàn toàn tiện lợi.
                    </p>
                </div>

                {/* Steps Section */}
                <div className="flex flex-col gap-8 mb-20">
                    {steps.map((step, idx) => {
                        const IconComponent = step.icon;
                        return (
                            <div
                                key={idx}
                                className="p-8 rounded-3xl bg-secondary/40 border border-borderColor hover:border-[#a77d45]/40 transition-all duration-300 flex flex-col md:flex-row items-start gap-6 md:gap-8"
                            >
                                <div className="flex items-center gap-4 shrink-0">
                                    <div className="w-16 h-16 rounded-2xl bg-primary border border-borderColor text-[#a77d45] flex items-center justify-center font-luxury text-2xl font-bold shadow-md">
                                        {step.num}
                                    </div>
                                    <div className="md:hidden w-10 h-10 rounded-xl bg-[#a77d45]/10 text-[#a77d45] flex items-center justify-center">
                                        <IconComponent className="w-5 h-5" />
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-luxury font-bold text-textPrimary">
                                            {step.title}
                                        </h3>
                                        <div className="hidden md:flex w-7 h-7 rounded-lg bg-[#a77d45]/10 text-[#a77d45] items-center justify-center">
                                            <IconComponent className="w-4 h-4" />
                                        </div>
                                    </div>
                                    <p className="text-sm text-textSecondary font-light leading-relaxed mb-3">
                                        {step.desc}
                                    </p>
                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/70 border border-borderColor text-xs text-[#a77d45] font-medium">
                                        <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                                        {step.tip}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* FAQs Section */}
                <div className="bg-secondary/30 border border-borderColor rounded-3xl p-8 sm:p-12 mb-16">
                    <div className="max-w-2xl mb-8">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#a77d45] mb-2">
                            <HelpCircle className="w-4 h-4" /> Giải đáp thắc mắc
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-luxury font-bold">Câu Hỏi Thường Gặp</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="p-6 rounded-2xl bg-primary/80 border border-borderColor flex flex-col gap-2">
                                <h4 className="font-semibold text-sm text-textPrimary flex items-start gap-2">
                                    <span className="text-[#a77d45] font-bold">Q:</span> {faq.q}
                                </h4>
                                <p className="text-xs text-textSecondary font-light leading-relaxed pl-5">
                                    {faq.a}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CTA */}
                <div className="text-center bg-gradient-to-b from-secondary/60 to-secondary/20 border border-borderColor rounded-3xl p-10 sm:p-14">
                    <h3 className="text-2xl sm:text-3xl font-luxury font-bold mb-3">Sẵn Sàng Nâng Tầm Phong Cách?</h3>
                    <p className="text-sm text-textSecondary font-light max-w-xl mx-auto mb-6">
                        Khám phá bộ sưu tập phụ kiện nam tinh tuyển với thiết kế sang trọng và độc bản ngay hôm nay.
                    </p>
                    <Link
                        to={ROUTES.PRODUCTS}
                        className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#a77d45] hover:bg-[#8f6936] text-white text-sm font-semibold tracking-wider transition-all duration-300 shadow-xl shadow-[#a77d45]/20"
                    >
                        Khám Phá Sản Phẩm Ngay <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

            </div>
        </div>
    );
}

