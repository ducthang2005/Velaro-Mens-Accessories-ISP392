export default function FeaturedProduct() {
    const products = [
        { id: 1, name: "Classic Bifold", price: "$120.00", img: "/assets/images/product1.jpg" },
        { id: 2, name: "Luxury Belt", price: "$85.00", img: "/assets/images/product2.jpg" },
        { id: 3, name: "Chronograph", price: "$350.00", img: "/assets/images/product3.jpg" },
        { id: 4, name: "Leather Briefcase", price: "$520.00", img: "/assets/images/product4.jpg" },
    ];

    return (
        <section className="py-20 bg-surface">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header Section */}
                <div className="flex justify-between items-end mb-16">
                    <div>
                        <p className="text-secondary text-sm uppercase tracking-[0.3em] mb-2">Selection</p>
                        <h3 className="text-4xl font-display uppercase tracking-wider">Featured Pieces</h3>
                    </div>
                    <a href="/products" className="hidden md:block text-[10px] uppercase tracking-[0.25em] border-b border-on-surface pb-1 hover:text-secondary hover:border-secondary transition-all">
                        View All
                    </a>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
                    {products.map((product) => (
                        <div key={product.id} className="group relative">
                            {/* Image Container */}
                            <div className="relative aspect-[3/4] overflow-hidden bg-surface-variant mb-6 shadow-sm">
                                <img
                                    src={product.img}
                                    alt={product.name}
                                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                                />
                                {/* Quick Add */}
                                <button className="absolute bottom-0 w-full bg-black/80 backdrop-blur-sm py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white opacity-0 translate-y-full group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                                    Add to Cart
                                </button>
                            </div>

                            {/* Product Info */}
                            <div className="space-y-1">
                                <h4 className="text-xs uppercase tracking-[0.2em] font-medium group-hover:text-secondary transition-colors">
                                    {product.name}
                                </h4>
                                <p className="text-[11px] text-on-surface/60 font-light">
                                    {product.price}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}