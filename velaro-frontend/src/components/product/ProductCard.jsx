import { Link } from "react-router-dom";
import { useState } from "react";
import { PATHS } from "../../constants/paths";

export default function ProductCard({ product, onAddToCart }) {
    console.log("ProductCard:", product);
    const [isWishlist, setIsWishlist] = useState(false);

    const avgRating = product?.averageRating || 0;
    const reviewCount = product?.reviewCount || 0;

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
        <div className="group relative flex flex-col justify-between overflow-hidden bg-[#0a0a0a] border border-white/5 transition-all duration-300 h-full text-white rounded-xl">

            {/* Toàn bộ vùng nhấn để xem chi tiết */}
            <Link to={PATHS.PRODUCT_DETAIL(product.productId)} className="flex flex-col flex-1">

                {/* Image Section */}
                <div className="relative aspect-[1/1] w-full overflow-hidden bg-[#121212] rounded-t-xl">
                    <img
                        src={product.imageUrl || "/assets/images/product1.jpg"}
                        alt={product.productName}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {/* Left Status Badge */}
                    <div className="absolute top-4 left-4 flex items-center gap-1.5 drop-shadow-md">
                        <span className={`h-1.5 w-1.5 rounded-full ${product.status === "active" && product.totalStock > 0 ? "bg-[#d4af37]" : "bg-red-500"}`}></span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-black/80">
                            {product.status === "active" ? (product.totalStock > 0 || product.totalStock === undefined ? "Còn hàng" : "Hết hàng") : "Ngừng bán"}
                        </span>
                    </div>

                    {/* Right Tag (NEW) */}
                    <div className="absolute top-4 right-4 bg-[#f1d299] text-black text-[9px] font-extrabold uppercase tracking-[0.2em] px-2.5 py-1 shadow-md">
                        NEW
                    </div>
                </div>

                {/* Info Section*/}
                <div className="p-5 flex flex-col flex-1 bg-black rounded-b-xl">
                    {/* Nhóm thương hiệu & tên sản phẩm */}
                    <div className="space-y-1.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                            {product.brandName || "THE VAULT"} — {product.categoryName || "WATCHES"}
                        </p>
                        <h4 className="text-[18px] font-semibold font-light text-white/90 leading-tight line-clamp-2 h-[2.5em] group-hover:text-[#f1d299] transition-colors duration-300">
                            {product.productName}
                        </h4>

                        <div className="h-5 flex items-center">
                            <div className="flex gap-0.5 items-center tracking-wide">
                                <div className="text-[#f1d299] text-[20px] flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span key={star}>
                                            {star <= Math.round(avgRating) ? "★" : "☆"}
                                        </span>
                                    ))}
                                </div>

                                {reviewCount > 0 && (
                                    <span className="text-white/30 text-[15px] ml-1.5 font-medium">
                                        ({reviewCount})
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Nhóm giá tiền & Nút Trái tim*/}
                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                        <p className="text-[17px] font-bold text-white/90 tracking-wide">
                            {product.minPrice?.toLocaleString("vi-VN")}₫
                        </p>

                        {/* Nút Trái tim tương tác */}
                        <button
                            onClick={handleWishlist}
                            className="text-white/60 hover:text-[#f1d299] transition-colors p-1"
                        >
                            <svg
                                className="w-5 h-5"
                                fill={isWishlist ? "#f1d299" : "none"}
                                stroke={isWishlist ? "#f1d299" : "currentColor"}
                                strokeWidth="1.5"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </Link>
        </div>
    );
}