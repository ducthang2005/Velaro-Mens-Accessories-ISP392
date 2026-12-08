import { useState, useEffect, useRef } from "react";
import { ArrowRight, Award, Feather, ShieldCheck, Sparkles, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import walletImg from "../../assets/images/category/wallet.webp";
import watchImg from "../../assets/images/category/watch.webp";
import beltImg from "../../assets/images/category/belt.webp";
import ringImg from "../../assets/images/category/ring.webp";

const CRAFT_STEPS = [
  {
    number: "01",
    label: "Chất liệu thượng hạng",
    title: "Da bò Ý full-grain thuộc thảo mộc",
    description: "Từng thớ da được tuyển chọn kỹ lưỡng từ vùng Tuscany trứ danh, giữ trọn vẹn cấu trúc sợi tự nhiên dẻo dai. Càng sử dụng theo thời gian, chất da càng mềm mịn và lên màu patina độc bản phản ánh phong cách của riêng bạn.",
    image: walletImg,
    icon: Feather,
    highlights: ["Độ bền vượt trội 10+ năm", "Nguồn gốc Tuscany, Ý", "Thuộc thảo mộc tự nhiên"],
  },
  {
    number: "02",
    label: "Cơ khí chính xác",
    title: "Chi tiết kim loại chuẩn xác từng micron",
    description: "Mọi chi tiết khóa gài, chốt nối và kim số đều được gia công tinh xảo từ thép không gỉ 316L, chống ăn mòn tối đa và đem lại cảm giác thao tác đầm chắc, tin cậy mỗi ngày.",
    image: watchImg,
    icon: ShieldCheck,
    highlights: ["Thép không gỉ 316L", "Bề mặt chải xước tinh tế", "Kiểm định cơ học khắt khe"],
  },
  {
    number: "03",
    label: "Nghệ thuật thủ công",
    title: "Từng đường kim mũi chỉ chăm chút thủ công",
    description: "Áp dụng kỹ thuật may yên ngựa cổ điển (saddle stitch) với hai kim khóa chặt từng nốt chỉ. Từng đường viền được đánh bóng tỉ mỉ bằng sáp ong tự nhiên để tạo nên nét đẹp vượt thời gian.",
    image: beltImg,
    icon: Sparkles,
    highlights: ["May tay 2 kim thủ công", "Chỉ sáp chịu lực chuyên dụng", "Mài bóng viền bằng sáp ong"],
  },
  {
    number: "04",
    label: "Dấu ấn cá nhân",
    title: "Phụ kiện độc bản mang câu chuyện của bạn",
    description: "Không chỉ là một món phụ kiện, mỗi sản phẩm Velaro là một người bạn đồng hành. Khách hàng có thể yêu cầu dập chìm tên, ngày kỷ niệm hoặc phối màu theo ý thích để tạo nên dấu ấn độc nhất.",
    image: ringImg,
    icon: Award,
    highlights: ["Khắc tên & ký tự độc quyền", "Tùy biến theo yêu cầu riêng", "Hộp quà tặng thủ công sang trọng"],
  },
];

export default function CraftsmanshipShowcase() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const current = CRAFT_STEPS[activeStep];
  const Icon = current.icon;

  // Chỉ chạy timer tự động khi section đang hiển thị trong viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Tự động chuyển đổi nhẹ nhàng sau 6 giây, tạm dừng khi người dùng rê chuột vào hoặc ngoài viewport
  useEffect(() => {
    if (isPaused || !isInView) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % CRAFT_STEPS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, isInView]);

  const handlePrev = () => {
    setActiveStep((prev) => (prev === 0 ? CRAFT_STEPS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveStep((prev) => (prev + 1) % CRAFT_STEPS.length);
  };

  return (
    <section
      ref={sectionRef}
      id="craftsmanship"
      className="border-y border-[#ded8ce] bg-[#f8f5ee] py-10 sm:py-16 lg:py-24 dark:border-white/10 dark:bg-[#181614] transition-colors"
      aria-labelledby="craft-heading"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-8 lg:px-12">
        
        {/* Header Section */}
        <div data-scroll-reveal="0" className="flex flex-col gap-6 border-b border-[#ded8ce]/80 pb-6 dark:border-white/10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="craft-heading" className="font-luxury text-2xl sm:text-3xl md:text-4xl lg:text-[40px] xl:text-[44px] leading-tight text-textPrimary font-medium">
              Nghệ thuật chế tác vượt thời gian
            </h2>
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center gap-3 self-start lg:self-end">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/70 dark:bg-white/5 border border-[#ded8ce] dark:border-white/10 text-xs font-semibold text-textSecondary">
              <span className="font-bold text-[#a77d45]">{current.number}</span>
              <span className="text-textMuted">/</span>
              <span>04</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Công đoạn trước"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ded8ce] dark:border-white/10 bg-white dark:bg-white/5 text-textPrimary hover:border-[#a77d45] hover:text-[#a77d45] hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Công đoạn tiếp theo"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ded8ce] dark:border-white/10 bg-white dark:bg-white/5 text-textPrimary hover:border-[#a77d45] hover:text-[#a77d45] hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Tabs: Clean, Friendly, No clunky Windows scrollbars! */}
        <div data-scroll-reveal="1" className="mt-6 flex flex-wrap gap-2 sm:gap-3" role="tablist">
          {CRAFT_STEPS.map((step, index) => {
            const isSelected = activeStep === index;
            return (
              <button
                type="button"
                role="tab"
                key={step.number}
                aria-selected={isSelected}
                onClick={() => setActiveStep(index)}
                className={`group flex items-center gap-2 sm:gap-2.5 rounded-full px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold border cursor-pointer ${
                  isSelected
                    ? "border-transparent bg-[#a77d45] text-white shadow-md shadow-[#a77d45]/25 scale-[1.02]"
                    : "border-[#ded8ce] dark:border-white/10 bg-white/80 dark:bg-white/5 text-textSecondary hover:text-textPrimary hover:border-[#a77d45]/60"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                    isSelected ? "bg-white/25 text-white" : "bg-black/5 dark:bg-white/10 text-[#a77d45]"
                  }`}
                >
                  {step.number}
                </span>
                <span>{step.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Showcase Showcase Card */}
        <div
          data-scroll-reveal="2"
          className="mt-8 grid items-stretch overflow-hidden rounded-3xl border border-[#ded8ce] bg-white dark:border-white/10 dark:bg-[#201d19] shadow-xl shadow-black/5 lg:grid-cols-12"
        >
          {/* Left Column: Image with Smooth Crossfade */}
          <div className="relative min-h-[260px] sm:min-h-[380px] lg:min-h-[500px] lg:col-span-7 overflow-hidden bg-black/5">
            {CRAFT_STEPS.map((step, index) => (
              <img
                key={step.number}
                src={step.image}
                alt={step.title}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out ${
                  activeStep === index ? "scale-100 opacity-100" : "pointer-events-none scale-105 opacity-0"
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            
            {/* Image overlay caption */}
            <div className="absolute bottom-6 left-6 right-6 text-white sm:bottom-8 sm:left-8">
              <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] bg-white/20 backdrop-blur-md text-[#f3dec0] border border-white/20">
                Công đoạn {current.number} • {current.label}
              </span>
              <p className="mt-3 font-luxury text-2xl sm:text-3xl font-normal leading-tight text-white/95">
                Chế tác để bền đẹp cùng thời gian
              </p>
            </div>
          </div>

          {/* Right Column: Detailed Craft Content */}
          <div className="flex flex-col justify-between p-5 sm:p-10 lg:p-12 lg:col-span-5 bg-[#fbf9f5] dark:bg-[#1d1b17] border-t lg:border-t-0 lg:border-l border-[#ded8ce] dark:border-white/10">
            <div>
              {/* Badge & Step Label */}
              <div className="mb-5 flex items-center gap-3 text-[#a77d45]">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#a77d45]/15 border border-[#a77d45]/30 font-luxury font-bold text-sm text-[#a77d45]">
                  {current.number}
                </span>
                <Icon className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-[0.18em]">
                  {current.label}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="font-luxury text-2xl sm:text-[26px] lg:text-[28px] font-medium leading-[1.25] text-textPrimary [text-wrap:balance]">
                {current.title}
              </h3>
              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-textSecondary">
                {current.description}
              </p>

              {/* Highlights List */}
              <div className="mt-6 space-y-2.5">
                {current.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white/80 dark:bg-white/5 border border-[#ded8ce]/70 dark:border-white/5 text-xs sm:text-sm font-medium text-textPrimary"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#a77d45] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Link */}
            <div className="mt-8 pt-6 border-t border-[#ded8ce]/70 dark:border-white/10">
              <a
                href="#brand-story"
                className="group inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#a77d45] hover:text-[#8d6637] transition-colors"
              >
                <span>Khám phá câu chuyện Velaro</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
