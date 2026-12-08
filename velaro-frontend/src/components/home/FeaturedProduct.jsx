import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import productService from "../../services/productService";
import { PATHS } from "../../constants/paths";

const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price || 0);

export default function FeaturedProduct() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await productService.getAll();
                const activeProducts = (data || [])
                    .filter((product) => product.status === "active")
                    .sort((a, b) => (b.productId || 0) - (a.productId || 0));
                setProducts(activeProducts.slice(0, 3));
            } catch (error) {
                console.error("Lỗi lấy sản phẩm nổi bật:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <section
            id="featured-products"
            className="bg-[#fbf9f5] px-4 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16 text-[#232629] dark:bg-[#161513] dark:text-[#f5f0e8] transition-colors"
        >
            <div className="mx-auto max-w-[1400px]">
                {/* Header */}
                <div data-scroll-reveal="0" className="mb-8 sm:mb-10 flex items-end justify-between gap-6 border-b border-[#ded8ce]/80 pb-5 dark:border-white/10">
                    <div>
                        <div className="inline-flex items-center gap-2 mb-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#a77d45]"></span>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#a77d45]">
                                Dấu ấn cá nhân
                            </p>
                        </div>
                        <h2 className="font-luxury text-3xl sm:text-4xl lg:text-[46px] leading-[1.1] text-textPrimary font-medium">
                            Hoàn thiện phong cách của bạn
                        </h2>
                    </div>
                    <Link
                        to={PATHS.PRODUCTS}
                        className="group hidden sm:inline-flex items-center gap-2 border-b border-[#a77d45] pb-1.5 text-xs font-bold uppercase tracking-[0.12em] text-textPrimary hover:text-[#a77d45] transition-colors"
                    >
                        <span>Xem tất cả</span>
                        <ArrowRight className="h-4 w-4 text-[#a77d45] transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                {/* Product Grid */}
                {loading ? (
                    <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="aspect-[4/4.2] rounded-3xl animate-pulse bg-[#e8e0d5] dark:bg-white/10" />
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="rounded-3xl border border-[#ded8ce] px-6 py-16 text-center text-sm text-textSecondary dark:border-white/10">
                        Chưa có sản phẩm nổi bật.
                    </div>
                ) : (
                    <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {products.map((product, index) => (
                            <Link
                                data-scroll-reveal={index + 1}
                                key={product.productId}
                                to={PATHS.PRODUCT_DETAIL(product)}
                                className="group relative flex flex-col rounded-3xl border border-[#ded8ce]/80 bg-white p-3.5 sm:p-4 shadow-sm hover:shadow-xl hover:border-[#a77d45]/50 transition-all duration-500 dark:border-white/10 dark:bg-[#1e1c19]"
                            >
                                {/* Image Container */}
                                <div className="relative aspect-[4/3.8] w-full overflow-hidden rounded-2xl bg-[#f4efe7] dark:bg-[#151412]">
                                    <img
                                        src={product.imageUrl}
                                        alt={product.productName}
                                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                    />
                                    {/* Top badges */}
                                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/90 dark:bg-black/80 backdrop-blur-md text-[#a77d45] border border-[#a77d45]/20 shadow-sm">
                                        <Sparkles size={11} />
                                        <span>Tuyển chọn</span>
                                    </div>
                                    <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md text-textPrimary opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                                        <ArrowRight className="h-4 w-4 text-[#a77d45]" />
                                    </div>
                                </div>

                                {/* Content Below Image */}
                                <div className="px-2 pt-4 pb-1.5 flex flex-col justify-between flex-1">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#a77d45]">
                                            {product.brandName || "Velaro"}
                                        </p>
                                        <h3 className="font-luxury text-xl sm:text-2xl font-medium text-textPrimary group-hover:text-[#a77d45] transition-colors line-clamp-1 mt-1">
                                            {product.productName}
                                        </h3>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-[#ded8ce]/60 dark:border-white/10 flex items-center justify-between">
                                        <div>
                                            <span className="text-[11px] text-textMuted uppercase tracking-wider block">Giá từ</span>
                                            <span className="font-bold text-base sm:text-lg text-textPrimary group-hover:text-[#a77d45] transition-colors">
                                                {formatPrice(product.minPrice)}
                                            </span>
                                        </div>
                                        <span className="text-xs font-semibold text-[#a77d45] group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                            Chi tiết <ArrowRight size={13} />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Mobile View All Link */}
                <div className="mt-8 text-center sm:hidden">
                    <Link
                        to={PATHS.PRODUCTS}
                        className="inline-flex items-center gap-2 border-b border-[#a77d45] pb-1 text-xs font-bold uppercase tracking-[0.12em] text-textPrimary"
                    >
                        <span>Xem tất cả sản phẩm</span>
                        <ArrowRight className="h-4 w-4 text-[#a77d45]" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
