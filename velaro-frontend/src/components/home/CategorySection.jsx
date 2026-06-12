export default function CategorySection() {
    const categories = [
        { name: "Wallets", img: "/assets/images/wallet.jpg" }, // Dùng đường dẫn local
        { name: "Belts", img: "/assets/images/belt.jpg" },
        { name: "Watches", img: "/assets/images/watch.jpg" },
        { name: "Bags", img: "/assets/images/bag.jpg" },
    ];

    return (
        <section className="max-w-7xl mx-auto px-6 py-20">
            <h3 className="text-3xl font-display uppercase tracking-[0.2em] mb-12 text-center md:text-left text-on-surface">
                Collections
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {categories.map((category) => (
                    <div
                        key={category.name}
                        className="group relative aspect-[3/4] overflow-hidden bg-surface-variant cursor-pointer"
                    >
                        {/* Ảnh với hiệu ứng Zoom-in mượt */}
                        <img
                            src={category.img}
                            alt={category.name}
                            className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                        />

                        {/* Overlay để chữ nổi bật */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 transition-opacity duration-300" />

                        {/* Tên danh mục */}
                        <div className="absolute bottom-6 left-6">
                            <h4 className="text-white text-lg font-display uppercase tracking-[0.2em]">
                                {category.name}
                            </h4>
                            <div className="h-px w-8 bg-secondary mt-2 transform transition-all duration-300 group-hover:w-16" />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}