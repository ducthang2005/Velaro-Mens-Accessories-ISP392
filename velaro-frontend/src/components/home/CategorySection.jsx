export default function CategorySection() {
    const categories = ["Wallets", "Belts", "Watches", "Bags"];

    return (
        <section className="max-w-7xl mx-auto px-6 md:px-16 py-16">

            <h3 className="text-3xl font-display mb-8">
                Categories
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

                {categories.map((item) => (
                    <div
                        key={item}
                        className="group border border-outline bg-surface-container-low p-10 text-center cursor-pointer hover:border-secondary transition"
                    >
                        <p className="uppercase tracking-widest text-sm group-hover:text-secondary">
                            {item}
                        </p>

                        <div className="h-[2px] w-0 group-hover:w-full bg-secondary transition-all mt-4 mx-auto"></div>
                    </div>
                ))}

            </div>
        </section>
    );
}