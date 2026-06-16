// components/product/ProductCard.jsx

import { Link } from "react-router-dom";

export default function ProductCard({ product, onAddToCart }) {
    return (
        <Link
            to={`/products/${product.productId}`}
            className="group block bg-surface rounded-2xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden"
        >
            {/* Image */}
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-variant">
                <img
                    src={product.imageUrl || "/assets/images/product1.jpg"}
                    alt={product.productName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <span className="absolute top-3 left-3 bg-secondary text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded">
                    {product.categoryName}
                </span>

                <button
                    onClick={(e) => onAddToCart(e, product)}
                    className="absolute bottom-0 left-0 right-0 bg-on-surface/85 backdrop-blur-sm text-surface text-[11px] font-bold uppercase tracking-[0.2em] py-3 flex items-center justify-center gap-2 opacity-0 translate-y-full group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                    </svg>
                    Thêm vào giỏ hàng
                </button>
            </div>

            {/* Info */}
            <div className="p-4 space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                    {product.brandName}
                </p>

                <h4 className="text-sm font-medium leading-snug line-clamp-2 min-h-[2.5em]">
                    {product.productName}
                </h4>

                <div className="flex items-center justify-between pt-2">
                    <span
                        className={`text-[10px] px-2 py-1 rounded font-medium ${product.status === "active"
                                ? "text-secondary bg-secondary/10"
                                : "text-on-surface/40 bg-surface-variant"
                            }`}
                    >
                        {product.status === "active"
                            ? "Còn hàng"
                            : "Ngừng bán"}
                    </span>

                    <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary group-hover:underline">
                        Xem chi tiết
                    </span>
                </div>
            </div>
        </Link>
    );
}