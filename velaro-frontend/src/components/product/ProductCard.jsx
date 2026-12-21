import { Link } from "react-router-dom";
import { useState } from "react";
import { PATHS } from "../../constants/paths";
import { getStockStatusMeta } from "../../utils/stockDisplay";

export default function ProductCard({ product, onAddToCart }) {
    const [isWishlist, setIsWishlist] = useState(false);

    const avgRating = product?.averageRating || 0;
    const reviewCount = product?.reviewCount || 0;
    const isActiveProduct = product?.status === "active";
    const stockMeta = getStockStatusMeta(product?.totalStock);
    const statusDotClass = !isActiveProduct || stockMeta.state === "out"
        ? "bg-red-500"
        : stockMeta.state === "low"
        ? "bg-amber-500"
        : "bg-accentGold";
    const statusLabel = isActiveProduct ? stockMeta.shortBadgeText : "Ngừng bán";

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onAddToCart(e, product);
    };

    const handleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsWishlist(!isWishlist);
    };

    return (
        <div className="group relative flex flex-col justify-between overflow-hidden bg-secondary border border-borderColor transition-all duration-300 h-full text-textPrimary rounded-xl">

            {/* Toàn bộ vùng nhấn để xem chi tiết */}
            <Link to={PATHS.PRODUCT_DETAIL(product)} className="flex flex-col flex-1">

                {/* Image Section */}
                <div className="relative aspect-[1/1] w-full overflow-hidden bg-tertiary rounded-t-xl">
                    <img
                        src={product.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80"}
                        alt={product.productName}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80";
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {/* Left Status Badge */}
                    <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 flex items-center gap-1 sm:gap-1.5 rounded-full bg-primary/80 px-2 py-0.5 backdrop-blur-sm shadow-sm">
                        <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`}></span>
                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest text-textPrimary">
                            {statusLabel}
                        </span>
                    </div>

                    {/* Right Tag (NEW) */}
                    <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 bg-accentGold text-black text-[8px] sm:text-[9px] font-extrabold uppercase tracking-[0.16em] sm:tracking-[0.2em] px-2 py-0.5 sm:px-2.5 sm:py-1 shadow-md">
                        NEW
                    </div>
                </div>

                {/* Info Section*/}
                <div className="p-3 sm:p-5 flex flex-col flex-1 bg-secondary rounded-b-xl">
                    {/* Nhóm thương hiệu & tên sản phẩm */}
                    <div className="space-y-1 sm:space-y-1.5">
                        <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-textMuted truncate">
                            {product.brandName || "THE VAULT"} — {product.categoryName || "WATCHES"}
                        </p>
                        <h4 className="text-sm sm:text-[17px] font-medium text-textPrimary leading-snug line-clamp-2 min-h-[2.5em] group-hover:text-accentGold transition-colors duration-300">
                            {product.productName}
                        </h4>

                        <div className="h-4 sm:h-5 flex items-center">
                            <div className="flex gap-0.5 items-center tracking-wide">
                                <div className="text-accentGold text-sm sm:text-[18px] flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span key={star}>
                                            {star <= Math.round(avgRating) ? "★" : "☆"}
                                        </span>
                                    ))}
                                </div>

                                {reviewCount > 0 && (
                                    <span className="text-textMuted text-xs sm:text-[14px] ml-1 sm:ml-1.5 font-medium">
                                        ({reviewCount})
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Nhóm giá tiền */}
                    <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-borderColor flex items-center justify-between">
                        <p className="text-sm sm:text-[17px] font-bold text-textPrimary tracking-wide">
                            {product.minPrice?.toLocaleString("vi-VN")}₫
                        </p>
                    </div>
                </div>
            </Link>
        </div>
    );
}