import boutiqueHero from "../../assets/images/velaro-boutique-hero.webp";
import { PATHS } from "../../constants/paths";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
    return (
        <section className="grid min-h-0 lg:min-h-[600px] overflow-hidden bg-[#f8f5ef] lg:grid-cols-[37%_63%] dark:bg-[#151412]">
            <div className="relative z-10 flex items-center px-5 py-10 sm:px-10 sm:py-14 lg:px-[clamp(3.5rem,6vw,7.5rem)] lg:py-20">
                <div className="max-w-[540px]">
                    <p className="mb-3 sm:mb-5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.34em] sm:tracking-[0.38em] text-[#9b7541]">
                        Tinh hoa phụ kiện nam
                    </p>

                    <h1 className="font-luxury text-[2.25rem] sm:text-5xl lg:text-[clamp(3.2rem,4.8vw,6rem)] font-medium leading-[1.02] lg:leading-[0.95] tracking-[-0.03em] lg:tracking-[-0.04em] text-[#20252a] dark:text-[#f7f2e9]">
                        Thanh lịch từ những điều tinh&nbsp;tế.
                    </h1>

                    <p className="mt-4 sm:mt-7 max-w-[420px] text-sm sm:text-base lg:text-lg leading-6 sm:leading-7 text-[#61636a] dark:text-[#c6c0b7]">
                        Phụ kiện được tuyển chọn kỹ lưỡng, hoàn thiện phong cách quý ông hiện đại.
                    </p>

                    <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-4 sm:gap-7">
                        <Link
                            to={PATHS.PRODUCTS}
                            className="group inline-flex items-center gap-3 sm:gap-4 rounded-[3px] bg-[#24282b] px-5 py-3 sm:px-7 sm:py-4 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#9b7541]"
                        >
                            Khám phá sản phẩm
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>

                        <a
                            href="#combo-section"
                            className="group inline-flex items-center gap-2.5 sm:gap-3 border-b border-[#b48a52] pb-1 text-xs sm:text-sm font-semibold text-[#25282b] dark:text-[#f7f2e9]"
                        >
                            Xem combo
                            <ArrowRight className="h-4 w-4 text-[#b48a52] transition-transform group-hover:translate-x-1" />
                        </a>
                    </div>

                    <div className="mt-7 sm:mt-10 flex items-center gap-3 sm:gap-4 text-[10px] font-medium uppercase tracking-[0.26em] sm:tracking-[0.3em] text-[#9b8060]">
                        <span className="h-px w-8 sm:w-9 bg-[#b48a52]" />
                        Chỉn chu trong từng chi tiết
                    </div>
                </div>
            </div>

            <div className="relative h-[260px] sm:h-[360px] lg:h-auto lg:min-h-full">
                <img
                    src={boutiqueHero}
                    alt="Không gian trưng bày phụ kiện nam Velaro"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#f8f5ef]/25 via-transparent to-black/5 dark:from-[#151412]/30" />
            </div>
        </section>
    );
}
