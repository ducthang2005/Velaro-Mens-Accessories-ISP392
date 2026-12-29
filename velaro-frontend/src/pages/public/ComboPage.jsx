import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Layers, ArrowRight, ShieldCheck, Gift, Truck } from "lucide-react";
import comboService from "../../services/comboService";
import AiChatBox from "../../components/ai/AiChatBox";
import ComboCollageImage from "../../components/common/ComboCollageImage";
import { PATHS } from "../../constants/paths";

const FALLBACK_IMAGES = [
    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=800&auto=format&fit=crop&q=80",
];

export default function ComboPage() {
    const [combos, setCombos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCombos = async () => {
            try {
                const data = await comboService.getAll();
                setCombos(data || []);
            } catch (error) {
                console.error("Lỗi lấy danh sách combo:", error);
                setCombos([]);
            } finally {
                setLoading(false);
            }
        };

        fetchCombos();
    }, []);

    return (
        <div className="bg-primary text-textPrimary font-body min-h-screen pt-[88px] pb-16 transition-colors duration-300">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header rút gọn, thanh lịch, vừa tầm mắt */}
                <div className="text-center pt-2 pb-6 sm:pb-8">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accentGold/10 border border-accentGold/25 text-accentGold text-[11px] font-semibold uppercase tracking-[0.2em] mb-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Bộ sưu tập phối sẵn</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-luxury font-bold text-textPrimary tracking-wide">
                        Combo Thời Trang Velaro
                    </h1>
                    <p className="text-xs sm:text-sm text-textSecondary max-w-xl mx-auto mt-2 leading-relaxed">
                        Các set phụ kiện được giám tuyển tỉ mỉ theo từng phong cách, mang đến vẻ ngoài hoàn hảo cùng mức giá ưu đãi đặc quyền.
                    </p>
                </div>

                {/* Danh sách thẻ Combo */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="rounded-2xl border border-borderColor bg-secondary p-4 animate-pulse">
                                <div className="h-[190px] w-full bg-tertiary rounded-xl mb-4" />
                                <div className="h-5 bg-tertiary rounded w-3/4 mb-2" />
                                <div className="h-4 bg-tertiary rounded w-1/2 mb-4" />
                                <div className="h-8 bg-tertiary rounded w-full" />
                            </div>
                        ))}
                    </div>
                ) : combos.length === 0 ? (
                    <div className="text-center py-16 text-textSecondary rounded-2xl border border-borderColor bg-secondary">
                        <p className="text-base font-semibold">Hiện chưa có combo nào được hiển thị.</p>
                        <p className="text-xs mt-1 text-textMuted">Vui lòng quay lại sau hoặc liên hệ bộ phận hỗ trợ.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {combos.map((combo, index) => {
                            const discountPercent = combo.originalPrice && combo.originalPrice > combo.price
                                ? Math.round(((combo.originalPrice - combo.price) / combo.originalPrice) * 100)
                                : 0;
                            const comboImage = combo.imageUrl || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];

                            return (
                                <Link
                                    key={combo.comboId}
                                    to={PATHS.COMBO_DETAIL(combo)}
                                    className="group flex flex-col rounded-2xl border border-borderColor bg-secondary overflow-hidden hover:border-accentGold/60 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_8px_30px_rgba(204,164,59,0.08)] transition-all duration-300"
                                >
                                    {/* Ảnh đại diện combo tỉ lệ vừa vặn */}
                                    <div className="relative h-[190px] sm:h-[200px] w-full overflow-hidden bg-tertiary">
                                        <ComboCollageImage
                                            images={combo.itemImages}
                                            fallbackImage={comboImage}
                                            alt={combo.comboName}
                                        />
                                        
                                        {/* Huy hiệu ưu đãi */}
                                        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                                            {discountPercent > 0 ? (
                                                <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow uppercase tracking-wider whitespace-nowrap">
                                                    Tiết kiệm {discountPercent}%
                                                </span>
                                            ) : (
                                                <span className="bg-accentGold text-black text-[10px] font-bold px-2 py-0.5 rounded shadow uppercase tracking-wider whitespace-nowrap">
                                                    Ưu đãi
                                                </span>
                                            )}
                                        </div>

                                        {/* Tag bộ sưu tập */}
                                        <div className="absolute top-3 right-3 z-10">
                                            <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded flex items-center gap-1 border border-white/10 shadow whitespace-nowrap">
                                                <Layers className="w-3 h-3 text-accentGold" />
                                                <span>Set phối sẵn</span>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Thông tin Combo */}
                                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-base font-bold text-textPrimary group-hover:text-accentGold transition-colors duration-200 line-clamp-1 mb-1">
                                                {combo.comboName}
                                            </h3>
                                            <p className="text-xs text-textSecondary line-clamp-2 leading-relaxed mb-4 min-h-[32px]">
                                                {combo.description || "Bộ sưu tập phụ kiện nam cao cấp phối hợp hoàn hảo từ Velaro, chuẩn gu lịch lãm."}
                                            </p>
                                        </div>

                                        {/* Giá & Nút hành động */}
                                        <div className="pt-3 border-t border-borderColor/60 flex items-center justify-between">
                                            <div>
                                                {combo.originalPrice && combo.originalPrice > combo.price && (
                                                    <p className="text-[11px] text-textMuted line-through leading-tight">
                                                        {combo.originalPrice.toLocaleString("vi-VN")}₫
                                                    </p>
                                                )}
                                                <p className="text-base sm:text-lg font-bold text-accentGold tracking-tight leading-tight">
                                                    {combo.price?.toLocaleString("vi-VN")}₫
                                                </p>
                                            </div>

                                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-textPrimary text-primary group-hover:bg-accentGold group-hover:text-black transition-all duration-200 shadow-sm">
                                                <span>Xem chi tiết</span>
                                                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Cam kết & Giá trị gia tăng (Velaro Commitments) */}
                <div className="mt-12 pt-8 border-t border-borderColor/60 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="flex items-center justify-center gap-3 p-3 rounded-xl bg-secondary/50 border border-borderColor/50">
                        <Truck className="w-5 h-5 text-accentGold shrink-0" />
                        <div className="text-left">
                            <p className="text-xs font-bold text-textPrimary">Miễn phí giao hàng</p>
                            <p className="text-[11px] text-textSecondary">Đặc quyền freeship cho mọi combo</p>
                        </div>
                    </div>
                    <div className="flex items-center justify-center gap-3 p-3 rounded-xl bg-secondary/50 border border-borderColor/50">
                        <Gift className="w-5 h-5 text-accentGold shrink-0" />
                        <div className="text-left">
                            <p className="text-xs font-bold text-textPrimary">Hộp quà sang trọng</p>
                            <p className="text-[11px] text-textSecondary">Tặng kèm Velaro Gift Box cao cấp</p>
                        </div>
                    </div>
                    <div className="flex items-center justify-center gap-3 p-3 rounded-xl bg-secondary/50 border border-borderColor/50">
                        <ShieldCheck className="w-5 h-5 text-accentGold shrink-0" />
                        <div className="text-left">
                            <p className="text-xs font-bold text-textPrimary">Cam kết chính hãng</p>
                            <p className="text-[11px] text-textSecondary">Bảo hành & đổi trả 7 ngày linh hoạt</p>
                        </div>
                    </div>
                </div>

            </div>
            <AiChatBox />
        </div>
    );
}
