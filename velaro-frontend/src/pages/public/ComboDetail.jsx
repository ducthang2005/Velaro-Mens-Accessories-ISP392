import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, ShoppingBag, Truck, Gift, ShieldCheck, Sparkles, Layers, Zap } from "lucide-react";
import comboService from "../../services/comboService";
import productService from "../../services/productService";
import cartService from "../../services/cartService";
import { toast } from "react-toastify";
import VelaroLoader from "../../components/common/VelaroLoader";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../constants/routes";
import ImageZoomModal from "../../components/common/ImageZoomModal";
import ComboCollageImage from "../../components/common/ComboCollageImage";
import ProductReviewSection from "../../components/product/ProductReviewSection";
import { extractIdFromSlug, getComboDetailUrl } from "../../utils/slugify";
import { getStockStatusMeta } from "../../utils/stockDisplay";

const COLLAGE_KEY = "__COLLAGE__";

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

// Trợ thủ phân giải ảnh chi tiết theo loại sản phẩm trong trường hợp sản phẩm DB chưa có ảnh
const getItemImage = (productName = "", categoryName = "") => {
    const text = (String(productName) + " " + String(categoryName)).toLowerCase();
    if (text.includes("kính") || text.includes("aviator") || text.includes("glasses")) {
        return "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("giày") || text.includes("sneaker") || text.includes("oxford") || text.includes("shoe")) {
        return "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("nhẫn") || text.includes("ring")) {
        return "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("túi") || text.includes("crossbody") || text.includes("balo") || text.includes("ba lô") || text.includes("bag")) {
        return "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("đồng hồ") || text.includes("watch") || text.includes("chronograph")) {
        return "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("cà vạt") || text.includes("tie") || text.includes("ghim") || text.includes("cufflinks")) {
        return "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("thắt lưng") || text.includes("dây nịt") || text.includes("belt")) {
        return "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("ví") || text.includes("wallet")) {
        return "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("nước hoa") || text.includes("perfume")) {
        return "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600&auto=format&fit=crop&q=80";
    }
    if (text.includes("dây chuyền") || text.includes("vòng cổ") || text.includes("necklace")) {
        return "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80";
    }
    return "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&auto=format&fit=crop&q=80";
};

