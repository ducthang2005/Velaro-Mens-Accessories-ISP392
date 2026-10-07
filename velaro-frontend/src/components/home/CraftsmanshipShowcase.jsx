import { useState, useEffect, useRef } from "react";
import { Shield, Sparkles, Feather, Award, ChevronRight } from "lucide-react";
import walletImg from "../../assets/images/category/wallet.jpg";
import beltImg from "../../assets/images/category/belt.jpg";
import watchImg from "../../assets/images/category/watch.jpg";
import ringImg from "../../assets/images/category/ring.jpg";

const CRAFT_STEPS = [
  {
    step: "01",
    tag: "Chất Liệu Thượng Hạng",
    title: "Da Bò Ý Full-Grain Thuộc Thảo Mộc",
    desc: "Từng thớ da được tuyển chọn từ vùng Tuscany (Ý), giữ nguyên vẹn cấu trúc tự nhiên bền chắc nhất. Theo thời gian sử dụng, lớp da hình thành hiệu ứng bóng màu (Patina) độc nhất vô nhị cho từng chủ nhân.",
    badge: "100% Da Bò Ý Thật",
    subBadge: "Thuộc Thảo Mộc Tự Nhiên",
    icon: Feather,
    img: walletImg,
    stats: [
      { label: "Độ bền", value: "10+ Năm" },
      { label: "Nguồn gốc", value: "Tuscany, Ý" },
    ],
  },
  {
    step: "02",
    tag: "Cơ Khí Chính Xác",
    title: "Khóa Hợp Kim Thép 316L & Mạ PVD Chân Không",
    desc: "Bộ phận khóa và chốt kim loại được đúc từ thép phẫu thuật 316L siêu bền, phủ lớp PVD vàng champagne và đen mờ chống xước, kháng mồ hôi và không bao giờ oxy hóa trong khí hậu nhiệt đới ẩm.",
    badge: "Thép Không Gỉ 316L",
    subBadge: "PVD Coating Bền Màu",
    icon: Shield,
    img: watchImg,
    stats: [
      { label: "Kháng ăn mòn", value: "Tuyệt đối" },
      { label: "Hoàn thiện", value: "Phay xước Satin" },
    ],
  },
  {
    step: "03",
    tag: "Nghệ Thuật Thủ Công",
    title: "Đường May Yên Ngựa Kép (Saddle Stitching)",
    desc: "Khác biệt với máy may công nghiệp dễ tuột chỉ khi đứt một mắt, kỹ thuật khâu tay 2 kim đan chéo của nghệ nhân Velaro khóa chặt cấu trúc da. Từng mũi khâu xiên 45 độ chuẩn xác tạo nên vẻ đẹp kinh điển.",
    badge: "May Tay Thủ Công 100%",
    subBadge: "Chỉ Sáp Chuyên Dụng",
    icon: Sparkles,
    img: beltImg,
    stats: [
      { label: "Mũi khâu", value: "Xiên 45° thủ công" },
      { label: "Độ chịu lực", value: "Gấp 3 lần máy" },
    ],
  },
  {
    step: "04",
    tag: "Dấu Ấn Cá Nhân",
    title: "Hoàn Thiện Viền Cạnh & Khắc Tên Quý Ông",
    desc: "Cạnh da được mài thủ công qua 5 lớp sơn viền gốc nước cao cấp, đảm bảo không nứt gãy. Velaro hỗ trợ dập chìm tên hoặc ký tự viết tắt cá nhân hóa, biến phụ kiện thành di sản riêng của bạn.",
    badge: "Sơn Cạnh 5 Lớp",
    subBadge: "Cá Nhân Hóa Miễn Phí",
    icon: Award,
    img: ringImg,
    stats: [
      { label: "Xử lý cạnh", value: "5 lớp viền nhiệt" },
      { label: "Cá nhân hóa", value: "Dập nhiệt chìm" },
    ],
  },
];

