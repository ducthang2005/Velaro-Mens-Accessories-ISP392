import HeroSection from "../../components/home/HeroSection";
import CategorySection from "../../components/home/CategorySection";
import ProductList from "../../components/home/FeaturedProduct";
import AiChatBox from "../../components/ai/AiChatBox";
import BrandStory from '../../components/home/BrandStory';
import ContactSection from '../../components/home/ContactSection';
import SupportFloatingButton from "../../components/support/SupportFloatingButton";

export default function HomePage() {

  const userRole = localStorage.getItem("role");

  return (
    <div>

      <div className="relative min-h-[100svh] w-full overflow-hidden">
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
      <SupportFloatingButton />
    </div>
  );
}