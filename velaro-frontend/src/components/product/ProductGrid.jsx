import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";

export default function ProductGrid({
    products,
    loading,
    onAddToCart,
}) {
    const PRODUCTS_PER_PAGE = 12;
    const [currentPage, setCurrentPage] = useState(1);

    // Khi filter/search/sort thay đổi thì quay về trang đầu tiên.
    useEffect(() => {
        setCurrentPage(1);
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

    const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const visibleProducts = products.slice(
        startIndex,
        startIndex + PRODUCTS_PER_PAGE
    );

    const pageItems = [];
    for (let page = 1; page <= totalPages; page += 1) {
        const isEdgePage = page === 1 || page === totalPages;
        const isNearCurrentPage = Math.abs(page - currentPage) <= 1;

        if (isEdgePage || isNearCurrentPage) {
            pageItems.push(page);
        } else if (pageItems[pageItems.length - 1] !== "ellipsis") {
            pageItems.push("ellipsis");
        }
    }

    const goToPage = (page) => {
        setCurrentPage(Math.min(Math.max(page, 1), totalPages));
    };

    return (
        <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                {visibleProducts.map((product) => (
                    <ProductCard
                        key={product.productId}
                        product={product}
                        onAddToCart={onAddToCart}
                    />
                ))}
            </div>

            {totalPages > 1 && (
                <nav
                    aria-label="Phân trang sản phẩm"
                    className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 border-t border-borderColor pt-6"
                >
                    <p className="text-xs tracking-wide text-textSecondary">
                        Hiển thị {startIndex + 1}–{Math.min(startIndex + PRODUCTS_PER_PAGE, products.length)} trên {products.length} sản phẩm
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                        <button
                            type="button"
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            aria-label="Trang trước"
                            className="h-9 px-3 sm:h-10 sm:px-4 border border-borderColor text-xs uppercase tracking-wider text-textPrimary hover:border-accentGold hover:text-accentGold disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-borderColor disabled:hover:text-textPrimary transition-colors"
                        >
                            Trước
                        </button>

                        {pageItems.map((item, index) =>
                            item === "ellipsis" ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="w-8 text-center text-textSecondary"
                                    aria-hidden="true"
                                >
                                    …
                                </span>
                            ) : (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => goToPage(item)}
                                    aria-label={`Trang ${item}`}
                                    aria-current={currentPage === item ? "page" : undefined}
                                    className={`w-9 h-9 sm:w-10 sm:h-10 border text-xs sm:text-sm transition-colors ${
                                        currentPage === item
                                            ? "bg-accentGold border-accentGold text-white"
                                            : "border-borderColor text-textPrimary hover:border-accentGold hover:text-accentGold"
                                    }`}
                                >
                                    {item}
                                </button>
                            )
                        )}

                        <button
                            type="button"
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            aria-label="Trang sau"
                            className="h-9 px-3 sm:h-10 sm:px-4 border border-borderColor text-xs uppercase tracking-wider text-textPrimary hover:border-accentGold hover:text-accentGold disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-borderColor disabled:hover:text-textPrimary transition-colors"
                        >
                            Sau
                        </button>
                    </div>
                </nav>
            )}
        </>
    );
}
