import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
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
            data-scroll-stage="featured"
            style={{ "--stage-height": "175vh" }}
            className="bg-[#fbf8f2] px-6 py-16 text-[#232629] dark:bg-[#171614] dark:text-[#f5f0e8] md:px-12 lg:px-16"
        >
            <div className="home-sticky-viewport mx-auto max-w-[1440px] py-4">
                <div data-scroll-reveal="0" className="home-pin-heading mb-7 flex items-end justify-between gap-6 border-b border-[#ded8ce]/70 dark:border-white/10">
                    <div>
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.36em] text-[#a77d45]">
                            Dấu ấn cá nhân
                        </p>
                        <h2 className="font-luxury text-[clamp(2rem,3.2vw,3.5rem)] font-medium leading-tight tracking-[-0.025em]">
                            Hoàn thiện phong cách của bạn
                        </h2>
                    </div>
                    <Link to={PATHS.PRODUCTS} className="group hidden items-center gap-3 border-b border-[#b48a52] pb-1 text-sm font-medium sm:flex">
                        Xem tất cả
                        <ArrowRight className="h-4 w-4 text-[#b48a52] transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid gap-4 md:grid-cols-3">
                        {[1, 2, 3].map((item) => <div key={item} className="aspect-[4/3] animate-pulse bg-[#e8e0d5] dark:bg-white/10" />)}
                    </div>
                ) : products.length === 0 ? (
                    <div className="border border-[#ded8ce] px-6 py-16 text-center text-sm text-textSecondary dark:border-white/10">
                        Chưa có sản phẩm nổi bật.
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-3">
                        {products.map((product, index) => (
                            <Link data-scroll-reveal={index + 1} key={product.productId} to={PATHS.PRODUCT_DETAIL(product.productId)} className="group relative min-h-[330px] overflow-hidden bg-[#ddd3c5] md:min-h-[390px]">
                                <img
                                    src={product.imageUrl}
                                    alt={product.productName}
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 translate-y-2 p-6 text-white transition-transform duration-300 group-hover:translate-y-0">
                                    <p className="text-[10px] uppercase tracking-[0.24em] text-white/70">{product.brandName || "Velaro"}</p>
                                    <div className="mt-2 flex items-end justify-between gap-4">
                                        <div>
                                            <h3 className="font-luxury text-2xl leading-tight">{product.productName}</h3>
                                            <p className="mt-2 text-sm font-medium text-[#ead5b8]">{formatPrice(product.minPrice)}</p>
                                        </div>
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/60 opacity-0 transition-all duration-300 group-hover:opacity-100">
                                            <ArrowRight className="h-4 w-4" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                <Link to={PATHS.PRODUCTS} className="mt-7 inline-flex items-center gap-3 border-b border-[#b48a52] pb-1 text-sm font-medium sm:hidden">
                    Xem tất cả <ArrowRight className="h-4 w-4 text-[#b48a52]" />
                </Link>
            </div>
        </section>
    );
}
