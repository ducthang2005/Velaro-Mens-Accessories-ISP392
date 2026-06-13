import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import productService from "../../services/productService";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    productService.getAll()
      .then(res => setProducts(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter(p =>
    p.productName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen">

      {/* Header */}
      <div className="border-b border-outline/10 py-20 text-center">
        <p className="text-secondary uppercase tracking-[0.4em] text-xs mb-4">Collection</p>
        <h1 className="text-5xl font-display uppercase tracking-widest mb-10">All Products</h1>

        {/* Search */}
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-transparent border-b border-on-surface/30 px-4 pb-2 text-sm focus:outline-none focus:border-secondary transition w-64 placeholder:text-on-surface/30"
        />
      </div>

      {/* Grid */}
      <main className="max-w-7xl mx-auto px-6 md:px-20 py-20">
        {loading ? (
          <div className="text-center py-20 opacity-40 uppercase tracking-widest text-sm">
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 opacity-40 uppercase tracking-widest text-sm">
            No products found.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-16">
            {filtered.map(p => (
              <div key={p.productId} className="group relative">
                {/* Image */}
                <div className="relative aspect-[3/4] overflow-hidden bg-surface-variant mb-6 shadow-sm">
                  <img
                    src={p.imageUrl || "/assets/images/product1.jpg"}
                    alt={p.productName}
                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                  />
                  <button className="absolute bottom-0 w-full bg-black/80 backdrop-blur-sm py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white opacity-0 translate-y-full group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    Add to Cart
                  </button>
                </div>

                {/* Info */}
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                    {p.brandName}
                  </p>
                  <h4 className="text-xs uppercase tracking-[0.2em] font-medium group-hover:text-secondary transition-colors">
                    {p.productName}
                  </h4>
                  <p className="text-[11px] text-on-surface/60 font-light">
                    {p.categoryName}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

    </div>
  );
}