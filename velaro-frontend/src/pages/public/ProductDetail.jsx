import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import cartService from "../../services/cartService";
import productService from "../../services/productService";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import ProductReviewSection from "../../components/product/ProductReviewSection";
import { useLocation } from "react-router-dom";
import ImageZoomModal from "../../components/common/ImageZoomModal";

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
    const [isZoomOpen, setIsZoomOpen] = useState(false);

    const { user } = useAuth();
    const location = useLocation();

    const avgRating = product?.averageRating || 0;
    const reviewCount = product?.reviewCount || 0;

    const handleSelectSize = (size) => {
        setSelectedSize(prevSize => prevSize === size ? null : size);
    };
    const handleSelectColor = (color) => {
        setSelectedColor(prevColor => prevColor === color ? null : color);
    };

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

    useEffect(() => {
        if (!loading && location.search.includes("focus=review-form")) {
            const timer = setTimeout(() => {
                const reviewFormElement = document.getElementById("review-form");
                if (reviewFormElement) {
                    reviewFormElement.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }
            }, 400);

            return () => clearTimeout(timer);
        }
    }, [loading, location.search]);

    const sizes = [...new Set(variants.map(v => v.size).filter(Boolean))];
    const colors = [...new Set(variants.map(v => v.color).filter(Boolean))];

    const selectedVariant = variants.find(v =>
        (sizes.length === 0 || v.size === selectedSize) &&
        (colors.length === 0 || v.color === selectedColor)
    );

    const totalStock = variants.reduce((sum, v) => sum + (v.stockQuantity || 0), 0);
    const isOutOfStock = selectedVariant ? selectedVariant.stockQuantity === 0 : totalStock === 0;

    const priceDisplay = () => {
        if (selectedVariant) return formatVND(selectedVariant.price);
        if (variants.length === 0) return "Liên hệ";
        const prices = variants.map(v => v.price);
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        return min === max ? formatVND(min) : `${formatVND(min)} - ${formatVND(max)}`;
    };

    const handleAddToCart = async () => {

        if (colors.length > 0 && !selectedColor) {
            toast.warning("Vui lòng chọn màu");
            return;
        }

        if (sizes.length > 0 && !selectedSize) {
            toast.warning("Vui lòng chọn size");
            return;
        }

        if (!selectedVariant) {
            toast.error("Sản phẩm này hiện chưa có sẵn");
            return;
        }

        try {
            await cartService.addItem(selectedVariant.variantId, quantity, {
                productId: product.productId,
                productName: product.productName,
                imageUrl: mainImage,
                size: selectedVariant.size,
                color: selectedVariant.color,
                price: selectedVariant.price
            });
            toast.success("Đã thêm vào giỏ hàng!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Thêm vào giỏ hàng thất bại.");
        }
    };

    if (loading) return <div className="p-20 text-center text-textPrimary opacity-40 uppercase tracking-widest text-sm bg-primary min-h-screen">Loading...</div>;
    if (error) return <div className="p-20 text-center text-red-500 bg-primary min-h-screen">{error}</div>;
    if (!product) return null;

    const gallery = product.images && product.images.length > 0 ? product.images : [mainImage];

    return (
        <div className="bg-primary text-textPrimary font-body min-h-screen selection:bg-accentGold selection:text-black">
            <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12">

                {/* Breadcrumb */}
                <div className="text-sm font-light text-textSecondary mb-8 flex items-center gap-2">
                    <Link to="/" className="hover:text-textPrimary transition">Trang chủ</Link>
                    <span>/</span>
                    <Link to="/products" className="hover:text-textPrimary transition">Sản phẩm</Link>
                    <span>/</span>
                    <Link to="/products" state={{ filterCategoryName: product.categoryName || "Phụ kiện da" }} className="hover:text-textPrimary transition">
                        {product.categoryName || "Phụ kiện da"}
                    </Link>
                    <span>/</span>
                    <span className="text-gray-400">{product.productName}</span>
                </div>

                {/* 2 Cột lớn: Trái chứa (Thumbnails + Ảnh Main), Phải chứa Thông tin */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

                    {/* VÙNG HIỂN THỊ ẢNH (Bên trái - Chiếm 7/12 cột) */}
                    <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">

                        {/* Cột nhỏ dọc bên trái chứa Ảnh phụ (Thumbnails) */}
                        {gallery.length > 1 && (
                            <div className="hidden md:flex md:col-span-2 flex-col">
                                {/* THÊM CLASS: overscroll-contain để khóa lực cuộn, không cho cuộn lan ra ngoài trang web */}
                                <div
                                    className="flex flex-col gap-3 max-h-[580px] overflow-y-auto pl-1 custom-scrollbar overscroll-contain"
                                    style={{ direction: 'rtl' }}
                                >
                                    {/* Thẻ con giữ hướng chữ/ảnh ltr bình thường */}
                                    <div style={{ direction: 'ltr' }} className="flex flex-col gap-3">
                                        {gallery.map((img, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setMainImage(img)}
                                                className={`aspect-square w-full flex-shrink-0 overflow-hidden bg-secondary border transition duration-200 ${mainImage === img ? "border-borderColor" : "border-transparent opacity-40 hover:opacity-100"
                                                    }`}
                                            >
                                                <img src={img} alt={`${product.productName}-${i}`} className="w-full h-full object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Khung Ảnh Chính */}
                        <div
                            onClick={() => setIsZoomOpen(true)}
                            className={`${gallery.length > 1 ? "md:col-span-10" : "md:col-span-12"} relative md:h-[580px] w-full bg-secondary overflow-hidden cursor-zoom-in group`}
                            title="Click để phóng to ảnh"
                        >
                            <span className="absolute top-4 right-4 bg-accentGold text-black font-semibold text-[10px] tracking-widest uppercase px-2 py-0.5 z-10 shadow-md">MỚI</span>
                            <img
                                src={mainImage}
                                alt={product.productName}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {/* Hover overlay hint */}
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                                <span className="bg-black/80 border border-accentGold/60 text-accentGold text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-2 shadow-xl backdrop-blur-sm transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                    🔍 Nhấn để xem ảnh phóng to
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* VÙNG THÔNG TIN SẢN PHẨM (Chiếm 5/12 cột) */}
                    <div className="lg:col-span-5 h-[580px] flex flex-col justify-between border border-transparent">
                        {/* Khung cuộn chứa nội dung thông tin chi tiết - ĐÃ THÊM class overscroll-contain */}
                        <div className="overflow-y-auto pr-2 custom-scrollbar flex-1 mb-4 overscroll-contain">
                            {/* Thương hiệu */}
                            <p className="text-textSecondary uppercase tracking-[0.2em] text-xs mb-2">
                                {product.brandName || "CHRISTIAN DIOR"}
                            </p>

                            {/* Tên sản phẩm lớn */}
                            <h1 className="text-3xl md:text-4xl lg:text-4xl font-light tracking-wide uppercase text-textPrimary mb-4 leading-tight">
                                {product.productName}
                            </h1>

                            {/* Giá tiền & Trạng thái */}
                            <div className="flex items-center gap-4 mb-2">
                                <span className="text-2xl font-medium text-[#cca43b]">{priceDisplay()}</span>
                                {!isOutOfStock ? (
                                    <span className="flex items-center gap-1.5 text-xs text-[#4cd964] bg-[#4cd964]/10 px-2.5 py-1 rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#4cd964]"></span>
                                        Còn hàng
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1.5 text-xs text-red-500 bg-red-500/10 px-2.5 py-1 rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                        Hết hàng
                                    </span>
                                )}
                            </div>

                            <div className="h-5 flex items-center">
                                <div className="flex gap-0.5 items-center tracking-wide">
                                    <div className="text-[#cca43b] text-[25px] flex gap-0.5">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <span key={star}>
                                                {star <= Math.round(avgRating || 0) ? "★" : "☆"}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Luôn hiển thị số lượng đánh giá, kể cả khi bằng 0 */}
                                    <span className="text-textSecondary/50 text-[15px] ml-1.5 font-medium">
                                        ({reviewCount || 0})
                                    </span>
                                </div>
                            </div>

                            <hr className="border-borderColor mt-6 mb-6" />

                            {/* Mô tả chi tiết */}
                            <div className="mb-8">
                                <p className="text-sm font-semibold text-[#cca43b] mb-3">Mô tả sản phẩm</p>
                                <p className="text-xs md:text-sm text-textPrimary leading-relaxed font-normal">
                                    {product.description || "Ví dài Dior là một món phụ kiện vượt thời gian, được chế tác từ da bê hạt màu đen cao cấp. Thiết kế tối giản nhưng toát lên vẻ sang trọng đặc trưng của nhà mốt Pháp..."}
                                </p>
                            </div>

                            {/* Màu sắc */}
                            {colors.length > 0 && (
                                <div className="mb-6">
                                    <p className="text-sm font-light text-textSecondary mb-2">Màu sắc</p>
                                    <div className="flex flex-wrap gap-2">
                                        {colors.map(color => (
                                            <button
                                                key={color}
                                                onClick={() => handleSelectColor(color)}
                                                className={`px-4 py-2 border text-xs tracking-wider transition uppercase min-w-[60px] text-center ${selectedColor === color
                                                    ? "border-accentGold text-accentGold bg-accentGold/10"
                                                    : "border-borderColor text-textSecondary hover:border-textSecondary bg-secondary"
                                                    }`}
                                            >
                                                {color}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Kích thước */}
                            {sizes.length > 0 && (
                                <div className="mb-6">
                                    <p className="text-sm font-light text-textSecondary mb-2">Kích thước</p>
                                    <div className="flex flex-wrap gap-2">
                                        {sizes.map(size => (
                                            <button
                                                key={size}
                                                onClick={() => handleSelectSize(size)}
                                                className={`px-4 py-3 border text-xs tracking-wide text-center transition min-w-[80px] max-w-[220px] truncate ${selectedSize === size
                                                    ? "border-accentGold text-textPrimary bg-accentGold/10 font-medium"
                                                    : "border-borderColor text-textSecondary hover:border-textSecondary bg-secondary"
                                                    }`}
                                                title={size}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Số lượng */}
                            <div className="mb-4">
                                <p className="text-sm font-light text-textSecondary mb-2">Số lượng</p>
                                <div className="flex items-center border border-borderColor w-32 bg-secondary">
                                    <button
                                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                        className="w-10 h-10 flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-lg"
                                    >
                                        −
                                    </button>
                                    <span className="flex-1 text-center text-sm font-light text-textPrimary">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(q => (selectedVariant && selectedVariant.stockQuantity && q >= selectedVariant.stockQuantity) ? q : q + 1)}
                                        className="w-10 h-10 flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-lg"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Nút thêm vào giỏ hàng lớn màu vàng gold ở dưới cùng */}
                        <div className="mt-4">
                            <button
                                onClick={handleAddToCart}
                                disabled={isOutOfStock}
                                className={`w-full text-xs font-semibold uppercase tracking-[0.2em] py-4 flex items-center justify-center gap-2 transition duration-300 ${
                                    isOutOfStock
                                    ? "bg-tertiary text-textMuted cursor-not-allowed"
                                    : "bg-accentGold hover:bg-accentHover text-black"
                                }`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                                </svg>
                                {isOutOfStock ? "Hết hàng" : "Thêm vào giỏ hàng"}
                            </button>
                        </div>
                    </div>
                </div>

                <ProductReviewSection productId={id} user={user} />
            </div>

            {/* Modal Phóng To Ảnh */}
            <ImageZoomModal
                isOpen={isZoomOpen}
                onClose={() => setIsZoomOpen(false)}
                imageSrc={mainImage}
                gallery={gallery}
                title={product.productName}
            />
        </div>
    );
}