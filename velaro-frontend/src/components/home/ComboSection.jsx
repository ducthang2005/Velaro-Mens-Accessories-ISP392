import { useEffect, useState } from "react";
import comboService from "../../services/comboService";
import { Link } from "react-router-dom";
// import { PATHS } from "../../constants/paths"; // Will add PATHS.COMBO_DETAIL later if needed, for now just use string path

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
            <section className="text-textPrimary text-center py-10">
                <div>Đang tải danh sách Combo...</div>
            </section>
        );
    }

    return (
        <section
            id="combo-section"
            data-scroll-stage="combos"
            style={{ "--stage-height": "175vh" }}
            className="text-textPrimary bg-primary py-16 -mx-6 md:-mx-20 px-6 md:px-20 transition-colors duration-300"
        >
            <div className="home-sticky-viewport max-w-[1440px] mx-auto py-4">
                <div data-scroll-reveal="0" className="home-pin-heading mb-12 flex flex-col items-center text-center">
                    <h2 className="text-4xl font-luxury text-textPrimary mb-4 leading-tight tracking-wide">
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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {combos.map((combo, index) => (
                            <Link
                                data-scroll-reveal={(index % 3) + 1}
                                key={combo.comboId}
                                to={`/combo/${combo.comboId}`}
                                className="group cursor-pointer flex flex-col border border-borderColor rounded-xl overflow-hidden hover:border-accentGold/60 hover:shadow-xl transition-all duration-300 bg-secondary"
                            >
                                <div className="relative h-[250px] w-full overflow-hidden bg-tertiary">
                                    <img
                                        src={combo.imageUrl || "https://placehold.co/600x400?text=Combo+Image"}
                                        alt={combo.comboName}
                                        className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                                    />
                                    {combo.status === 'active' && (
                                        <div className="absolute top-4 left-4 bg-accentGold text-black text-xs px-3 py-1 font-semibold uppercase tracking-wider shadow-md">
                                            Ưu đãi
                                        </div>
                                    )}
                                </div>

                                <div className="p-6 flex-1 flex flex-col">
                                    <h3 className="text-xl font-semibold mb-2 text-textPrimary group-hover:text-accentGold transition-colors duration-300">
                                        {combo.comboName}
                                    </h3>
                                    <p className="text-textSecondary text-sm mb-4 line-clamp-2 flex-1">
                                        {combo.description}
                                    </p>
                                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-borderColor/40">
                                        <div className="space-y-0.5">
                                            {combo.originalPrice && combo.originalPrice > combo.price && (
                                                <p className="text-xs text-textMuted line-through">
                                                    {combo.originalPrice.toLocaleString("vi-VN")}₫
                                                </p>
                                            )}
                                            <p className="text-lg font-bold text-accentGold">
                                                {combo.price?.toLocaleString("vi-VN")}₫
                                            </p>
                                        </div>
                                        <span className="text-xs font-semibold border border-borderColor text-textPrimary px-4 py-2 rounded group-hover:bg-accentGold group-hover:text-black group-hover:border-accentGold transition-all duration-300 uppercase tracking-wider">
                                            Xem chi tiết
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
