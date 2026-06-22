import HeroSection from "../../components/home/HeroSection";
import CategorySection from "../../components/home/CategorySection";
import ProductList from "../../components/home/FeaturedProduct";
import AiChatBox from "../../components/ai/AiChatBox";
import BrandStory from '../../components/home/BrandStory';
import ContactSection from '../../components/home/ContactSection';

export default function HomePage() {

  const userRole = localStorage.getItem("role");

  return (
    <div>

      {/* 1. Hero Section */}
      <div className="relative h-screen w-full">
        <HeroSection />
      </div>

      <main className="px-6 md:px-20 space-y-32 py-24">

        <div >
          <CategorySection />
        </div>

        <section className="border-neutral-200">
          <ProductList />
        </section>

        <div >
          <BrandStory />
        </div>

        <div >
          <ContactSection />
        </div>

      </main>
      <AiChatBox />
    </div>
  );
}