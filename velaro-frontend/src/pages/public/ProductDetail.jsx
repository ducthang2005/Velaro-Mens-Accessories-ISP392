import { useEffect, useState } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, RotateCcw, ShieldCheck, Truck, Zap } from "lucide-react";
import cartService from "../../services/cartService";
import productService from "../../services/productService";
import searchService from "../../services/searchService";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import VelaroLoader from "../../components/common/VelaroLoader";
import ProductReviewSection from "../../components/product/ProductReviewSection";
import ProductRecommendationSection from "../../components/product/ProductRecommendationSection";
import ImageZoomModal from "../../components/common/ImageZoomModal";
import { PATHS } from "../../constants/paths";
import { ROUTES } from "../../constants/routes";
import { extractIdFromSlug, getProductDetailUrl } from "../../utils/slugify";
import {
    saveViewedProduct,
    getStoredViewedProducts,
    clearStoredViewedProducts,
} from "../../hooks/useSearchDropdown";
import {
    getAvailableStock,
    getOptionStock,
    getStockStatusMeta,
} from "../../utils/stockDisplay";

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export default function ProductDetail() {
    const { id: rawId } = useParams();
    const id = extractIdFromSlug(rawId);
    const [product, setProduct] = useState(null);
    const [variants, setVariants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [mainImage, setMainImage] = useState(null);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [isZoomOpen, setIsZoomOpen] = useState(false);
    const [isDescExpanded, setIsDescExpanded] = useState(false);
    const [buyingNow, setBuyingNow] = useState(false);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [viewedProducts, setViewedProducts] = useState([]);

    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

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
                const [prodData, variantData] = await Promise.all([
                    productService.getById(id),
                    productService.getVariants(id),
                ]);

                setProduct(prodData);
                setVariants(variantData || []);
                setMainImage(
                    prodData.imageUrl ||
                    (prodData.images && prodData.images[0]) ||
                    "/assets/images/product1.jpg"
                );

                // Lưu vào lịch sử sản phẩm vừa xem cho Smart Search & đề xuất gần đây
                const productId = prodData.productId || prodData.id;
                const thumbUrl =
                    prodData.imageUrl || (prodData.images && prodData.images[0]) || null;
                const computedTotalStock = (variantData || []).reduce(
                    (sum, v) => sum + (v.stockQuantity || 0),
                    0
                );
                const computedMinPrice =
                    prodData.minPrice ??
                    (variantData && variantData.length > 0
                        ? Math.min(...variantData.map((v) => Number(v.price) || 0))
                        : 0);

                saveViewedProduct({
                    id: productId,
                    productId,
                    productName: prodData.productName,
                    minPrice: computedMinPrice,
                    thumbnailUrl: thumbUrl,
                    imageUrl: thumbUrl,
                    categoryName: prodData.categoryName || null,
                    brandName: prodData.brandName || null,
                    status: prodData.status || "active",
                    totalStock: prodData.totalStock ?? computedTotalStock,
                    averageRating: prodData.averageRating ?? 0,
                    reviewCount: prodData.reviewCount ?? 0,
                });

                setViewedProducts(
                    getStoredViewedProducts()
                        .filter((item) => Number(item.id ?? item.productId) !== Number(productId))
                        .slice(0, 4)
                );

                // Tải sản phẩm liên quan (cùng danh mục/thương hiệu)
                searchService
                    .getRecommendations({ productId, limit: 4 })
                    .then((recs) => setRelatedProducts(recs || []))
                    .catch(() => setRelatedProducts([]));

                // Tự động chuẩn hóa URL hiển thị trên thanh địa chỉ nếu người dùng vào từ link cũ /products/72
                const canonicalPath = getProductDetailUrl(prodData);
                if (window.location.pathname !== canonicalPath) {
                    window.history.replaceState(null, "", canonicalPath + window.location.search);
                }
            } catch (err) {
                console.error("Lỗi tải thông tin sản phẩm:", err);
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

    const availableStock = getAvailableStock(
        variants,
        selectedColor,
        selectedSize,
        product?.totalStock
    );
    const stockMeta = getStockStatusMeta(availableStock);
    const isOutOfStock = selectedVariant
        ? (Number(selectedVariant.stockQuantity) || 0) <= 0
        : availableStock <= 0;

    useEffect(() => {
        if (availableStock > 0) {
            setQuantity((q) => Math.max(1, Math.min(q, availableStock)));
        }
    }, [availableStock]);

    const priceDisplay = () => {
        if (selectedVariant) return formatVND(selectedVariant.price);
        if (variants.length === 0) return "Liên hệ";
        const prices = variants.map(v => v.price);
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        return min === max ? formatVND(min) : `${formatVND(min)} - ${formatVND(max)}`;
    };

    const validateAndAddSelectedVariant = async () => {
        if (colors.length > 0 && !selectedColor) {
            toast.warning("Vui lòng chọn màu");
            return false;
        }

        if (sizes.length > 0 && !selectedSize) {
            toast.warning("Vui lòng chọn kích thước");
            return false;
        }

        if (!selectedVariant) {
            toast.error("Phiên bản này hiện chưa có sẵn");
            return false;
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
            return true;
        } catch (err) {
            console.error("Lỗi thêm vào giỏ:", err);
            toast.error("Không thể thêm vào giỏ hàng");
            return false;
        }
    };

    const handleAddToCart = async () => {
        const added = await validateAndAddSelectedVariant();
        if (added) {
            toast.success("Đã thêm vào giỏ hàng!");
        }
    };

    const handleClearViewed = () => {
        clearStoredViewedProducts();
        setViewedProducts([]);
    };

    const handleBuyNow = async () => {
        if (buyingNow || isOutOfStock) return;
        setBuyingNow(true);
        try {
            const added = await validateAndAddSelectedVariant();
            if (!added) return;

            if (localStorage.getItem("token")) {
                navigate(ROUTES.CHECKOUT);
            } else {
                toast.info("Vui lòng đăng nhập để tiến hành thanh toán.");
                navigate(ROUTES.LOGIN, { state: { from: ROUTES.CHECKOUT } });
            }
        } finally {
            setBuyingNow(false);
        }
    };

    if (loading) {
        return <VelaroLoader label="Đang tải thông tin sản phẩm..." minHeight="min-h-[75vh]" />;
    }

    if (error || !product) {
        return (
            <div className="bg-primary min-h-screen flex flex-col items-center justify-center gap-4 text-textSecondary">
                <p>{error || "Không tìm thấy sản phẩm"}</p>
                <Link to="/products" className="text-accentGold underline text-sm">
                    Quay lại danh sách sản phẩm
                </Link>
            </div>
        );
    }

    const gallery = [
        product.imageUrl,
        ...(product.images || []),
        ...variants.map(v => v.imageUrl).filter(Boolean)
    ].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);

    return (
        <div className="bg-primary text-textPrimary font-body min-h-screen selection:bg-accentGold selection:text-black">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-4 sm:py-6 md:py-8">

                {/* Breadcrumb gọn gàng */}
                <div className="text-xs font-light text-textSecondary mb-6 flex items-center gap-2 flex-wrap">
                    <Link to="/" className="hover:text-textPrimary transition">Trang chủ</Link>
                    <span>/</span>
                    <Link to="/products" className="hover:text-textPrimary transition">Sản phẩm</Link>
                    <span>/</span>
                    <Link to={PATHS.CATEGORY(product.categoryName)} className="hover:text-textPrimary transition">
                        {product.categoryName || "Phụ kiện da"}
                    </Link>
                    <span>/</span>
                    <span className="text-textSecondary/60 line-clamp-1">{product.productName}</span>
                </div>

                {/* 2 Cột: Trái (Thumbnails + Main Image), Phải (Thông tin + Mua hàng) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

                    {/* VÙNG HIỂN THỊ ẢNH (Bên trái - Chiếm 7/12 cột) */}
                    <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">

                        {/* Thumbnails */}
                        {gallery.length > 1 && (
                            <div className="hidden md:flex md:col-span-2 flex-col">
                                <div
                                    className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pl-1 custom-scrollbar overscroll-contain"
                                    style={{ direction: 'rtl' }}
                                >
                                    <div style={{ direction: 'ltr' }} className="flex flex-col gap-3">
                                        {gallery.map((img, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setMainImage(img)}
                                                className={`aspect-square w-full flex-shrink-0 overflow-hidden bg-secondary border transition duration-200 cursor-pointer ${
                                                    mainImage === img ? "border-accentGold shadow-xs" : "border-transparent opacity-50 hover:opacity-100"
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
                            className={`${gallery.length > 1 ? "md:col-span-10" : "md:col-span-12"} relative h-[320px] sm:h-[420px] md:h-[500px] w-full bg-secondary overflow-hidden cursor-zoom-in group rounded-sm`}
                            title="Nhấn để phóng to ảnh"
                        >
                            <span className="absolute top-4 right-4 bg-accentGold text-black font-semibold text-[10px] tracking-widest uppercase px-2 py-0.5 z-10 shadow-md">
                                MỚI
                            </span>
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

                        {/* Thumbnails cuộn ngang trên Mobile (< md) */}
                        {gallery.length > 1 && (
                            <div className="flex md:hidden gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                                {gallery.map((img, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setMainImage(img)}
                                        className={`h-16 w-16 shrink-0 overflow-hidden bg-secondary border rounded-sm transition duration-200 cursor-pointer ${
                                            mainImage === img ? "border-accentGold shadow-xs" : "border-borderColor opacity-60 hover:opacity-100"
                                        }`}
                                    >
                                        <img src={img} alt={`${product.productName}-thumb-${i}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* VÙNG THÔNG TIN SẢN PHẨM & MUA HÀNG (Bên phải - Chiếm 5/12 cột) - KHÔNG BỊ TRÓI BUỘC TRONG THANH CUỘN */}
                    <div className="lg:col-span-5 flex flex-col justify-start">
                        
                        {/* Thương hiệu */}
                        <p className="text-textSecondary uppercase tracking-[0.2em] text-[11px] font-semibold mb-1">
                            {product.brandName || "VELARO ACCESSORIES"}
                        </p>

                        {/* Tên sản phẩm */}
                        <h1 className="text-2xl md:text-3xl font-luxury tracking-wide uppercase text-textPrimary mb-3 leading-snug">
                            {product.productName}
                        </h1>

                        {/* Giá tiền & Tình trạng & Đánh giá */}
                        <div className="flex items-center justify-between flex-wrap gap-2 pb-3.5 border-b border-borderColor">
                            <div className="flex items-baseline gap-3">
                                <span className="text-2xl md:text-[28px] font-bold text-[#cca43b] tracking-tight whitespace-nowrap">
                                    {priceDisplay()}
                                </span>
                                {stockMeta.state === "in" && (
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#2f9e44] dark:text-[#4cd964] bg-[#4cd964]/10 px-2.5 py-0.5 rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#4cd964]"></span>
                                        {stockMeta.badgeText}
                                    </span>
                                )}
                                {stockMeta.state === "low" && (
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400 bg-amber-500/15 px-2.5 py-0.5 rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                        {stockMeta.badgeText}
                                    </span>
                                )}
                                {stockMeta.state === "out" && (
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-red-500 bg-red-500/10 px-2.5 py-0.5 rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                        {stockMeta.badgeText}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-1 text-xs">
                                <div className="text-[#cca43b] text-base flex">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span key={star}>
                                            {star <= Math.round(avgRating || 0) ? "★" : "☆"}
                                        </span>
                                    ))}
                                </div>
                                <span className="text-textSecondary font-medium ml-1">
                                    ({reviewCount || 0})
                                </span>
                            </div>
                        </div>

                        {/* MÀU SẮC (Hiển thị ngay trên tầm mắt, không bị che khuất) */}
                        {colors.length > 0 && (
                            <div className="mt-4">
                                <p className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">
                                    Màu sắc: <span className="text-textPrimary font-bold normal-case ml-1">{selectedColor || "Chưa chọn"}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((color) => {
                                        const optionStock = getOptionStock(variants, "color", color, selectedSize);
                                        const isOptionOut = optionStock <= 0;
                                        return (
                                            <button
                                                key={color}
                                                type="button"
                                                onClick={() => handleSelectColor(color)}
                                                title={isOptionOut ? `${color} (Hết hàng)` : color}
                                                className={`px-3.5 py-1.5 border text-xs tracking-wider transition rounded-sm uppercase min-w-[56px] text-center font-medium cursor-pointer ${
                                                    selectedColor === color
                                                        ? "border-accentGold text-accentGold bg-accentGold/10 shadow-xs"
                                                        : "border-borderColor text-textSecondary hover:border-textSecondary bg-secondary"
                                                } ${isOptionOut ? "opacity-45 line-through" : ""}`}
                                            >
                                                {color}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* KÍCH THƯỚC (Hiển thị ngay dưới màu sắc, không bị cuộn) */}
                        {sizes.length > 0 && (
                            <div className="mt-4">
                                <p className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">
                                    Kích thước: <span className="text-textPrimary font-bold normal-case ml-1">{selectedSize || "Chưa chọn"}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {sizes.map((size) => {
                                        const optionStock = getOptionStock(variants, "size", size, selectedColor);
                                        const isOptionOut = optionStock <= 0;
                                        return (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => handleSelectSize(size)}
                                                title={isOptionOut ? `${size} (Hết hàng)` : size}
                                                className={`px-3.5 py-1.5 border text-xs tracking-wide text-center transition rounded-sm min-w-[64px] max-w-[200px] truncate font-medium cursor-pointer ${
                                                    selectedSize === size
                                                        ? "border-accentGold text-accentGold bg-accentGold/10 shadow-xs"
                                                        : "border-borderColor text-textSecondary hover:border-textSecondary bg-secondary"
                                                } ${isOptionOut ? "opacity-45 line-through" : ""}`}
                                            >
                                                {size}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* SỐ LƯỢNG, THÊM VÀO GIỎ HÀNG & MUA NGAY */}
                        <div className="mt-5 flex flex-wrap sm:flex-nowrap items-center gap-2">
                            <div className="flex items-center border border-borderColor rounded-sm bg-secondary h-11 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    className="w-8 h-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-base"
                                    aria-label="Giảm số lượng"
                                >
                                    −
                                </button>
                                <span className="w-8 text-center text-xs font-semibold text-textPrimary">{quantity}</span>
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => (availableStock > 0 && q >= availableStock) ? availableStock : q + 1)}
                                    disabled={isOutOfStock || (availableStock > 0 && quantity >= availableStock)}
                                    className="w-8 h-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary disabled:opacity-40 disabled:cursor-not-allowed transition text-base"
                                    aria-label="Tăng số lượng"
                                >
                                    +
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={handleAddToCart}
                                disabled={isOutOfStock || buyingNow}
                                className={`flex-1 min-w-fit h-11 px-3.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.06em] whitespace-nowrap flex items-center justify-center gap-1.5 rounded-sm border transition-all duration-300 ${
                                    isOutOfStock || buyingNow
                                        ? "bg-tertiary border-borderColor text-textMuted cursor-not-allowed"
                                        : "bg-secondary border-accentGold/60 text-textPrimary hover:border-accentGold hover:bg-accentGold/10 cursor-pointer"
                                }`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4 shrink-0">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                                </svg>
                                <span>{isOutOfStock ? "Hết hàng" : "Thêm vào giỏ hàng"}</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleBuyNow}
                                disabled={isOutOfStock || buyingNow}
                                className={`shrink-0 h-11 px-5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] whitespace-nowrap flex items-center justify-center gap-1.5 rounded-sm transition-all duration-300 shadow-sm ${
                                    isOutOfStock || buyingNow
                                        ? "bg-tertiary text-textMuted cursor-not-allowed"
                                        : "bg-accentGold hover:bg-accentHover text-black hover:shadow-md cursor-pointer"
                                }`}
                            >
                                <Zap className="w-4 h-4 shrink-0" />
                                <span>{isOutOfStock ? "Hết hàng" : (buyingNow ? "Đang xử lý..." : "Mua ngay")}</span>
                            </button>
                        </div>

                        {stockMeta.detailText && (
                            <p
                                className={`mt-2 text-xs font-medium ${
                                    stockMeta.state === "out"
                                        ? "text-red-500"
                                        : stockMeta.state === "low"
                                        ? "text-amber-600 dark:text-amber-400"
                                        : "text-textSecondary"
                                }`}
                            >
                                {stockMeta.detailText}
                            </p>
                        )}

                        {/* MÔ TẢ SẢN PHẨM (Đặt bên dưới nút mua, có nút Xem thêm/Thu gọn) */}
                        <div className="mt-5 pt-4 border-t border-borderColor">
                            <div className="flex items-center justify-between mb-1.5">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#cca43b]">Mô tả sản phẩm</p>
                                {product.description && product.description.length > 120 && (
                                    <button
                                        type="button"
                                        onClick={() => setIsDescExpanded(!isDescExpanded)}
                                        className="text-[11px] text-textSecondary hover:text-accentGold font-medium flex items-center gap-0.5 transition-colors cursor-pointer"
                                    >
                                        {isDescExpanded ? "Thu gọn" : "Xem thêm"}
                                        {isDescExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                    </button>
                                )}
                            </div>
                            <p className={`text-xs text-textSecondary leading-relaxed transition-all duration-300 ${!isDescExpanded ? "line-clamp-3" : ""}`}>
                                {product.description || "Sản phẩm phụ kiện nam cao cấp Velaro được chế tác từ chất liệu thượng hạng, mang phong cách sang trọng và lịch lãm cho quý ông."}
                            </p>
                        </div>

                        {/* CAM KẾT DỊCH VỤ VELARO */}
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-2 py-3 px-3 rounded-sm bg-secondary/50 border border-borderColor text-[11px] text-textSecondary">
                            <div className="flex items-center gap-1.5">
                                <Truck className="w-3.5 h-3.5 text-accentGold shrink-0" />
                                <span>Giao toàn quốc</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <RotateCcw className="w-3.5 h-3.5 text-accentGold shrink-0" />
                                <span>Đổi trả 7 ngày</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 text-accentGold shrink-0" />
                                <span>100% Chính hãng</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sản phẩm liên quan */}
                <ProductRecommendationSection
                    title="Sản phẩm liên quan"
                    subtitle="Gợi ý cùng danh mục và thương hiệu dành cho bạn"
                    products={relatedProducts}
                />

                {/* Sản phẩm vừa xem gần đây */}
                <ProductRecommendationSection
                    title="Sản phẩm vừa xem gần đây"
                    products={viewedProducts}
                    onClearHistory={handleClearViewed}
                />

                {/* Phần Đánh Giá Sản Phẩm */}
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
