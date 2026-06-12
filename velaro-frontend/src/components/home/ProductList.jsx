export default function ProductList() {
    const products = [1, 2, 3, 4];

    return (
        <section className="bg-surface-container-low py-16">

            <div className="max-w-7xl mx-auto px-6 md:px-16">

                <h3 className="text-3xl font-display mb-8">
                    Featured Products
                </h3>

                <div className="grid md:grid-cols-4 gap-6">

                    {products.map((i) => (
                        <div
                            key={i}
                            className="group bg-surface border border-outline p-4 transition hover:-translate-y-2 hover:shadow-xl"
                        >

                            <div className="h-48 bg-surface-container overflow-hidden">
                                <div className="w-full h-full bg-gray-200 group-hover:scale-110 transition duration-500"></div>
                            </div>

                            <h4 className="mt-4 font-semibold group-hover:text-secondary transition">
                                Product {i}
                            </h4>

                            <p className="text-secondary font-bold">
                                $99.99
                            </p>

                        </div>
                    ))}

                </div>
            </div>

        </section>
    );
}