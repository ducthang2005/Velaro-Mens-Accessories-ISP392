import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";

export default function ProductGrid({
    products,
    loading,
    onAddToCart,
}) {
    const PRODUCTS_PER_LOAD = 12;
    const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_LOAD);

    // Khi filter/search thay đổi thì reset về 12 sản phẩm
    useEffect(() => {
        setVisibleCount(PRODUCTS_PER_LOAD);
    }, [products]);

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
                Không tìm thấy sản phẩm.
            </div>
        );
    }

    const visibleProducts = products.slice(0, visibleCount);
    const hasMore = visibleCount < products.length;

    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {visibleProducts.map((product) => (
                    <ProductCard
                        key={product.productId}
                        product={product}
                        onAddToCart={onAddToCart}
                    />
                ))}
            </div>

            {hasMore && (
                <div className="flex justify-center mt-10">
                    <button
                        onClick={() =>
                            setVisibleCount((prev) => prev + PRODUCTS_PER_LOAD)
                        }
                        className="px-8 py-3 border border-borderColor text-textPrimary uppercase tracking-[0.2em] text-sm hover:bg-textPrimary hover:text-primary transition-all duration-300"
                    >
                        Xem thêm
                    </button>
                </div>
            )}
        </>
    );
}