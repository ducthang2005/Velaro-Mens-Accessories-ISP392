import { useEffect, useState } from "react";
import productService from "../../services/productService";
import { Link } from "react-router-dom";
import { PATHS } from "../../constants/paths";

export default function FeaturedProduct() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const products = await productService.getAll();
                products.sort((a, b) => (b.minPrice || 0) - (a.minPrice || 0));
                setProducts(products);
            } catch (error) {
                console.error("Lỗi lấy sản phẩm:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <section className="text-textPrimary">
            <div className="max-w-[1440px] mx-auto px-10">

            <div className="mb-12">
                <h2 className="text-4xl font-luxury text-textPrimary mb-6 leading-tight tracking-normal">
                    Sản phẩm Tiêu biểu
                </h2>
                <div className="w-24 h-[1px] bg-textPrimary"></div>
            </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-16 ">
                    {products.slice(0, 4).map((product) => (
                        <Link
                            key={product.productId}
                            to={PATHS.PRODUCT_DETAIL(product.productId)}
                            className="group cursor-pointer"
                        >
                            <div className="relative h-[300px] w-full overflow-hidden bg-secondary mb-8 shadow-sm rounded-xl ">
                                <img
                                    src={product.imageUrl}
                                    alt={product.productName}
                                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                                />

                                {/* Overlay */}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500" />
                            </div>

                            <div className="space-y-2 text-center md:text-left">
                                <p className="text-[17px] font-bold text-textPrimary/90 tracking-wide">
                                    {product.minPrice?.toLocaleString("vi-VN")}₫
                                </p>
                                <h4 className="text-[18px] font-semibold font-light text-textPrimary/90 leading-tight tracking-wide line-clamp-2 min-h-[2.4em] group-hover:text-accentGold transition-colors duration-300">
                                    {product.productName}
                                </h4>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}