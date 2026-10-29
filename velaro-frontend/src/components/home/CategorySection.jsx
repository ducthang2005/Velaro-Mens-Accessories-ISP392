import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import walletImg from "../../assets/images/category/wallet.jpg";
import watchImg from "../../assets/images/category/watch.jpg";
import ringImg from "../../assets/images/category/ring.jpg";
import beltImg from "../../assets/images/category/belt.jpg";

const CATEGORIES = [
  { title: "Ví da", description: "Thanh lịch mỗi ngày", image: walletImg },
  { title: "Đồng hồ", description: "Dấu ấn thời gian", image: watchImg },
  { title: "Nhẫn", description: "Điểm nhấn cá tính", image: ringImg },
  { title: "Thắt lưng", description: "Hoàn thiện phong cách", image: beltImg },
];

export default function CategorySection() {
  const navigate = useNavigate();

  const openCategory = (categoryName) => {
    navigate("/products", { state: { filterCategoryName: categoryName } });
  };

  return (
    <section
      data-scroll-stage="categories"
      style={{ "--stage-height": "185vh" }}
      className="mx-auto w-full max-w-[1440px] px-1 sm:px-4"
      aria-labelledby="category-heading"
    >
      <div className="home-sticky-viewport py-4">
        <div data-scroll-reveal="0" className="home-pin-heading mb-8 flex items-end justify-between gap-6 border-b border-[#ded8ce] pb-5 dark:border-white/10">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#a77d45]">Dấu ấn Velaro</p>
            <h2 id="category-heading" className="font-luxury text-4xl leading-none text-textPrimary sm:text-5xl lg:text-[56px]">
              Tinh tế trong từng lựa chọn
            </h2>
          </div>
          <button type="button" onClick={() => navigate("/products")} className="group hidden shrink-0 items-center gap-2 border-b border-[#a77d45] pb-2 text-xs font-semibold text-textPrimary transition-colors hover:text-[#a77d45] sm:flex">
            Khám phá tất cả
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category, index) => (
            <button data-scroll-reveal={index + 1} type="button" key={category.title} onClick={() => openCategory(category.title)} className="group text-left" aria-label={`Xem sản phẩm ${category.title}`}>
              <div className="aspect-[1/1.02] overflow-hidden bg-[#e8e0d4]">
                <img src={category.image} alt={category.title} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
              </div>
              <div className="mt-4 flex items-start justify-between gap-4 px-1">
                <div>
                  <h3 className="font-luxury text-3xl leading-none text-textPrimary">{category.title}</h3>
                  <p className="mt-2 text-sm text-textSecondary">{category.description}</p>
                </div>
                <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-[#a77d45] transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>

        <button type="button" onClick={() => navigate("/products")} className="mt-8 flex items-center gap-2 border-b border-[#a77d45] pb-2 text-xs font-semibold text-textPrimary sm:hidden">
          Khám phá tất cả <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
