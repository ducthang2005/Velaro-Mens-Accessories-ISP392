import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import comboService from "../../services/comboService";
import productService from "../../services/productService";
import cartService from "../../services/cartService";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../constants/routes";
import ImageZoomModal from "../../components/common/ImageZoomModal";
import ProductReviewSection from "../../components/product/ProductReviewSection";

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export default function ComboDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [combo, setCombo] = useState(null);
    const [gallery, setGallery] = useState([]);
    const [comboItems, setComboItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [mainImage, setMainImage] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [isZoomOpen, setIsZoomOpen] = useState(false);
    
    // Mapping from productId to selected variantId
    const [selections, setSelections] = useState({});
    const [addingToCart, setAddingToCart] = useState(false);

    useEffect(() => {
        const fetchComboData = async () => {
            setLoading(true);
            try {
                const comboData = await comboService.getById(id);
                const galleryData = await comboService.getGalleryImages(id);
                const itemsData = await comboService.getComboItems(id);
                
                setCombo(comboData);
                
                const galleryUrls = galleryData.map(img => img.imageUrl);
                const allImages = [comboData.imageUrl, ...galleryUrls].filter(Boolean);
                
                setGallery(allImages);
                setMainImage(allImages[0] || "/assets/images/placeholder.jpg");
                
                // Fetch variants for each combo item
                const enrichedItems = await Promise.all(itemsData.map(async (item) => {
                    try {
                        const variants = await productService.getVariants(item.product.productId);
                        // Default selection if only 1 variant
                        if (variants && variants.length === 1) {
                            setSelections(prev => ({ ...prev, [item.product.productId]: variants[0].variantId }));
                        }
                        return { ...item, variants: variants || [] };
                    } catch (e) {
                        return { ...item, variants: [] };
                    }
                }));
                
                setComboItems(enrichedItems);
            } catch (error) {
                setError("Không thể tải thông tin combo");
            } finally {
                setLoading(false);
            }
        };

        fetchComboData();
    }, [id]);

    const handleSelectVariant = (productId, variantId) => {
        setSelections(prev => ({
            ...prev,
            [productId]: variantId
        }));
    };

    const handleAddToCart = async () => {
        // Validate all products have a variant selected
        const unselectedItem = comboItems.find(item => !selections[item.product.productId]);
        if (unselectedItem) {
            toast.warning(`Vui lòng chọn phân loại cho: ${unselectedItem.product.productName}`);
            return;
        }

        setAddingToCart(true);
        try {
            let selectionDetails = [];
            let comboVariantIds = [];
            comboItems.forEach(item => {
                const variantId = selections[item.product.productId];
                const variant = item.variants.find(v => v.variantId === variantId);
                const desc = variant ? [variant.color, variant.size].filter(Boolean).join(" - ") : "Mặc định";
                selectionDetails.push(`${item.product.productName}: ${desc}`);
                if (variant) {
                    comboVariantIds.push(variant.variantId);
                }
            });
            
            const payload = {
                comboId: combo.comboId,
                quantity: quantity,
                comboSelections: selectionDetails.join(" | "),
                comboVariantIds: comboVariantIds
            };

            await cartService.addItem(payload, quantity, {
                comboId: combo.comboId,
                comboName: combo.comboName,
                price: combo.price,
                imageUrl: mainImage,
            });
            toast.success("Đã thêm Combo vào giỏ hàng");
            
            // Dispatch event to update cart count in navbar
            window.dispatchEvent(new CustomEvent("cart-updated"));
        } catch (error) {
            toast.error(error.message || "Thêm vào giỏ hàng thất bại");
        } finally {
            setAddingToCart(false);
        }
    };

    if (loading) return <div className="p-20 text-center text-textPrimary opacity-40 uppercase tracking-widest text-sm bg-primary min-h-screen">Đang tải...</div>;
    if (error) return <div className="p-20 text-center text-red-500 bg-primary min-h-screen">{error}</div>;
    if (!combo) return null;

    return (
        <div className="bg-primary text-textPrimary font-body min-h-screen selection:bg-accentGold selection:text-black">
            <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12">

                {/* Breadcrumb */}
                <div className="text-sm font-light text-textSecondary mb-8 flex items-center gap-2">
                    <Link to="/" className="hover:text-textPrimary transition">Trang chủ</Link>
                    <span>/</span>
                    <Link to="/combos" className="hover:text-textPrimary transition text-gray-400">Combo</Link>
                    <span>/</span>
                    <span className="text-gray-400">{combo.comboName}</span>
                </div>

                {/* 2 Cột lớn: Trái chứa (Thumbnails + Ảnh Main), Phải chứa Thông tin */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

                    {/* VÙNG HIỂN THỊ ẢNH (Bên trái - Chiếm 7/12 cột) */}
                    <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                        {/* Cột nhỏ dọc bên trái chứa Ảnh phụ (Thumbnails) */}
                        {gallery.length > 1 && (
                            <div className="hidden md:flex md:col-span-2 flex-col">
                                <div
                                    className="flex flex-col gap-3 max-h-[580px] overflow-y-auto pl-1 custom-scrollbar overscroll-contain"
                                    style={{ direction: 'rtl' }}
                                >
                                    <div style={{ direction: 'ltr' }} className="flex flex-col gap-3">
                                        {gallery.map((img, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setMainImage(img)}
                                                className={`aspect-square w-full flex-shrink-0 overflow-hidden bg-secondary border transition duration-200 ${mainImage === img ? "border-borderColor" : "border-transparent opacity-40 hover:opacity-100"
                                                    }`}
                                            >
                                                <img src={img} alt={`${combo.comboName}-${i}`} className="w-full h-full object-cover" />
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
                            {combo.status === 'active' && (
                                <span className="absolute top-4 right-4 bg-accentGold text-black font-semibold text-[10px] tracking-widest uppercase px-2 py-0.5 z-10 shadow-md">ƯU ĐÃI</span>
                            )}
                            <img
                                src={mainImage}
                                alt={combo.comboName}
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
                    <div className="lg:col-span-5 h-[627.5px] flex flex-col justify-between border border-transparent">
                        <div className="overflow-y-auto pr-2 custom-scrollbar flex-1 mb-4 overscroll-contain">
                            <p className="text-textSecondary uppercase tracking-[0.2em] text-xs mb-2">
                                VELARO COMBO
                            </p>

                            <h1 className="text-3xl md:text-4xl lg:text-4xl font-light tracking-wide uppercase text-textPrimary mb-4 leading-tight">
                                {combo.comboName}
                            </h1>

                            <div className="flex items-center gap-4 mb-2">
                                <span className="text-2xl font-medium text-[#cca43b]">{combo.price ? formatVND(combo.price) : "Liên hệ"}</span>
                                {combo.originalPrice && combo.originalPrice > combo.price && (
                                    <span className="text-lg font-light text-textSecondary line-through">{formatVND(combo.originalPrice)}</span>
                                )}
                            </div>

                            <hr className="border-borderColor mt-6 mb-6" />

                            <div className="mt-4">
                                <p className="text-sm font-semibold text-[#cca43b] mb-3">Mô tả Combo</p>
                                <p className="text-xs md:text-sm text-textPrimary leading-relaxed font-normal whitespace-pre-wrap">
                                    {combo.description || "Chưa có thông tin mô tả chi tiết."}
                                </p>
                            </div>
                            
                            {/* Chọn Sản phẩm trong Combo */}
                            {comboItems.length > 0 && (
                                <div className="mb-6 bg-secondary p-4 rounded border border-borderColor/30">
                                    <p className="text-sm font-semibold uppercase tracking-widest mb-4">Các sản phẩm trong Combo</p>
                                    <div className="flex flex-col gap-5">
                                        {comboItems.map((item, idx) => (
                                            <div key={idx} className="border-b border-borderColor/50 pb-4 last:border-0 last:pb-0">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-sm font-medium">{item.product.productName}</span>
                                                    <span className="text-xs text-textSecondary">SL: {item.quantity}</span>
                                                </div>
                                                
                                                {/* Hiển thị Variant Selection */}
                                                {item.variants && item.variants.length > 0 ? (
                                                    <div className="flex flex-wrap gap-2 mt-2">
                                                        {item.variants.filter(v => v.status !== 'inactive').map((v) => {
                                                            const isSelected = selections[item.product.productId] === v.variantId;
                                                            return (
                                                                <button
                                                                    key={v.variantId}
                                                                    onClick={() => handleSelectVariant(item.product.productId, v.variantId)}
                                                                    className={`px-3 py-1.5 text-xs border transition-all ${
                                                                        isSelected
                                                                            ? "border-accentGold text-accentGold bg-accentGold/10 font-medium"
                                                                            : "border-borderColor text-textSecondary hover:border-accentGold hover:text-accentGold"
                                                                    }`}
                                                                >
                                                                    {[v.color, v.size].filter(Boolean).join(" - ") || "Mặc định"}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-red-500 italic">Sản phẩm này đang tạm hết hàng</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mb-4">
                                <p className="text-sm font-light text-textSecondary mb-2">Số lượng Combo</p>
                                <div className="flex items-center border border-borderColor w-32 bg-secondary">
                                    <button
                                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                        className="w-10 h-10 flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-lg"
                                    >
                                        −
                                    </button>
                                    <span className="flex-1 text-center text-sm font-light text-textPrimary">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(q => q + 1)}
                                        className="w-10 h-10 flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-lg"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 pb-12">
                            <button
                                onClick={handleAddToCart}
                                disabled={addingToCart || comboItems.length === 0}
                                className={`w-full text-xs font-semibold uppercase tracking-[0.2em] py-4 flex items-center justify-center gap-2 transition duration-300 bg-accentGold hover:bg-accentHover text-black disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                                </svg>
                                {addingToCart ? "Đang xử lý..." : "Thêm vào giỏ hàng"}
                            </button>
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
                imageSrc={mainImage}
                gallery={gallery}
                title={combo.comboName}
            />
        </div>
    );
}
