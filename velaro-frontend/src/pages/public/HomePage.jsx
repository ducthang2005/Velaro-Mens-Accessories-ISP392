import HeroSection from "../../components/home/HeroSection";
import CategorySection from "../../components/home/CategorySection";
import ProductList from "../../components/home/FeaturedProduct";
import AiChatBox from "../../components/ai/AiChatBox";
export default function HomePage() {
  // Lưu ý: Tốt nhất nên lấy user từ Context thay vì localStorage trực tiếp
  const userRole = localStorage.getItem("role");

  return (
    // Dùng bg-neutral-50 cho nền sáng hài hòa
    <div>

      {/* 1. Hero Section */}
      <div className="relative h-screen w-full">
        <HeroSection />
      </div>

      <main className="px-6 md:px-20 space-y-40 py-24">

        {/* 2. Collections Section */}
            <div >
              <CategorySection />
            </div>

        {/* 3. Featured Products */}
        <section className="border-t border-neutral-200 pt-32">
          <ProductList />
        </section>

      </main>
      <AiChatBox />
    </div>
  );
}