export default function CraftsmanshipShowcase() {
  const containerRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let animationFrameId;

    const handleScroll = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const containerHeight = rect.height;
      const windowHeight = window.innerHeight;

      // Tính tổng khoảng cách cuộn khả dụng
      const totalScrollable = containerHeight - windowHeight;
      if (totalScrollable <= 0) return;

      // Khoảng cách đã cuộn qua đỉnh container
      const scrolled = -rect.top;
      const progress = Math.min(Math.max(scrolled / totalScrollable, 0), 1);

      setScrollProgress(progress);

      // Tính step hiện tại (0 -> CRAFT_STEPS.length - 1)
      const stepIndex = Math.min(
        Math.floor(progress * CRAFT_STEPS.length),
        CRAFT_STEPS.length - 1
      );
      setActiveStep(stepIndex);
    };

    const onScroll = () => {
      animationFrameId = requestAnimationFrame(handleScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const scrollToStep = (index) => {
    if (!containerRef.current) return;
    const containerTop = containerRef.current.offsetTop;
    const containerHeight = containerRef.current.offsetHeight;
    const windowHeight = window.innerHeight;
    const totalScrollable = containerHeight - windowHeight;

    const targetOffset =
      containerTop + (index / (CRAFT_STEPS.length - 1)) * totalScrollable;

    window.scrollTo({
      top: targetOffset,
      behavior: "smooth",
    });
  };

  const current = CRAFT_STEPS[activeStep];
  const IconComponent = current.icon;

  return (
    <section
      ref={containerRef}
      className="relative w-full"
      style={{ height: `${CRAFT_STEPS.length * 100}vh` }}
    >
      {/* KHUNG STICKY PINNED CỐ ĐỊNH Ở MÀN HÌNH KHI SCROLL */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between py-8 md:py-12 px-6 md:px-16 lg:px-24 bg-primary text-textPrimary">
        
        {/* HEADER SECTION */}
        <div className="max-w-[1400px] w-full mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between border-b border-borderColor pb-4 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accentGold mb-1">
              <span className="w-2 h-2 rounded-full bg-accentGold animate-pulse"></span>
              Velaro Atelier & Craftsmanship
            </div>
            <h2 className="text-2xl md:text-4xl font-serif font-medium tracking-tight">
              Nghệ Thuật Chế Tác Vượt Thời Gian
            </h2>
          </div>

          {/* THANH TIẾN TRÌNH THEO TỪNG BƯỚC (CLICK ĐƯỢC) */}
          <div className="flex items-center gap-2">
            {CRAFT_STEPS.map((step, idx) => (
              <button
                key={step.step}
                onClick={() => scrollToStep(idx)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 cursor-pointer ${
                  activeStep === idx
                    ? "bg-accentGold text-black font-semibold shadow-md scale-105"
                    : "bg-secondary text-textMuted hover:text-textPrimary"
                }`}
              >
                <span>{step.step}</span>
                <span className="hidden lg:inline">{step.tag}</span>
              </button>
            ))}
          </div>
        </div>

        {/* NỘI DUNG CHÍNH (2 CỘT TƯƠNG TÁC) */}
        <div className="max-w-[1400px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center my-auto py-4">
          
          {/* CỘT TRÁI: HÌNH ẢNH SẢN PHẨM PINNED & HIỆU ỨNG CROSSFADE SMOOTH */}
          <div className="lg:col-span-7 relative h-[280px] sm:h-[380px] md:h-[480px] rounded-2xl overflow-hidden border border-borderColor shadow-2xl bg-secondary group">
            {CRAFT_STEPS.map((item, index) => (
              <div
                key={item.step}
                className={`absolute inset-0 transition-all duration-700 ease-out transform ${
                  activeStep === index
                    ? "opacity-100 scale-100 z-10"
                    : "opacity-0 scale-105 pointer-events-none z-0"
                }`}
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-full object-cover filter brightness-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* BADGE NỔI TRÊN ẢNH */}
                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-accentGold font-medium block">
                      {item.tag}
                    </span>
                    <h3 className="text-lg md:text-xl font-semibold mt-0.5">
                      {item.badge}
                    </h3>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20 text-xs text-white">
                    {item.subBadge}
                  </div>
                </div>
              </div>
            ))}

            {/* HIỆU ỨNG ÁNH SÁNG TINH TẾ */}
            <div className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-lg bg-black/50 backdrop-blur-md border border-white/10 text-xs font-mono text-accentGold flex items-center gap-1.5">
              <span>PROGRESS</span>
              <span>{Math.round(scrollProgress * 100)}%</span>
            </div>
          </div>

          {/* CỘT PHẢI: KỂ CHUYỆN (SCROLLYTELLING NARRATIVE) */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
            
            {/* THẺ BƯỚC HIỆN TẠI */}
            <div className="inline-flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-accentGold/10 border border-accentGold/30 flex items-center justify-center text-accentGold font-serif font-bold text-lg">
                {current.step}
              </span>
              <div className="flex items-center gap-2 text-sm font-medium text-accentGold tracking-wider uppercase">
                <IconComponent className="w-4 h-4" />
                <span>{current.tag}</span>
              </div>
            </div>

            {/* TIÊU ĐỀ & MÔ TẢ VỚI CHUYỂN CẢNH MƯỢT */}
            <div className="transition-all duration-500 transform key={activeStep}">
              <h3 className="text-2xl sm:text-3xl font-medium tracking-tight mb-4 leading-snug">
                {current.title}
              </h3>
              <p className="text-textSecondary text-sm sm:text-base leading-relaxed">
                {current.desc}
              </p>
            </div>

            {/* THÔNG SỐ CHẾ TÁC (STATS TIÊU CHUẨN) */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-borderColor">
              {current.stats.map((stat, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-secondary border border-borderColor"
                >
                  <p className="text-xs text-textMuted mb-1">{stat.label}</p>
                  <p className="text-sm font-semibold text-textPrimary">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* HƯỚNG DẪN CUỘN TRẢI NGHIỆM */}
            <div className="pt-2 flex items-center justify-between text-xs text-textMuted">
              <span className="flex items-center gap-1">
                Cuộn chuột để khám phá tiếp
                <ChevronRight className="w-3.5 h-3.5 text-accentGold animate-pulse" />
              </span>
              <span className="font-mono">
                {activeStep + 1} / {CRAFT_STEPS.length}
              </span>
            </div>

          </div>
        </div>

        {/* BOTTOM GLOBAL PROGRESS BAR */}
        <div className="max-w-[1400px] w-full mx-auto">
          <div className="w-full h-1 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-accentGold transition-all duration-150 ease-out"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>
        </div>

      </div>
    </section>
  );
}
