import { useEffect, useRef, useState } from "react";
import { ArrowRight, Award, Feather, ShieldCheck, Sparkles } from "lucide-react";
import walletImg from "../../assets/images/category/wallet.jpg";
import watchImg from "../../assets/images/category/watch.jpg";
import beltImg from "../../assets/images/category/belt.jpg";
import ringImg from "../../assets/images/category/ring.jpg";

const CRAFT_STEPS = [
  {
    number: "01",
    label: "Chất liệu thượng hạng",
    title: "Da bò Ý full-grain thuộc thảo mộc",
    description: "Từng thớ da được tuyển chọn từ Tuscany, giữ nguyên cấu trúc tự nhiên bền chắc. Theo thời gian, bề mặt tạo nên sắc patina riêng cho từng chủ nhân.",
    image: walletImg,
    icon: Feather,
    highlights: ["Độ bền 10+ năm", "Nguồn gốc Tuscany, Ý", "Thuộc thảo mộc tự nhiên"],
  },
  {
    number: "02",
    label: "Cơ khí chính xác",
    title: "Chi tiết kim loại hoàn thiện chuẩn xác",
    description: "Khóa và chốt được xử lý tỉ mỉ để đạt độ khít, độ bền và cảm giác sử dụng chắc chắn trong mọi chuyển động hằng ngày.",
    image: watchImg,
    icon: ShieldCheck,
    highlights: ["Thép không gỉ 316L", "Bề mặt chống xước", "Kiểm tra thủ công"],
  },
  {
    number: "03",
    label: "Nghệ thuật thủ công",
    title: "Từng đường kim được chăm chút bằng tay",
    description: "Kỹ thuật may yên ngựa hai kim khóa chặt từng lớp da, tạo nên đường chỉ đều, bền và mang nét đẹp cổ điển đặc trưng của Velaro.",
    image: beltImg,
    icon: Sparkles,
    highlights: ["May tay hai kim", "Chỉ sáp chuyên dụng", "Cạnh da đánh bóng"],
  },
  {
    number: "04",
    label: "Dấu ấn cá nhân",
    title: "Một món phụ kiện mang câu chuyện riêng",
    description: "Từ sắc độ, bề mặt đến chi tiết khắc tên, mỗi sản phẩm được hoàn thiện để phản chiếu gu thẩm mỹ và dấu ấn riêng của người sở hữu.",
    image: ringImg,
    icon: Award,
    highlights: ["Khắc tên tinh tế", "Hoàn thiện theo yêu cầu", "Dấu ấn độc bản"],
  },
];

export default function CraftsmanshipShowcase() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef(null);
  const current = CRAFT_STEPS[activeStep];
  const Icon = current.icon;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleStageProgress = (event) => {
      const { progress } = event.detail;
      const nextStep = Math.min(
        CRAFT_STEPS.length - 1,
        Math.max(0, Math.floor(progress * CRAFT_STEPS.length))
      );
      setActiveStep((prev) => (prev === nextStep ? prev : nextStep));
    };

    section.addEventListener("velaro:stageprogress", handleStageProgress);
    return () => section.removeEventListener("velaro:stageprogress", handleStageProgress);
  }, []);

  const handleSelectStep = (index) => {
    setActiveStep(index);
    const section = sectionRef.current;
    if (!section || !section.classList.contains("is-pinned-stage")) return;
    const viewport = section.querySelector(".home-sticky-viewport");
    const rect = section.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top - 72;
    const pinDistance = Math.max(120, rect.height - (viewport?.offsetHeight || 0));
    const targetScroll = sectionTop + ((index + 0.25) / CRAFT_STEPS.length) * (pinDistance * 0.88);
    window.scrollTo({ top: targetScroll, behavior: "smooth" });
  };

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      data-scroll-stage="craftsmanship"
      style={{ "--stage-height": "260vh" }}
      className="border-y border-[#ded8ce] bg-[#f5f0e8] py-14 dark:border-white/10 dark:bg-[#1c1a17] sm:py-16 lg:py-20"
      aria-labelledby="craft-heading"
    >
      <div className="home-sticky-viewport mx-auto w-full max-w-[1440px] px-6 py-2 sm:px-10 lg:px-20">
        <div data-scroll-reveal="0" className="home-pin-heading flex flex-col gap-7 border-b border-[#d9d0c3] pb-6 dark:border-white/10 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#a77d45]">
              Velaro atelier & craftsmanship — Cuộn để khám phá ({activeStep + 1}/{CRAFT_STEPS.length})
            </p>
            <h2 id="craft-heading" className="max-w-2xl font-luxury text-4xl leading-[0.98] text-textPrimary sm:text-5xl lg:text-[56px]">
              Nghệ thuật chế tác vượt thời gian
            </h2>
          </div>

          <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Các công đoạn chế tác">
            {CRAFT_STEPS.map((step, index) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeStep === index}
                key={step.number}
                onClick={() => handleSelectStep(index)}
                className={`shrink-0 rounded-full border px-4 py-2.5 text-xs transition-all duration-300 ${
                  activeStep === index
                    ? "border-[#a77d45] bg-[#a77d45] font-semibold text-white shadow-sm"
                    : "border-[#ddd5ca] bg-[#fbf9f5] text-textSecondary hover:border-[#a77d45] hover:text-[#8f6837] dark:border-white/10 dark:bg-white/5"
                }`}
              >
                <span className="mr-2 font-semibold">{step.number}</span>
                {step.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid items-stretch overflow-hidden border border-[#d9d0c3] bg-[#fbf9f5] dark:border-white/10 dark:bg-[#211f1b] lg:grid-cols-[1.08fr_0.92fr]">
          <div data-scroll-reveal="1" className="relative min-h-[330px] overflow-hidden sm:min-h-[430px] lg:min-h-[500px]">
            {CRAFT_STEPS.map((step, index) => (
              <img
                key={step.number}
                src={step.image}
                alt={step.title}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                  activeStep === index ? "scale-100 opacity-100" : "pointer-events-none scale-[1.06] opacity-0"
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white sm:bottom-8 sm:left-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#dec18f]">
                Công đoạn {current.number} — {current.label}
              </p>
              <p className="mt-2 font-luxury text-2xl sm:text-3xl">Chế tác để bền đẹp cùng thời gian</p>
            </div>
          </div>

          <div className="flex flex-col justify-center px-7 py-10 sm:px-10 lg:px-12 xl:px-16">
            <div data-scroll-reveal="1" className="mb-6 flex items-center gap-3 text-[#a77d45]">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#cdb992] font-luxury text-lg">{current.number}</span>
              <Icon className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em]">{current.label}</span>
            </div>

            <h3 data-scroll-reveal="2" className="font-luxury text-4xl leading-[1.05] text-textPrimary transition-all duration-500 sm:text-5xl">{current.title}</h3>
            <p data-scroll-reveal="2" className="mt-5 max-w-xl text-sm leading-7 text-textSecondary transition-all duration-500 sm:text-[15px]">{current.description}</p>

            <div data-scroll-reveal="3" className="mt-8 grid gap-3 border-y border-[#ded8ce] py-5 text-sm text-textPrimary dark:border-white/10 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {current.highlights.map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#a77d45]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <a data-scroll-reveal="3" href="#brand-story" className="group mt-7 flex w-fit items-center gap-3 border-b border-[#a77d45] pb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#8f6837]">
              Khám phá câu chuyện Velaro
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
