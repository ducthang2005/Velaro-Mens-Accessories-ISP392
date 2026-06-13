import HeroSection from "../../components/home/HeroSection";
import CategorySection from "../../components/home/CategorySection";
import ProductList from "../../components/home/FeaturedProduct";

export default function HomePage() {
  const userRole = localStorage.getItem("role");

  return (
    <div className="bg-surface text-on-surface font-body selection:bg-secondary transition-colors duration-700">

      {/* 1. Hero Section */}
      <div className="relative h-screen w-full">
        <HeroSection />
      </div>

      <main className="px-6 md:px-20 space-y-40 py-24">

        {/* 2. Collections Section - Layout bất đối xứng */}
        <section className="max-w-[1600px] mx-auto">
          <div className="grid md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-4">
              <h2 className="text-5xl font-display uppercase tracking-tight mb-8">Crafted <br />for life.</h2>
              <p className="opacity-60 leading-relaxed max-w-xs mb-8">Discover a curated selection of refined accessories designed for the modern individual.</p>
              <button className="border border-on-surface px-8 py-3 text-xs uppercase tracking-[0.2em] hover:bg-on-surface hover:text-surface transition-all">Explore All</button>
            </div>
            <div className="md:col-span-8">
              <CategorySection />
            </div>
          </div>
        </section>

        {/* 3. Featured Products - Tăng khoảng cách */}
        <section className="border-t border-outline/10 pt-32">
          <div className="text-center mb-20">
            <p className="text-secondary uppercase tracking-[0.4em] text-xs mb-4">Latest Drops</p>
            <h2 className="text-4xl font-display uppercase tracking-widest">Iconic Essentials</h2>
          </div>
          <ProductList />
        </section>

      </main>


      {/* Footer Sang trọng */}
      <footer className="py-24 border-t border-outline/10 bg-[#0a0a0a] text-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-display uppercase tracking-[0.3em] mb-6">Velaro</h3>
            <p className="text-sm opacity-50 leading-relaxed max-w-xs">
              Defining the new standard of men's accessories. Crafted for those who appreciate the details.
            </p>
          </div>

          <div>
            <h4 className="font-bold uppercase text-[11px] tracking-[0.2em] mb-6 opacity-60">Navigate</h4>
            <ul className="text-sm space-y-4 opacity-80 font-light">
              <li className="hover:text-secondary transition cursor-pointer">Shop All</li>
              <li className="hover:text-secondary transition cursor-pointer">Our Story</li>
              <li className="hover:text-secondary transition cursor-pointer">Journal</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold uppercase text-[11px] tracking-[0.2em] mb-6 opacity-60">Newsletter</h4>
            <input
              type="email"
              placeholder="Email address"
              className="bg-transparent border-b border-white/20 w-full pb-2 text-sm focus:outline-none focus:border-secondary transition placeholder:text-white/20"
            />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/10 flex justify-between items-center text-[10px] uppercase tracking-[0.2em] opacity-30">
          <p>© 2026 VELARO. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Instagram</span>
            <span>Twitter</span>
          </div>
        </div>
      </footer>
    </div >
  );
}