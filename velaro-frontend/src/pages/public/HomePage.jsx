import HeroSection from "../../components/home/HeroSection";
import CategorySection from "../../components/home/CategorySection";
import ComboSection from "../../components/home/ComboSection";
import ProductList from "../../components/home/FeaturedProduct";
import AiChatBox from "../../components/ai/AiChatBox";
import BrandStory from '../../components/home/BrandStory';
import ContactSection from '../../components/home/ContactSection';

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function HomePage() {
  const userRole = localStorage.getItem("role");
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.substring(1));
      if (element) {
        // Adding a slight delay to ensure the page has fully rendered
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location]);

  return (
    <div>

      <div className="relative min-h-[100svh] w-full overflow-hidden">
        <HeroSection />
      </div>

      <main className="px-6 md:px-20 space-y-32 py-24">

        <div >
          <CategorySection />
        </div>

        <div>
          <ComboSection />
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