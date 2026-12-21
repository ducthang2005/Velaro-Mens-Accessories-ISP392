import HeroSection from "../../components/home/HeroSection";
import BenefitsStrip from "../../components/home/BenefitsStrip";
import CampaignBannerSection from "../../components/home/CampaignBannerSection";
import CategorySection from "../../components/home/CategorySection";
import CraftsmanshipShowcase from "../../components/home/CraftsmanshipShowcase";
import ComboSection from "../../components/home/ComboSection";
import ProductList from "../../components/home/FeaturedProduct";
import BrandStory from '../../components/home/BrandStory';
import ContactSection from '../../components/home/ContactSection';

import { lazy, Suspense, useEffect, useRef } from "react";
import useHomeScrollReveal from "../../hooks/useHomeScrollReveal";
import { useLocation } from "react-router-dom";
import { useSystemSettings } from "../../context/SystemSettingsContext";

const AiChatBox = lazy(() => import("../../components/ai/AiChatBox"));

export default function HomePage() {
  const location = useLocation();
  const scrollRoot = useRef(null);
  const { settings } = useSystemSettings();
  useHomeScrollReveal(scrollRoot);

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
    <div ref={scrollRoot} className="home-scroll-root">
      <HeroSection />
      <BenefitsStrip />
      <CampaignBannerSection />
      <ProductList />

      <div className="space-y-12 sm:space-y-16 lg:space-y-24 bg-primary py-10 sm:py-16 lg:py-20">
        <div className="px-4 sm:px-6 md:px-12 lg:px-20">
          <CategorySection />
        </div>

        {/* Compact interactive craftsmanship showcase */}
        <CraftsmanshipShowcase />

        <div className="px-4 sm:px-6 md:px-12 lg:px-20">
          <ComboSection />
        </div>

        <div className="px-4 sm:px-6 md:px-12 lg:px-20">
          <BrandStory />
        </div>

        <div className="px-4 sm:px-6 md:px-12 lg:px-20">
          <ContactSection />
        </div>
      </div>
      {settings.aiChatboxEnabled && (
        <Suspense fallback={null}>
          <AiChatBox />
        </Suspense>
      )}
    </div>
  );
}
