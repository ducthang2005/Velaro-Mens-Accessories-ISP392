import { ArrowRight, Compass } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCategoryUrl } from "../../utils/slugify";
import walletImg from "../../assets/images/category/wallet.webp";
import watchImg from "../../assets/images/category/watch.webp";
import ringImg from "../../assets/images/category/ring.webp";
import beltImg from "../../assets/images/category/belt.webp";

const CATEGORIES = [
  { title: "Ví da", description: "Thanh lịch mỗi ngày", image: walletImg, tag: "Handmade Leather" },
  { title: "Đồng hồ", description: "Dấu ấn thời gian", image: watchImg, tag: "Precision Mechanics" },
  { title: "Nhẫn", description: "Điểm nhấn cá tính", image: ringImg, tag: "Luxury Jewelry" },
  { title: "Thắt lưng", description: "Hoàn thiện phong cách", image: beltImg, tag: "Full-Grain Belt" },
];

export default function CategorySection() {
  const navigate = useNavigate();

  const openCategory = (categoryName) => {
    navigate(getCategoryUrl(categoryName));
  };

  return (
    <section
      className="mx-auto w-full max-w-[1400px] px-0 sm:px-4 lg:px-8 py-2 sm:py-6"
      aria-labelledby="category-heading"
    >
      <div>
        {/* Header */}
        <div data-scroll-reveal="0" className="mb-8 sm:mb-10 flex items-end justify-between gap-6 border-b border-[#ded8ce]/80 pb-5 dark:border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#a77d45]"></span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#a77d45]">
                Dấu ấn Velaro
              </p>
            </div>
            <h2 id="category-heading" className="font-luxury text-3xl sm:text-4xl lg:text-[46px] leading-[1.1] text-textPrimary font-medium">
              Tinh tế trong từng lựa chọn
            </h2>
          </div>
          
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="group hidden sm:inline-flex items-center gap-2 border-b border-[#a77d45] pb-1.5 text-xs font-bold uppercase tracking-[0.12em] text-textPrimary hover:text-[#a77d45] transition-colors cursor-pointer"
          >
            <span>Khám phá tất cả</span>
            <ArrowRight className="h-4 w-4 text-[#a77d45] transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* 4 Category Cards */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
          {CATEGORIES.map((category, index) => (
            <button
              data-scroll-reveal={index + 1}
              type="button"
              key={category.title}
              onClick={() => openCategory(category.title)}
              className="group relative flex flex-col rounded-2xl sm:rounded-3xl border border-[#ded8ce]/80 bg-white p-2.5 sm:p-3.5 shadow-sm hover:shadow-xl hover:border-[#a77d45]/50 transition-all duration-500 dark:border-white/10 dark:bg-[#1e1c19] text-left cursor-pointer"
              aria-label={`Xem sản phẩm ${category.title}`}
            >
              {/* Image Container with Luxury Frame */}
              <div className="relative aspect-[3/3.4] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#f4efe7] dark:bg-[#151412]">
                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                
                {/* Floating Tag */}
                <div className="hidden sm:block absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-black/40 backdrop-blur-md text-white/90 border border-white/20">
                  {category.tag}
                </div>
              </div>

              {/* Title & Description row */}
              <div className="px-1 sm:px-2 pt-2.5 sm:pt-4 pb-1 sm:pb-1.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-luxury text-base sm:text-2xl font-medium text-textPrimary group-hover:text-[#a77d45] transition-colors leading-tight truncate">
                    {category.title}
                  </h3>
                  <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-textSecondary font-normal line-clamp-1">
                    {category.description}
                  </p>
                </div>
                
                {/* Circular Action Button */}
                <div className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[#a77d45]/10 border border-[#a77d45]/25 text-[#a77d45] group-hover:bg-[#a77d45] group-hover:text-white transition-all shadow-sm group-hover:scale-105">
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-8 text-center sm:hidden">
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="inline-flex items-center gap-2 border-b border-[#a77d45] pb-1 text-xs font-bold uppercase tracking-[0.12em] text-textPrimary"
          >
            <span>Khám phá tất cả</span>
            <ArrowRight className="h-4 w-4 text-[#a77d45]" />
          </button>
        </div>
      </div>
    </section>
  );
}
