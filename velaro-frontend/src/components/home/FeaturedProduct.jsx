import { useEffect, useState } from "react";
import productService from "../../services/productService";
import { Link } from "react-router-dom";

export default function FeaturedProduct() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await productService.getAll();

                console.log(response.data);

                setProducts(response.data);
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
        <section className="py-24 bg-neutral-900 text-white">
            <div className="max-w-[1440px] mx-auto px-10">

                <div className="flex justify-between items-end mb-20">
                    <div className="space-y-4">
                        <p className="text-4xl font-display uppercase tracking-wider mb-8 leading-tight">
                            Bộ sưu tập
                        </p>
                        <h3 className="text-3xl font-display tracking-wider mb-8 leading-tight">
                            Sản phẩm tiêu biểu
                        </h3>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-16">
                    {products.slice(0, 4).map((product) => (
                        <Link
                            key={product.productId}
                            to={`/products/${product.productId}`}
                            className="group cursor-pointer"
                        >
                            <div className="relative aspect-[3/4] overflow-hidden bg-neutral-200 mb-8 shadow-sm">
                                <img
                                    src={product.imageUrl}
                                    alt={product.productName}
                                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                                />

                                {/* Overlay */}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500" />

                                {/* Text hiện khi hover */}
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                                    <span className="px-4 py-2 border border-white text-white uppercase tracking-widest text-sm">
                                        Xem chi tiết
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2 text-center md:text-left">
                                <p className="text-secondary font-semibold">
                                    {product.minPrice?.toLocaleString("vi-VN")}₫
                                </p>
                                <h4 className="text-[20px] uppercase tracking-[0.2em] font-medium">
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