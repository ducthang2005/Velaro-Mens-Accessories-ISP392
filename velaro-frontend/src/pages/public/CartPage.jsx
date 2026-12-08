import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight, Minus, Plus, RotateCcw,
    ShieldCheck, ShoppingBag, Trash2, Truck
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import cartService from "../../services/cartService";
import productService from "../../services/productService";
import { ROUTES } from "../../constants/routes";
import { PATHS } from "../../constants/paths";
import { toast } from "react-toastify";

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n || 0);

export default function CartPage() {
    const [cart, setCart] = useState(null);
    const [suggestedProducts, setSuggestedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updatingItemId, setUpdatingItemId] = useState(null);

    const { user } = useAuth();
    const navigate = useNavigate();

    // Tải giỏ hàng
    const fetchCart = async () => {
        try {
            const data = await cartService.getCart();
            setCart(data);
        } catch (err) {
            console.error("Lỗi tải giỏ hàng:", err);
            setError("Không thể tải giỏ hàng. Vui lòng thử lại sau.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // Tải sản phẩm gợi ý khi giỏ hàng trống
    useEffect(() => {
        const fetchSuggestions = async () => {
            try {
                const prods = await productService.getAll();
                if (Array.isArray(prods)) {
                    setSuggestedProducts(prods.filter((p) => p.status === "active").slice(0, 4));
                }
            } catch (err) {
                console.error("Lỗi lấy sản phẩm gợi ý:", err);
            }
        };
        fetchSuggestions();
    }, []);

    const handleQuantityChange = async (cartItemId, newQty) => {
        if (newQty < 1) return;
        setUpdatingItemId(cartItemId);
        try {
            const updatedCart = await cartService.updateItem(cartItemId, newQty);
            setCart(updatedCart);
        } catch (err) {
            toast.error(err.response?.data?.message || "Cập nhật số lượng thất bại.");
        } finally {
            setUpdatingItemId(null);
        }
    };

    const handleRemove = async (cartItemId) => {
        setUpdatingItemId(cartItemId);
        try {
            const updatedCart = await cartService.removeItem(cartItemId);
            setCart(updatedCart);
            toast.success("Đã xóa sản phẩm khỏi giỏ hàng.");
        } catch {
            toast.error("Xóa sản phẩm thất bại.");
        } finally {
            setUpdatingItemId(null);
        }
    };

    const handleCheckout = () => {
        if (!user) {
            toast.info("Vui lòng đăng nhập để tiến hành đặt hàng");
            navigate(ROUTES.LOGIN);
            return;
        }
        navigate(ROUTES.CHECKOUT);
    };

    if (loading) {
        return (
            <div className="bg-primary min-h-[70vh] flex flex-col items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-9 w-9 border-2 border-accentGold border-t-transparent" />
                <p className="text-xs uppercase tracking-widest text-textSecondary">Đang tải giỏ hàng...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-primary min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
                <p className="text-red-500 mb-4">{error}</p>
                <button
                    onClick={fetchCart}
                    className="px-6 py-2.5 rounded-lg border border-borderColor hover:border-accentGold text-sm transition"
                >
                    Thử lại
                </button>
            </div>
        );
    }

    const items = cart?.items || [];
    const totalAmount = cart?.totalAmount || 0;

    return (
        <div className="bg-primary text-textPrimary min-h-screen">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 md:py-12">
                
                {/* =========================================================================
                    TRƯỜNG HỢP 1: GIỎ HÀNG TRỐNG (EMPTY CART STATE)
                   ========================================================================= */}
                {items.length === 0 ? (
                    <div className="max-w-4xl mx-auto py-8 text-center space-y-12 animate-fadeIn">
                        {/* Hero Card thông báo giỏ hàng trống */}
                        <div className="p-8 sm:p-12 rounded-3xl bg-secondary/60 border border-borderColor shadow-sm relative overflow-hidden">
                            <div className="w-20 h-20 mx-auto rounded-2xl bg-accentGold/10 border border-accentGold/30 flex items-center justify-center text-accentGold mb-5 shadow-xs">
                                <ShoppingBag className="w-9 h-9 stroke-[1.6]" />
                            </div>

                            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#a77d45] dark:text-[#cca43b]">
                                Bộ Sưu Tập Phụ Kiện Quý Ông
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-luxury text-textPrimary mt-1.5 mb-3 leading-tight">
                                Giỏ Hàng Của Bạn Đang Trống
                            </h2>
                            <p className="text-xs sm:text-sm text-textSecondary max-w-lg mx-auto mb-8 font-light leading-relaxed">
                                Đừng bỏ lỡ cơ hội nâng tầm phong cách lịch lãm với các phụ kiện chế tác cao cấp được hoàn thiện tinh xảo từ Velaro.
                            </p>

                            <Link
                                to={ROUTES.PRODUCTS}
                                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-accentGold hover:bg-accentHover text-black text-xs font-bold uppercase tracking-[0.16em] shadow-md hover:shadow-lg transition-all duration-300"
                            >
                                Khám Phá Bộ Sưu Tập Ngay <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* Gợi ý các sản phẩm bán chạy nhất (Best-sellers) */}
                        {suggestedProducts.length > 0 && (
                            <div className="pt-4 border-t border-borderColor/60 text-left">
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a77d45] dark:text-[#cca43b]">
                                             Gợi Ý Dành Riêng Cho Quý Ông
                                        </p>
                                        <h3 className="text-xl font-luxury text-textPrimary">
                                            Sản Phẩm Được Ưa Chuộng Nhất
                                        </h3>
                                    </div>
                                    <Link to={ROUTES.PRODUCTS} className="text-xs font-semibold text-accentGold hover:underline flex items-center gap-1">
                                        Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {suggestedProducts.map((prod) => (
                                        <Link
                                            key={prod.productId}
                                            to={PATHS.PRODUCT_DETAIL(prod)}
                                            className="group flex flex-col p-3 rounded-2xl bg-secondary/40 hover:bg-secondary border border-borderColor hover:border-accentGold/60 transition-all duration-300"
                                        >
                                            <div className="aspect-square w-full rounded-xl overflow-hidden bg-tertiary mb-3 relative">
                                                <img
                                                    src={prod.imageUrl || "/assets/images/product1.jpg"}
                                                    alt={prod.productName}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    loading="lazy"
                                                />
                                            </div>
                                            <span className="text-[10px] uppercase font-semibold text-textSecondary tracking-wider">
                                                {prod.brandName || "Velaro"}
                                            </span>
                                            <h4 className="text-xs font-medium text-textPrimary group-hover:text-accentGold transition-colors truncate mt-0.5">
                                                {prod.productName}
                                            </h4>
                                            <p className="text-xs font-bold text-accentGold mt-1">
                                                {formatVND(prod.minPrice || prod.price)}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 3 Cam kết uy tín */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-borderColor/60 text-left">
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/30 border border-borderColor/40">
                                <Truck className="w-5 h-5 text-accentGold shrink-0" />
                                <div>
                                    <p className="text-xs font-bold text-textPrimary">Giao Toàn Quốc</p>
                                    <p className="text-[11px] text-textSecondary">Vận chuyển an toàn, nhanh chóng</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/30 border border-borderColor/40">
                                <RotateCcw className="w-5 h-5 text-accentGold shrink-0" />
                                <div>
                                    <p className="text-xs font-bold text-textPrimary">Đổi Trả 7 Ngày</p>
                                    <p className="text-[11px] text-textSecondary">Thủ tục nhanh chóng, tận nơi</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/30 border border-borderColor/40">
                                <ShieldCheck className="w-5 h-5 text-accentGold shrink-0" />
                                <div>
                                    <p className="text-xs font-bold text-textPrimary">100% Chính Hãng</p>
                                    <p className="text-[11px] text-textSecondary">Bảo hành nghệ nhân chu đáo</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* =========================================================================
                        TRƯỜNG HỢP 2: CÓ SẢN PHẨM TRONG GIỎ (ACTIVE CART STATE)
                       ========================================================================= */
                    <div className="space-y-8 animate-fadeIn">
                        
                        {/* Tiêu đề & Nút tiếp tục mua sắm */}
                        <div className="flex items-end justify-between border-b border-borderColor pb-5">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#a77d45] dark:text-[#cca43b]">
                                    Túi Mua Sắm Quý Ông
                                </span>
                                <h1 className="text-3xl md:text-4xl font-luxury text-textPrimary leading-tight mt-1">
                                    Giỏ Hàng <span className="text-base font-normal text-textSecondary">({cart?.totalQuantity || items.length} sản phẩm)</span>
                                </h1>
                            </div>
                            <Link
                                to={ROUTES.PRODUCTS}
                                className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold text-accentGold hover:text-accentHover uppercase tracking-wider transition-colors"
                            >
                                Tiếp tục mua sắm <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        {/* Layout 2 cột: Trái (Danh sách sản phẩm), Phải (Tóm tắt đơn hàng Sticky) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                            
                            {/* CỘT TRÁI: DANH SÁCH MẶT HÀNG (Chiếm 8/12 cột) */}
                            <div className="lg:col-span-8 space-y-4">
                                <div className="flex items-center justify-between text-xs font-semibold text-textSecondary uppercase tracking-wider pb-2 border-b border-borderColor px-1">
                                    <span>Danh sách sản phẩm ({items.length})</span>
                                    <span>Thành tiền</span>
                                </div>

                                <div className="space-y-3">
                                    {items.map((item) => (
                                        <div
                                            key={item.cartItemId}
                                            className={`p-4 sm:p-5 rounded-2xl border border-borderColor bg-secondary/50 hover:bg-secondary transition-all duration-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 relative group shadow-xs ${
                                                updatingItemId === item.cartItemId ? "opacity-60 pointer-events-none" : ""
                                            }`}
                                        >
                                            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                                                {/* Ảnh sản phẩm */}
                                                <img
                                                    src={item.imageUrl || "/assets/images/product1.jpg"}
                                                    alt={item.productName || item.comboName}
                                                    className="w-20 h-20 sm:w-22 sm:h-22 object-cover rounded-xl bg-tertiary border border-borderColor/60 shrink-0"
                                                />

                                                {/* Thông tin sản phẩm */}
                                                <div className="flex-1 min-w-0 pr-8 sm:pr-0">
                                                    <h3 className="text-sm sm:text-base font-semibold text-textPrimary leading-snug line-clamp-2 sm:truncate">
                                                        {item.comboName ? item.comboName : item.productName}
                                                    </h3>

                                                    {/* Variant chi tiết */}
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-textSecondary">
                                                        {item.comboId ? (
                                                            <span className="text-[11px] px-2 py-0.5 rounded bg-tertiary text-textSecondary font-medium whitespace-pre-wrap">
                                                                {item.comboSelections?.replace(/ \| /g, ' • ')}
                                                            </span>
                                                        ) : (
                                                            <>
                                                                {item.color && (
                                                                    <span className="text-[11px] px-2 py-0.5 rounded bg-tertiary text-textSecondary font-medium">
                                                                        Màu: {item.color}
                                                                    </span>
                                                                )}
                                                                {item.size && (
                                                                    <span className="text-[11px] px-2 py-0.5 rounded bg-tertiary text-textSecondary font-medium">
                                                                        Size: {item.size}
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>

                                                    <p className="text-xs font-medium text-textSecondary mt-1 sm:hidden">
                                                        Đơn giá: {formatVND(item.price)}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Đơn giá (desktop) */}
                                            <div className="hidden sm:block text-right w-28">
                                                <span className="text-xs text-textSecondary">Đơn giá</span>
                                                <p className="text-xs font-semibold text-textPrimary">{formatVND(item.price)}</p>
                                            </div>

                                            {/* Số lượng & Thành tiền: 1 hàng gọn trên mobile, giữ nguyên cột trên desktop */}
                                            <div className="flex items-center justify-between gap-3 pt-2 border-t border-borderColor/40 sm:pt-0 sm:border-t-0 sm:contents">
                                                {/* Bộ đếm số lượng (+ / -) */}
                                                <div className="flex items-center border border-borderColor rounded-lg bg-primary h-9 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleQuantityChange(item.cartItemId, item.quantity - 1)}
                                                        disabled={item.quantity <= 1}
                                                        className="w-8 h-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary disabled:opacity-30 disabled:hover:bg-transparent transition text-sm rounded-l-lg"
                                                        aria-label="Giảm số lượng"
                                                    >
                                                        <Minus className="w-3.5 h-3.5" />
                                                    </button>
                                                    <span className="w-9 text-center text-xs font-bold text-textPrimary select-none">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleQuantityChange(item.cartItemId, item.quantity + 1)}
                                                        className="w-8 h-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-tertiary transition text-sm rounded-r-lg"
                                                        aria-label="Tăng số lượng"
                                                    >
                                                        <Plus className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>

                                                {/* Thành tiền */}
                                                <div className="text-right sm:w-28 flex-1 sm:flex-initial">
                                                    <span className="text-[10px] text-textSecondary sm:hidden">Thành tiền: </span>
                                                    <span className="text-sm sm:text-base font-bold text-accentGold">
                                                        {formatVND(item.subtotal)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Nút xóa */}
                                            <button
                                                type="button"
                                                onClick={() => handleRemove(item.cartItemId)}
                                                className="absolute top-3.5 right-3.5 sm:static sm:w-8 sm:h-8 flex items-center justify-center text-textSecondary hover:text-red-500 hover:bg-red-500/10 rounded-lg transition p-1.5 sm:p-0"
                                                title="Xóa sản phẩm"
                                                aria-label="Xóa sản phẩm"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG STICKY (Chiếm 4/12 cột) */}
                            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
                                <div className="p-6 rounded-2xl border border-borderColor bg-secondary/80 shadow-lg backdrop-blur-md space-y-5">
                                    <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-textPrimary pb-3 border-b border-borderColor">
                                        Tóm Tắt Đơn Hàng
                                    </h3>

                                    <div className="space-y-3 text-xs text-textSecondary">
                                        <div className="flex justify-between items-center">
                                            <span>Tạm tính ({cart?.totalQuantity || items.length} sản phẩm)</span>
                                            <span className="font-semibold text-textPrimary text-sm">{formatVND(totalAmount)}</span>
                                        </div>
                                    </div>

                                    {/* Thông báo vận chuyển & voucher tính tại Checkout */}
                                    <div className="py-3 px-3.5 rounded-xl bg-primary/60 border border-dashed border-borderColor text-xs text-textSecondary flex items-start gap-2.5">
                                        <span className="text-base leading-none">ℹ️</span>
                                        <p className="leading-relaxed">
                                            Phí vận chuyển và mã ưu đãi sẽ được tính chính xác tại bước <strong>Thanh toán</strong> sau khi chọn địa chỉ giao hàng.
                                        </p>
                                    </div>

                                    <div className="pt-3 border-t border-borderColor flex justify-between items-baseline">
                                        <div>
                                            <span className="text-xs uppercase tracking-wider font-semibold text-textPrimary">Tổng tạm tính</span>
                                            <p className="text-[10px] text-textSecondary font-light">Đã bao gồm thuế GTGT</p>
                                        </div>
                                        <span className="text-2xl font-luxury font-bold text-accentGold">
                                            {formatVND(totalAmount)}
                                        </span>
                                    </div>

                                    {/* Nút tiến hành đặt hàng */}
                                    <button
                                        type="button"
                                        onClick={handleCheckout}
                                        className="w-full py-4 rounded-xl bg-accentGold hover:bg-accentHover text-black text-xs font-bold uppercase tracking-[0.18em] shadow-md hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        Tiến Hành Đặt Hàng ({cart?.totalQuantity || items.length}) <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Thông tin hỗ trợ */}
                                <div className="p-4 rounded-xl border border-borderColor/60 bg-secondary/30 text-xs text-textSecondary space-y-1.5">
                                    <p className="font-semibold text-textPrimary">Cần hỗ trợ đặt hàng?</p>
                                    <p>Hotline: <a href="tel:0967567061" className="text-accentGold font-bold hover:underline">0967567061</a> (8:00 - 21:00)</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
