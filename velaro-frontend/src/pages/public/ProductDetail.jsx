import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import cartService from "../../services/cartService";
import productService from "../../services/productService";
import { toast } from "react-toastify";
const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export default function ProductDetail() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [variants, setVariants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [mainImage, setMainImage] = useState(null);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        const fetchProductData = async () => {
            setLoading(true);

            try {
                const [product, variants] = await Promise.all([
                    productService.getById(id),
                    productService.getVariants(id),
                ]);

                setProduct(product);
                setVariants(variants || []);
                setMainImage(
                    product.imageUrl ||
                    (product.images && product.images[0]) ||
                    "/assets/images/product1.jpg"
                );
            } catch (error) {
                setError("Không thể tải thông tin sản phẩm");
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
    }, [id]);

    const sizes = [...new Set(variants.map(v => v.size).filter(Boolean))];
    const colors = [...new Set(variants.map(v => v.color).filter(Boolean))];

    const selectedVariant = variants.find(v =>
        (sizes.length === 0 || v.size === selectedSize) &&
        (colors.length === 0 || v.color === selectedColor)
    );

    const priceDisplay = () => {
        if (selectedVariant) return formatVND(selectedVariant.price);
        if (variants.length === 0) return "Liên hệ";
        const prices = variants.map(v => v.price);
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        return min === max ? formatVND(min) : `${formatVND(min)} - ${formatVND(max)}`;
    };

    const handleAddToCart = async () => {
        if (sizes.length > 0 && !selectedSize) {
            toast.warning("Vui lòng chọn size");
            return;
        }

        if (colors.length > 0 && !selectedColor) {
            toast.warning("Vui lòng chọn màu");
            return;
        }

        if (!selectedVariant) {
            toast.error("Sản phẩm này hiện chưa có sẵn");
            return;
        }

        try {
            await cartService.addItem(selectedVariant.variantId, quantity);
            toast.success("Đã thêm vào giỏ hàng!");
        } catch (err) {
            if (err.response?.status === 401) {
                toast.info("Vui lòng đăng nhập để thêm vào giỏ hàng.");
            } else {
                toast.error("Thêm vào giỏ hàng thất bại.");
            }
        }
    };

    if (loading) return <div className="p-20 text-center opacity-40 uppercase tracking-widest text-sm">Loading...</div>;
    if (error) return <div className="p-20 text-center text-red-500">{error}</div>;
    if (!product) return null;

    const gallery = product.images && product.images.length > 0 ? product.images : [mainImage];

    return (
        <div className="bg-white text-gray-900 font-body min-h-screen">
            <div className="max-w-7xl mx-auto px-6 md:px-20 py-12">

                {/* Breadcrumb */}
                <div className="text-xs uppercase tracking-widest opacity-40 mb-8">
                    <Link to="/products" className="hover:text-gray-900">Sản phẩm</Link>
                    <span className="mx-2">/</span>
                    <span>{product.categoryName}</span>
                    <span className="mx-2">/</span>
                    <span className="text-gray-900">{product.productName}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

                    {/* Gallery */}
                    <div>
                        <div className="aspect-[3/4] overflow-hidden bg-white-variant mb-4">
                            <img src={mainImage} alt={product.productName} className="w-full h-full object-cover" />
                        </div>
                        {gallery.length > 1 && (
                            <div className="grid grid-cols-5 gap-2">
                                {gallery.map((img, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setMainImage(img)}
                                        className={`aspect-square overflow-hidden border-2 transition ${mainImage === img ? "border-gray-900" : "border-transparent"
                                            }`}
                                    >
                                        <img src={img} alt={`${product.productName}-${i}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div>
                        <p className="text-gray-900 uppercase tracking-[0.3em] text-xs mb-3">{product.brandName}</p>
                        <h1 className="text-3xl font-display uppercase tracking-wide mb-4">{product.productName}</h1>
                        <p className="text-2xl font-semibold mb-6">{priceDisplay()}</p>

                        {product.description && (
                            <p className="text-sm text-gray-900/70 leading-relaxed mb-8">{product.description}</p>
                        )}

                        {/* Size */}
                        {sizes.length > 0 && (
                            <div className="mb-6">
                                <p className="text-xs uppercase tracking-widest mb-2 opacity-60">Size</p>
                                <div className="flex gap-2">
                                    {sizes.map(size => (
                                        <button
                                            key={size}
                                            onClick={() => setSelectedSize(size)}
                                            className={`px-4 py-2 border text-sm transition ${selectedSize === size
                                                ? "border-gray-900 bg-gray-900 text-white"
                                                : "border-gray-300 hover:border-gray-900"
                                                }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Color */}
                        {colors.length > 0 && (
                            <div className="mb-6">
                                <p className="text-xs uppercase tracking-widest mb-2 opacity-60">Màu sắc</p>
                                <div className="flex gap-2">
                                    {colors.map(color => (
                                        <button
                                            key={color}
                                            onClick={() => setSelectedColor(color)}
                                            className={`px-4 py-2 border text-sm transition ${selectedColor === color
                                                ? "border-gray-900 bg-gray-900 text-white"
                                                : "border-gray-300 hover:border-gray-900"
                                                }`}
                                        >
                                            {color}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quantity */}
                        <div className="mb-8">
                            <p className="text-xs uppercase tracking-widest mb-2 opacity-60">Số lượng</p>
                            <div className="flex items-center border border-gray-300 w-32">
                                <button
                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100"
                                >
                                    −
                                </button>
                                <span className="flex-1 text-center text-sm">{quantity}</span>
                                <button
                                    onClick={() => setQuantity(q => q + 1)}
                                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Add to cart */}
                        <button
                            onClick={handleAddToCart}
                            className="w-full bg-gray-900 text-white text-sm font-bold uppercase tracking-[0.2em] py-4 hover:opacity-90 transition"
                        >
                            Thêm vào giỏ hàng
                        </button>

                        {/* Status */}
                        <p className="mt-4 text-xs uppercase tracking-widest opacity-50">
                            Trạng thái:{" "}
                            <span className={product.status === "active" ? "text-gray-900" : "text-on-surface/40"}>
                                {product.status === "active" ? "Còn hàng" : "Ngừng bán"}
                            </span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}