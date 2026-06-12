import HeroSection from "../../components/home/HeroSection";
import CategorySection from "../../components/home/CategorySection";
import ProductList from "../../components/home/ProductList";

export default function HomePage() {
  const role = localStorage.getItem("role");

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body">

      <HeroSection />

      <section className="max-w-7xl mx-auto px-6 md:px-16 py-10">
        <p className="text-sm text-on-surface-variant">
          Current Role:
          <span className="ml-2 font-bold text-primary uppercase">
            {role || "Guest"}
          </span>
        </p>
      </section>

      <CategorySection />

      <ProductList />

      <footer className="bg-primary text-on-primary text-center py-6 mt-20">
        <p className="uppercase tracking-widest text-sm">
          © 2026 VELARO
        </p>
      </footer>

    </div>
  );
}