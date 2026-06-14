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
    p.status === "active" &&
    p.productName.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: gọi API thêm vào giỏ hàng với product.productId
    console.log("Thêm vào giỏ:", product.productId);
  };

  return (
    <div className="bg-surface-variant text-on-surface font-body min-h-screen">

      {/* Header */}
      <div className="border-b border-outline/10 py-20 text-center bg-surface">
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {filtered.map(p => (
              <Link
                key={p.productId}
                to={`/products/${p.productId}`}
                className="group block bg-surface rounded-2xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden"
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-variant">
                  <img
                    src={p.imageUrl || "/assets/images/product1.jpg"}
                    alt={p.productName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Category badge */}
                  <span className="absolute top-3 left-3 bg-secondary text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded">
                    {p.categoryName}
                  </span>

                  {/* Add to cart overlay */}
                  <button
                    onClick={e => handleAddToCart(e, p)}
                    className="absolute bottom-0 left-0 right-0 bg-on-surface/85 backdrop-blur-sm text-surface text-[11px] font-bold uppercase tracking-[0.2em] py-3 flex items-center justify-center gap-2 opacity-0 translate-y-full group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Thêm vào giỏ hàng
                  </button>
                </div>

                {/* Info */}
                <div className="p-4 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                    {p.brandName}
                  </p>
                  <h4 className="text-sm font-medium leading-snug line-clamp-2 min-h-[2.5em]">
                    {p.productName}
                  </h4>
                  <div className="flex items-center justify-between pt-2">
                    <span className={`text-[10px] px-2 py-1 rounded font-medium ${
                      p.status === 'active'
                        ? 'text-secondary bg-secondary/10'
                        : 'text-on-surface/40 bg-surface-variant'
                    }`}>
                      {p.status === 'active' ? 'Còn hàng' : 'Ngừng bán'}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary group-hover:underline">
                      Xem chi tiết
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

    </div>
  );
}