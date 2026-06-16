// components/product/ProductGrid.jsx
// List UI

// components/product/ProductGrid.jsx

import ProductCard from "./ProductCard";

export default function ProductGrid({
    products,
    loading,
    onAddToCart,
}) {
    if (loading) {
        return (
            <div className="text-center py-20 opacity-40 uppercase tracking-widest text-sm">
                Loading...
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="text-center py-20 opacity-40 uppercase tracking-widest text-sm">
                No products found.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product) => (
                <ProductCard
                    key={product.productId}
                    product={product}
                    onAddToCart={onAddToCart}
                />
            ))}
        </div>
    );
}