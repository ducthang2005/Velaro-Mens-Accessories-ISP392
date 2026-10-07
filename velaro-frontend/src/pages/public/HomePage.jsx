import HeroSection from "../../components/home/HeroSection";
import CategorySection from "../../components/home/CategorySection";
import CraftsmanshipShowcase from "../../components/home/CraftsmanshipShowcase";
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

      <main className="space-y-24 py-16">
        <div className="px-6 md:px-20">
          <CategorySection />
        </div>

        {/* Sticky Scroll-driven Craftsmanship Showcase */}
        <CraftsmanshipShowcase />

        <div className="px-6 md:px-20">
          <ComboSection />
        </div>

        <section className="px-6 md:px-20 border-neutral-200">
          <ProductList />
        </section>

        <div className="px-6 md:px-20">
          <BrandStory />
        </div>

        <div className="px-6 md:px-20">
          <ContactSection />
        </div>
      </main>
      <AiChatBox />
    </div>
  );
}