export default function ComboDetail() {
    const { id: rawId } = useParams();
    const id = extractIdFromSlug(rawId);
    const navigate = useNavigate();
    const { user } = useAuth();

    const [combo, setCombo] = useState(null);
    const [gallery, setGallery] = useState([]);
    const [collageImages, setCollageImages] = useState([]);
    const [comboItems, setComboItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [mainImage, setMainImage] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [isZoomOpen, setIsZoomOpen] = useState(false);
    const [isDescExpanded, setIsDescExpanded] = useState(false);

    // Mapping from productId to selected variantId
    const [selections, setSelections] = useState({});
    const [addingToCart, setAddingToCart] = useState(false);
    const [buyingNow, setBuyingNow] = useState(false);

    useEffect(() => {
        const fetchComboData = async () => {
            setLoading(true);
            try {
                const comboData = await comboService.getById(id);
                const galleryData = await comboService.getGalleryImages(id);
                const itemsData = await comboService.getComboItems(id);

                setCombo(comboData);

                // Tự động chuẩn hóa URL hiển thị trên thanh địa chỉ nếu người dùng vào từ link cũ /combo/1
                const canonicalPath = getComboDetailUrl(comboData);
                if (window.location.pathname !== canonicalPath) {
                    window.history.replaceState(null, "", canonicalPath + window.location.search);
                }

                // 1. Ảnh bìa cover chính của Combo
                const comboCover = comboData?.imageUrl;

                // 2. Ảnh thư viện riêng của Combo từ bảng ComboImage
                const comboGalleryUrls = (galleryData || []).map((img) => img.imageUrl).filter(Boolean);

                // 3. Ảnh chi tiết từng món đồ trong Combo & tự động chọn biến thể
                const defaultSelections = {};
                const productDetailImages = [];

                const enrichedItems = await Promise.all(
                    (itemsData || []).map(async (item) => {
                        let pImage = item.product?.imageUrl;

                        try {
                            const [variants, prodImages] = await Promise.all([
                                productService.getVariants(item.product.productId),
                                productService.getImages(item.product.productId),
                            ]);

                            // Nếu sản phẩm chưa có ảnh trực tiếp, lấy ảnh từ bảng ProductImage (hỗ trợ cả string URL lẫn object)
                            if (!pImage && prodImages && prodImages.length > 0) {
                                const firstImg =
                                    prodImages.find((img) => typeof img === "object" && img?.isThumbnail) ||
                                    prodImages[0];
                                pImage = typeof firstImg === "string" ? firstImg : firstImg?.imageUrl;
                            }

                            // Tự động kích hoạt biến thể đầu tiên còn hàng
                            const activeVariants = (variants || []).filter((v) => v.status !== "inactive");
                            if (activeVariants.length > 0) {
                                defaultSelections[item.product.productId] = activeVariants[0].variantId;
                            }

                            // Fallback ảnh theo loại sản phẩm nếu DB chưa upload ảnh
                            if (!pImage) {
                                pImage = getItemImage(item.product.productName, item.product.category?.categoryName);
                            }

                            if (pImage) {
                                productDetailImages.push({
                                    url: pImage,
                                    name: item.product.productName,
                                });
                            }

                            return { ...item, variants: variants || [], imageUrl: pImage };
                        } catch (e) {
                            const fallbackImg = getItemImage(item.product.productName);
                            if (fallbackImg) {
                                productDetailImages.push({
                                    url: fallbackImg,
                                    name: item.product.productName,
                                });
                            }
                            return { ...item, variants: [], imageUrl: fallbackImg };
                        }
                    })
                );

                const collageUrls = Array.from(
                    new Set(
                        (enrichedItems.map((i) => i.imageUrl).filter(Boolean).length > 0
                            ? enrichedItems.map((i) => i.imageUrl)
                            : comboData?.itemImages || []
                        ).filter(Boolean)
                    )
                );
                setCollageImages(collageUrls);

                // 4. Tổng hợp danh sách URL ảnh thật cho gallery:
                // Ưu tiên [Ảnh chi tiết từng món trong Combo] -> [Ảnh gallery khác] -> [Ảnh cover nếu không có ảnh món]
                const combinedImages = [];
                const seenUrls = new Set();

                const addImage = (url) => {
                    if (url && !seenUrls.has(url)) {
                        seenUrls.add(url);
                        combinedImages.push(url);
                    }
                };

                productDetailImages.forEach((p) => addImage(p.url));
                comboGalleryUrls.forEach((url) => addImage(url));
                if (combinedImages.length === 0 && comboCover) {
                    addImage(comboCover);
                }

                setGallery(combinedImages);
                setMainImage(
                    collageUrls.length >= 2
                        ? COLLAGE_KEY
                        : combinedImages[0] || comboCover || "/assets/images/placeholder.jpg"
                );

                setSelections(defaultSelections);
                setComboItems(enrichedItems);
            } catch (error) {
                console.error("Lỗi tải thông tin combo:", error);
                setError("Không thể tải thông tin combo");
            } finally {
                setLoading(false);
            }
        };

        fetchComboData();
    }, [id]);

    const handleSelectVariant = (productId, variantId) => {
        setSelections((prev) => ({
            ...prev,
            [productId]: variantId,
        }));
    };

    const addComboSelectionToCart = async () => {
        const unselectedItem = comboItems.find((item) => !selections[item.product.productId]);
        if (unselectedItem) {
            toast.warning(`Vui lòng chọn phân loại cho: ${unselectedItem.product.productName}`);
            return false;
        }

        const selectionDetails = [];
        const comboVariantIds = [];
        comboItems.forEach((item) => {
            const variantId = selections[item.product.productId];
            const variant = item.variants.find((v) => v.variantId === variantId);
            const desc = variant ? [variant.color, variant.size].filter(Boolean).join(" - ") : "Mặc định";
            selectionDetails.push(`${item.product.productName}: ${desc}`);
            if (variant) {
                comboVariantIds.push(variant.variantId);
            }
        });

        const payload = {
            comboId: combo.comboId,
            quantity,
            comboSelections: selectionDetails.join(" | "),
            comboVariantIds,
        };

        await cartService.addItem(payload, quantity, {
            comboId: combo.comboId,
            comboName: combo.comboName,
            price: combo.price,
            imageUrl: mainImage === COLLAGE_KEY ? (collageImages[0] || gallery[0] || combo.imageUrl) : mainImage,
        });

        window.dispatchEvent(new CustomEvent("cart-updated"));
        return true;
    };

    const handleAddToCart = async () => {
        setAddingToCart(true);
        try {
            const added = await addComboSelectionToCart();
            if (added) {
                toast.success("Đã thêm Combo vào giỏ hàng");
            }
        } catch (error) {
            toast.error(error.message || "Thêm vào giỏ hàng thất bại");
        } finally {
            setAddingToCart(false);
        }
    };

    const handleBuyNow = async () => {
        setBuyingNow(true);
        try {
            const added = await addComboSelectionToCart();
            if (!added) return;

            if (localStorage.getItem("token") || user) {
                navigate(ROUTES.CHECKOUT);
            } else {
                toast.info("Vui lòng đăng nhập để tiến hành thanh toán.");
                navigate(ROUTES.LOGIN, { state: { from: ROUTES.CHECKOUT } });
            }
        } catch (error) {
            toast.error(error.message || "Không thể xử lý mua ngay");
        } finally {
            setBuyingNow(false);
        }
    };

    if (loading) {
        return <VelaroLoader label="Đang tải chi tiết combo..." minHeight="min-h-[75vh]" />;
    }

    if (error) {
        return (
            <div className="pt-32 pb-24 text-center text-red-500 bg-primary min-h-screen">
                <p className="text-base font-semibold">{error}</p>
                <Link to="/combos" className="mt-4 inline-block text-xs uppercase tracking-wider text-accentGold underline">
                    Quay lại danh sách combo
                </Link>
            </div>
        );
    }

    if (!combo) return null;

    const discountPercent =
        combo.originalPrice && combo.originalPrice > combo.price
            ? Math.round(((combo.originalPrice - combo.price) / combo.originalPrice) * 100)
            : 0;

    return (
        <div className="bg-primary text-textPrimary font-body min-h-screen pt-[88px] pb-16 selection:bg-accentGold selection:text-black transition-colors duration-300">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Breadcrumb */}
                <div className="text-xs font-light text-textSecondary mb-6 flex items-center gap-1.5 flex-wrap">
                    <Link to="/" className="hover:text-textPrimary transition">Trang chủ</Link>
                    <span>/</span>
                    <Link to="/combos" className="hover:text-textPrimary transition">Combo</Link>
                    <span>/</span>
                    <span className="text-textSecondary/60 line-clamp-1">{combo.comboName}</span>
                </div>

                {/* Khung hiển thị chính: Cột trái (Ảnh) & Cột phải (Mua hàng) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                    
                    {/* CỘT TRÁI: KHUNG ẢNH (Chiếm 7/12 cột, với cột thumbnail chi tiết bên trái) */}
                    <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                        
                        {/* Cột các khung ảnh detail bên tay trái ảnh cover chính */}
                        {(gallery.length > 1 || collageImages.length >= 2) && (
                            <div className="hidden md:flex md:col-span-2 flex-col">
                                <div className="flex flex-col gap-2.5 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
                                    {collageImages.length >= 2 && (
                                        <button
                                            type="button"
                                            onClick={() => setMainImage(COLLAGE_KEY)}
                                            className={`aspect-square w-full rounded-xl overflow-hidden bg-secondary border transition-all duration-200 cursor-pointer ${
                                                mainImage === COLLAGE_KEY
                                                    ? "border-accentGold shadow-sm ring-2 ring-accentGold/60 scale-[1.02]"
                                                    : "border-borderColor/60 opacity-70 hover:opacity-100 hover:border-accentGold/40"
                                            }`}
                                            title="Ảnh ghép toàn bộ sản phẩm trong Combo"
                                        >
                                            <ComboCollageImage
                                                images={collageImages}
                                                showTopScrim={false}
                                                alt="Tổng quan bộ sưu tập"
                                            />
                                        </button>
                                    )}
                                    {gallery.map((img, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setMainImage(img)}
                                            className={`aspect-square w-full rounded-xl overflow-hidden bg-secondary border transition-all duration-200 cursor-pointer ${
                                                mainImage === img
                                                    ? "border-accentGold shadow-sm ring-2 ring-accentGold/60 scale-[1.02]"
                                                    : "border-borderColor/60 opacity-60 hover:opacity-100 hover:border-accentGold/40"
                                            }`}
                                            title={`Ảnh chi tiết món #${i + 1}`}
                                        >
                                            <img src={img} alt={`Detail ${i + 1}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Khung Ảnh Chính */}
                        <div
                            onClick={() => {
                                if (mainImage !== COLLAGE_KEY) {
                                    setIsZoomOpen(true);
                                }
                            }}
                            className={`${gallery.length > 1 || collageImages.length >= 2 ? "md:col-span-10" : "md:col-span-12"} relative h-[380px] sm:h-[440px] md:h-[480px] w-full rounded-2xl bg-secondary overflow-hidden ${mainImage === COLLAGE_KEY ? "" : "cursor-zoom-in"} group border border-borderColor shadow-sm`}
                            title={mainImage === COLLAGE_KEY ? "Nhấn vào từng sản phẩm để xem ảnh lớn" : "Click để phóng to ảnh"}
                        >
                            {/* Badges trên ảnh */}
                            <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                                {discountPercent > 0 ? (
                                    <span className="bg-red-600 text-white font-bold text-[10px] tracking-wider uppercase px-2.5 py-1 rounded shadow-md whitespace-nowrap">
                                        Tiết kiệm {discountPercent}%
                                    </span>
                                ) : (
                                    <span className="bg-accentGold text-black font-bold text-[10px] tracking-wider uppercase px-2.5 py-1 rounded shadow-md whitespace-nowrap">
                                        Ưu đãi
                                    </span>
                                )}
                            </div>

                            <div className="absolute top-3 right-3 z-10">
                                <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded flex items-center gap-1 border border-white/10 shadow whitespace-nowrap">
                                    <Layers className="w-3 h-3 text-accentGold" />
                                    <span>Set phối sẵn ({comboItems.length} món)</span>
                                </span>
                            </div>

                            {mainImage === COLLAGE_KEY ? (
                                <ComboCollageImage
                                    images={collageImages}
                                    fallbackImage={gallery[0] || combo.imageUrl}
                                    alt={combo.comboName}
                                    onTileClick={(url) => setMainImage(url)}
                                />
                            ) : (
                                <>
                                    <img
                                        src={mainImage}
                                        alt={combo.comboName}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />

                                    {/* Hint phóng to ảnh */}
                                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                                        <span className="bg-black/80 border border-accentGold/60 text-accentGold text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-xl backdrop-blur-sm">
                                            🔍 Nhấn để xem ảnh phóng to
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Thumbnails ngang trên màn hình mobile */}
                        {(gallery.length > 1 || collageImages.length >= 2) && (
                            <div className="flex md:hidden gap-2 mt-1 overflow-x-auto pb-1 w-full col-span-1">
                                {collageImages.length >= 2 && (
                                    <button
                                        type="button"
                                        onClick={() => setMainImage(COLLAGE_KEY)}
                                        className={`h-14 w-14 shrink-0 rounded-xl overflow-hidden bg-secondary border transition-all cursor-pointer ${
                                            mainImage === COLLAGE_KEY
                                                ? "border-accentGold ring-2 ring-accentGold/60"
                                                : "border-borderColor/60 opacity-70"
                                        }`}
                                        title="Ảnh ghép toàn bộ Combo"
                                    >
                                        <ComboCollageImage
                                            images={collageImages}
                                            showTopScrim={false}
                                            alt="Tổng quan Combo"
                                        />
                                    </button>
                                )}
                                {gallery.map((img, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setMainImage(img)}
                                        className={`h-14 w-14 shrink-0 rounded-xl overflow-hidden bg-secondary border transition-all cursor-pointer ${
                                            mainImage === img
                                                ? "border-accentGold ring-2 ring-accentGold/60"
                                                : "border-borderColor/60 opacity-60"
                                        }`}
                                    >
                                        <img src={img} alt={`Detail ${i + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* CỘT PHẢI: THÔNG TIN VÀ CHỌN PHÂN LOẠI (Chiếm 5/12 cột, hiển thị tự nhiên vừa tầm mắt) */}
                    <div className="lg:col-span-5 flex flex-col justify-start">
                        
                        {/* Eyebrow */}
                        <div className="flex items-center gap-1.5 text-accentGold text-[11px] font-semibold uppercase tracking-[0.2em] mb-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Velaro Curated Collection</span>
                        </div>

                        {/* Tên Combo */}
                        <h1 className="text-2xl sm:text-3xl font-luxury font-bold uppercase tracking-wide text-textPrimary leading-tight mb-2.5">
                            {combo.comboName}
                        </h1>

                        {/* Giá combo & Tiết kiệm */}
                        <div className="flex items-baseline gap-3 pb-3.5 border-b border-borderColor">
                            <span className="text-2xl sm:text-3xl font-bold text-accentGold tracking-tight">
                                {combo.price ? formatVND(combo.price) : "Liên hệ"}
                            </span>
                            {combo.originalPrice && combo.originalPrice > combo.price && (
                                <span className="text-sm sm:text-base font-light text-textMuted line-through">
                                    {formatVND(combo.originalPrice)}
                                </span>
                            )}
                        </div>

                        {/* KHU VỰC CHỌN PHÂN LOẠI (HIỂN THỊ NGAY VỪA TẦM MẮT KHÔNG PHẢI CUỘN) */}
                        {comboItems.length > 0 && (
                            <div className="my-4 p-3.5 sm:p-4 rounded-xl bg-secondary/70 border border-borderColor/80 shadow-xs">
                                <div className="flex items-center justify-between mb-3 pb-2 border-b border-borderColor/50">
                                    <span className="text-xs font-bold uppercase tracking-wider text-textPrimary flex items-center gap-1.5">
                                        <Layers className="w-3.5 h-3.5 text-accentGold" />
                                        Các món trong Combo ({comboItems.length})
                                    </span>
                                    <span className="text-[11px] text-accentGold font-medium">Click ảnh để xem phóng to</span>
                                </div>

                                <div className="space-y-3">
                                    {comboItems.map((item, idx) => {
                                        const selectedVar = item.variants?.find(
                                            (v) => v.variantId === selections[item.product.productId]
                                        );
                                        const itemStockMeta =
                                            selectedVar && selectedVar.stockQuantity !== undefined && selectedVar.stockQuantity !== null
                                                ? getStockStatusMeta(selectedVar.stockQuantity)
                                                : null;
                                        return (
                                        <div key={idx} className="pb-3 border-b border-borderColor/40 last:border-0 last:pb-0">
                                            <div className="flex justify-between items-center gap-2 text-xs font-medium mb-1.5">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    {item.imageUrl && (
                                                        <img
                                                            src={item.imageUrl}
                                                            alt={item.product.productName}
                                                            onClick={() => setMainImage(item.imageUrl)}
                                                            className="w-7 h-7 rounded-md object-cover border border-borderColor/80 cursor-pointer hover:border-accentGold hover:scale-105 transition-all shadow-2xs shrink-0"
                                                            title="Bấm để xem ảnh món này trên khung lớn"
                                                        />
                                                    )}
                                                    <span className="text-textPrimary font-semibold truncate">{item.product.productName}</span>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    {itemStockMeta && (
                                                        <span
                                                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                                                                itemStockMeta.state === "out"
                                                                    ? "text-red-500 bg-red-500/10"
                                                                    : itemStockMeta.state === "low"
                                                                    ? "text-amber-600 dark:text-amber-400 bg-amber-500/15"
                                                                    : "text-[#2f9e44] dark:text-[#4cd964] bg-[#4cd964]/10"
                                                            }`}
                                                        >
                                                            {itemStockMeta.shortBadgeText}
                                                        </span>
                                                    )}
                                                    <span className="text-textMuted text-[11px]">SL: {item.quantity}</span>
                                                </div>
                                            </div>

                                            {/* Variant Pills */}
                                            {item.variants && item.variants.length > 0 ? (
                                                <div className="flex flex-wrap gap-1.5 mt-1">
                                                    {item.variants
                                                        .filter((v) => v.status !== "inactive")
                                                        .map((v) => {
                                                            const isSelected = selections[item.product.productId] === v.variantId;
                                                            const isVariantOut =
                                                                v.stockQuantity !== undefined &&
                                                                v.stockQuantity !== null &&
                                                                Number(v.stockQuantity) <= 0;
                                                            const label = [v.color, v.size].filter(Boolean).join(" - ") || "Mặc định";
                                                            return (
                                                                <button
                                                                    key={v.variantId}
                                                                    type="button"
                                                                    onClick={() => handleSelectVariant(item.product.productId, v.variantId)}
                                                                    className={`px-2.5 py-1 text-xs rounded-md border transition-all cursor-pointer ${
                                                                        isSelected
                                                                            ? "border-accentGold text-accentGold bg-accentGold/10 font-bold shadow-xs"
                                                                            : "border-borderColor text-textSecondary hover:border-accentGold/60 hover:text-textPrimary bg-primary/40"
                                                                    } ${isVariantOut ? "opacity-45 line-through" : ""}`}
                                                                >
                                                                    {label}{isVariantOut ? " (Hết)" : ""}
                                                                </button>
                                                            );
                                                        })}
                                                </div>
                                            ) : (
                                                <p className="text-[11px] text-red-500 italic">Sản phẩm này đang tạm hết phân loại</p>
                                            )}
                                        </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* SỐ LƯỢNG VÀ NÚT THÊM VÀO GIỎ HÀNG */}
                        <div className="space-y-3 mb-5">
                            <div className="flex items-center gap-3">
                                <span className="text-xs text-textSecondary font-medium">Số lượng:</span>
                                <div className="flex items-center border border-borderColor rounded-lg bg-secondary overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="w-8 h-8 flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-base cursor-pointer"
                                    >
                                        −
                                    </button>
                                    <span className="w-10 text-center text-xs font-semibold text-textPrimary">{quantity}</span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => q + 1)}
                                        className="w-8 h-8 flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-base cursor-pointer"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleAddToCart}
                                    disabled={addingToCart || buyingNow || comboItems.length === 0}
                                    className="w-full h-11 px-4 text-xs font-bold uppercase tracking-[0.06em] whitespace-nowrap rounded-xl border border-accentGold/60 bg-secondary text-textPrimary hover:border-accentGold hover:bg-accentGold/10 flex items-center justify-center gap-2 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <ShoppingBag className="w-4 h-4 stroke-[2] shrink-0" />
                                    <span>{addingToCart ? "Đang thêm..." : "Thêm vào giỏ hàng"}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleBuyNow}
                                    disabled={addingToCart || buyingNow || comboItems.length === 0}
                                    className="w-full h-11 px-4 text-xs font-bold uppercase tracking-[0.08em] whitespace-nowrap rounded-xl flex items-center justify-center gap-2 transition duration-300 bg-accentGold hover:bg-accentHover text-black shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <Zap className="w-4 h-4 shrink-0" />
                                    <span>{buyingNow ? "Đang xử lý..." : "Mua ngay"}</span>
                                </button>
                            </div>
                        </div>

                        {/* MÔ TẢ COMBO (Được đặt bên dưới nút mua, có nút Thu gọn / Xem thêm) */}
                        <div className="pt-3 border-t border-borderColor/60">
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-bold uppercase tracking-wider text-accentGold">Mô tả bộ sưu tập</span>
                                {combo.description && combo.description.length > 140 && (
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
                            <p className={`text-xs text-textSecondary leading-relaxed transition-all duration-300 ${!isDescExpanded ? "line-clamp-2" : ""}`}>
                                {combo.description || "Bộ sưu tập phụ kiện nam cao cấp phối hợp hoàn hảo từ Velaro, chuẩn gu lịch lãm."}
                            </p>
                        </div>

                        {/* CAM KẾT DỊCH VỤ VELARO */}
                        <div className="mt-4 grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-secondary/50 border border-borderColor/60 text-[10.5px] text-textSecondary">
                            <div className="flex items-center gap-1.5">
                                <Truck className="w-3.5 h-3.5 text-accentGold shrink-0" />
                                <span>Giao toàn quốc</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Gift className="w-3.5 h-3.5 text-accentGold shrink-0" />
                                <span>Hộp quà cao cấp</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 text-accentGold shrink-0" />
                                <span>Đổi trả 7 ngày</span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Đánh giá cho Combo / Sản phẩm */}
                <ProductReviewSection comboId={id} comboItems={comboItems} user={user} />
            </div>

            {/* Modal Phóng To Ảnh */}
            <ImageZoomModal
                isOpen={isZoomOpen}
                onClose={() => setIsZoomOpen(false)}
                imageSrc={mainImage === COLLAGE_KEY ? (gallery[0] || collageImages[0]) : mainImage}
                gallery={gallery}
                title={combo.comboName}
            />
        </div>
    );
}
