import { useEffect, useState } from "react";
import comboService from "../../services/comboService";
import { Link } from "react-router-dom";
import { ArrowRight, Layers } from "lucide-react";
import { ProductGridSkeleton } from "../common/VelaroLoader";
import ComboCollageImage from "../common/ComboCollageImage";

const FALLBACK_IMAGES = [
    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=800&auto=format&fit=crop&q=80",
];
import { PATHS } from "../../constants/paths";

export default function ComboSection() {
    const [combos, setCombos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCombos = async () => {
            try {
                // Fetch combos from API
                const fetchedCombos = await comboService.getAll();
                // Filter active combos if needed, or sort
                setCombos(fetchedCombos || []);
            } catch (error) {
                console.error("Lỗi lấy danh sách combo:", error);
                setCombos([]);
            } finally {
                setLoading(false);
            }
        };

        fetchCombos();
    }, []);

    if (loading) {
        return (
            <section className="text-textPrimary bg-primary py-10 sm:py-14 lg:py-16 -mx-4 sm:-mx-6 md:-mx-12 lg:-mx-20 px-4 sm:px-6 md:px-12 lg:px-20">
                <div className="max-w-[1440px] mx-auto py-4">
                    <ProductGridSkeleton count={4} />
                </div>
            </section>
        );
    }

    return (
        <section
            id="combo-section"
            className="text-textPrimary bg-primary py-10 sm:py-14 lg:py-16 -mx-4 sm:-mx-6 md:-mx-12 lg:-mx-20 px-4 sm:px-6 md:px-12 lg:px-20 transition-colors duration-300"
        >
            <div className="home-sticky-viewport max-w-[1440px] mx-auto py-4">
                <div data-scroll-reveal="0" className="home-pin-heading mb-8 sm:mb-12 flex flex-col items-center text-center">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-luxury text-textPrimary mb-3 sm:mb-4 leading-tight tracking-wide">
                        Combo Thời Trang Velaro
                    </h2>
                    <p className="text-textSecondary mb-6 max-w-2xl text-sm md:text-base">
                        Khám phá các bộ sưu tập phụ kiện được phối sẵn với mức giá ưu đãi, giúp quý ông dễ dàng định hình phong cách.
                    </p>
                    <div className="w-24 h-[1px] bg-accentGold"></div>
                </div>

                {combos.length === 0 ? (
                    <div data-scroll-reveal="1" className="text-center py-12 text-textSecondary">
                        <p className="text-lg font-medium">Hiện chưa có Combo nào được tạo.</p>
                        <p className="text-sm mt-2 text-textMuted">Dữ liệu Combo sẽ được quản lý và cập nhật sớm.</p>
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
                                    data-scroll-reveal={(index % 3) + 1}
                                    key={combo.comboId}
                                    to={PATHS.COMBO_DETAIL(combo)}
                                    className="group cursor-pointer flex flex-col border border-borderColor rounded-2xl overflow-hidden hover:border-accentGold/60 hover:shadow-xl transition-all duration-300 bg-secondary"
                                >
                                    <div className="relative h-[190px] sm:h-[200px] w-full overflow-hidden bg-tertiary">
                                        <ComboCollageImage
                                            images={combo.itemImages}
                                            fallbackImage={comboImage}
                                            alt={combo.comboName}
                                        />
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
                                        <div className="absolute top-3 right-3 z-10">
                                            <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded flex items-center gap-1 border border-white/10 shadow whitespace-nowrap">
                                                <Layers className="w-3 h-3 text-accentGold" />
                                                <span>Set phối sẵn</span>
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-base font-bold mb-1 text-textPrimary group-hover:text-accentGold transition-colors duration-200 line-clamp-1">
                                                {combo.comboName}
                                            </h3>
                                            <p className="text-textSecondary text-xs mb-4 line-clamp-2 leading-relaxed min-h-[32px]">
                                                {combo.description || "Bộ sưu tập phụ kiện nam cao cấp phối hợp hoàn hảo từ Velaro, chuẩn gu lịch lãm."}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between pt-3 border-t border-borderColor/50">
                                            <div className="space-y-0.5">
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
            </div>
        </section>
    );
}
