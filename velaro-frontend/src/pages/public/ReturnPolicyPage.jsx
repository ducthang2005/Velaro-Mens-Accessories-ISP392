import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { RotateCcw, ShieldCheck, CheckCircle2, Clock, AlertCircle, ArrowRight, Package, Video, CreditCard } from "lucide-react";
import { ROUTES } from "../../constants/routes";

export default function ReturnPolicyPage() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const conditions = [
        "Sản phẩm còn nguyên tem mác thương hiệu, bao bì sang trọng và phụ kiện hộp đi kèm.",
        "Sản phẩm chưa qua sử dụng, không có dấu hiệu trầy xước, vỡ nứt, biến dạng hoặc tiếp xúc hóa chất.",
        "Yêu cầu được thực hiện trong vòng 7 ngày kể từ ngày đơn hàng hiển thị trạng thái Đã giao hàng.",
        "Khách hàng vui lòng quay video quá trình mở hộp (unboxing) để Velaro xác thực nhanh nhất."
    ];

    const steps = [
        {
            num: "01",
            title: "Gửi Yêu Cầu Trực Tuyến",
            desc: "Truy cập 'Đơn hàng đã mua' trong tài khoản của bạn, chọn đơn hàng cần đổi trả và bấm nút 'Yêu cầu trả hàng'.",
            icon: Package
        },
        {
            num: "02",
            title: "Cung Cấp Minh Chứng",
            desc: "Điền lý do đổi trả và tải lên hình ảnh/video unboxing chi tiết về tình trạng sản phẩm.",
            icon: Video
        },
        {
            num: "03",
            title: "Xác Nhận & Thu Hồi",
            desc: "Đội ngũ Velaro phê duyệt trong vòng 24 giờ. Đơn vị vận chuyển sẽ liên hệ lấy hàng tại địa chỉ của bạn.",
            icon: Clock
        },
        {
            num: "04",
            title: "Hoàn Tiền Nhanh Chóng",
            desc: "Ngay khi hàng về kho và kiểm định thành công, hệ thống sẽ tự động hoàn tiền và gửi email thông báo.",
            icon: CreditCard
        }
    ];

    return (
        <div className="min-h-screen bg-primary text-textPrimary py-12 md:py-16 transition-colors duration-300">
            <div className="max-w-[1200px] mx-auto px-6 sm:px-10">

                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-textSecondary mb-8">
                    <Link to={ROUTES.HOME} className="hover:text-accentGold transition-colors">Trang chủ</Link>
                    <span>/</span>
                    <span className="text-textPrimary font-semibold">Chính sách đổi trả</span>
                </div>

                {/* Hero Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#a77d45]/10 text-[#a77d45] dark:text-[#cca43b] text-xs font-semibold tracking-widest uppercase mb-4">
                        <ShieldCheck className="w-4 h-4" /> Cam Kết Chất Lượng Velaro
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-luxury font-bold tracking-tight mb-4">
                        Chính Sách Đổi Trả & Bảo Hành
                    </h1>
                    <p className="text-sm sm:text-base text-textSecondary font-light leading-relaxed">
                        Velaro tôn vinh sự hoàn mỹ trong từng phụ kiện nam. Chúng tôi cam kết hỗ trợ đổi trả linh hoạt trong vòng <strong className="text-textPrimary font-semibold">7 ngày</strong> nhằm đảm bảo trải nghiệm mua sắm thượng lưu trọn vẹn nhất cho bạn.
                    </p>
                </div>

                {/* 4 Feature Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    <div className="p-6 rounded-2xl bg-secondary/50 border border-borderColor flex flex-col gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#a77d45]/10 text-[#a77d45] flex items-center justify-center">
                            <RotateCcw className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-base">Đổi trả 7 ngày</h3>
                        <p className="text-xs text-textSecondary leading-relaxed font-light">
                            Áp dụng đổi trả linh hoạt cho tất cả phụ kiện cao cấp nếu có lỗi kỹ thuật hoặc chưa vừa vặn.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl bg-secondary/50 border border-borderColor flex flex-col gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#a77d45]/10 text-[#a77d45] flex items-center justify-center">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-base">Hoàn tiền 100%</h3>
                        <p className="text-xs text-textSecondary leading-relaxed font-light">
                            Xử lý hoàn tiền trực tiếp qua tài khoản ngân hàng hoặc cổng thanh toán khi đơn hàng được duyệt trả.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl bg-secondary/50 border border-borderColor flex flex-col gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#a77d45]/10 text-[#a77d45] flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-base">Chính hãng 100%</h3>
                        <p className="text-xs text-textSecondary leading-relaxed font-light">
                            Đảm bảo phụ kiện nam từ da thật, thép cao cấp và vật liệu tinh tuyển đúng mô tả sản phẩm.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl bg-secondary/50 border border-borderColor flex flex-col gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#a77d45]/10 text-[#a77d45] flex items-center justify-center">
                            <Clock className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-base">Duyệt trong 24h</h3>
                        <p className="text-xs text-textSecondary leading-relaxed font-light">
                            Nhân viên hỗ trợ tiếp nhận và phản hồi phiếu yêu cầu của khách hàng nhanh chóng, chu đáo.
                        </p>
                    </div>
                </div>

                {/* Điều Kiện Đổi Trả */}
                <div className="bg-secondary/30 border border-borderColor rounded-3xl p-8 sm:p-10 mb-16">
                    <h2 className="text-2xl font-luxury font-bold mb-6 flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-[#a77d45]" />
                        Điều Kiện Chấp Thuận Đổi Trả
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {conditions.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3 p-4 rounded-xl bg-primary/70 border border-borderColor">
                                <span className="w-6 h-6 rounded-full bg-[#a77d45]/20 text-[#a77d45] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                    {idx + 1}
                                </span>
                                <p className="text-sm text-textSecondary leading-relaxed font-light">{item}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
                            <strong>Lưu ý:</strong> Velaro không hỗ trợ đổi trả đối với các sản phẩm đã bị cắt mắt xích (đối với đồng hồ), bấm thêm lỗ (đối với thắt lưng) hoặc các hao mòn tự nhiên do sử dụng sai hướng dẫn bảo quản.
                        </p>
                    </div>
                </div>

                {/* Quy Trình 4 Bước */}
                <div className="mb-16">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <h2 className="text-2xl sm:text-3xl font-luxury font-bold mb-3">Quy Trình Đổi Trả 4 Bước</h2>
                        <p className="text-sm text-textSecondary font-light">
                            Mọi thao tác đều được số hóa thuận tiện ngay trong phần quản lý tài khoản của bạn.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {steps.map((step, idx) => {
                            const IconComponent = step.icon;
                            return (
                                <div key={idx} className="relative p-6 rounded-2xl bg-secondary/50 border border-borderColor flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-3xl font-bold font-luxury text-[#a77d45]/40">{step.num}</span>
                                            <div className="w-10 h-10 rounded-xl bg-primary border border-borderColor text-[#a77d45] flex items-center justify-center">
                                                <IconComponent className="w-5 h-5" />
                                            </div>
                                        </div>
                                        <h3 className="font-semibold text-base text-textPrimary mb-2">{step.title}</h3>
                                        <p className="text-xs text-textSecondary font-light leading-relaxed">{step.desc}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Quy định Hoàn tiền & CTA */}
                <div className="bg-gradient-to-r from-secondary/80 to-secondary/30 border border-borderColor rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="max-w-xl">
                        <h3 className="text-2xl font-luxury font-bold mb-3">Cần Hỗ Trợ Đổi Trả Ngay?</h3>
                        <p className="text-sm text-textSecondary font-light leading-relaxed mb-4">
                            Đội ngũ chăm sóc khách hàng của Velaro luôn túc trực để hỗ trợ bạn xử lý đơn hàng nhanh chóng nhất.
                        </p>
                        <div className="flex flex-wrap gap-4 text-xs font-semibold">
                            <span className="text-[#a77d45]">Hotline: 0967 567 061</span>
                            <span className="text-textSecondary">•</span>
                            <span className="text-[#a77d45]">Email: velaro.fpt@gmail.com</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                        <Link
                            to={ROUTES.ORDERS}
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#a77d45] hover:bg-[#8f6936] text-white text-sm font-semibold tracking-wider transition-all duration-300 shadow-lg shadow-[#a77d45]/20"
                        >
                            Đến Đơn Hàng Của Bạn <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    );
}

