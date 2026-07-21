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
        <section id="combo-section" className="text-textPrimary bg-neutral-50 py-16 -mx-6 md:-mx-20 px-6 md:px-20">
            <div className="max-w-[1440px] mx-auto">
                <div className="mb-12 flex flex-col items-center text-center">
                    <h2 className="text-4xl font-luxury text-textPrimary mb-4 leading-tight tracking-normal">
                        Combo Thời Trang Velaro
                    </h2>
                    <p className="text-gray-500 mb-6 max-w-2xl">
                        Khám phá các bộ sưu tập phụ kiện được phối sẵn với mức giá ưu đãi, giúp quý ông dễ dàng định hình phong cách.
                    </p>
                    <div className="w-24 h-[1px] bg-textPrimary"></div>
                </div>

                {combos.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        <p className="text-lg">Hiện chưa có Combo nào được tạo.</p>
                        <p className="text-sm mt-2">Dữ liệu Combo sẽ được quản lý và cập nhật sớm.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {combos.map((combo) => (
                            <Link
                                key={combo.comboId}
                                to={`/combo/${combo.comboId}`}
                                className="group cursor-pointer flex flex-col border border-neutral-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 bg-white"
                            >
                                <div className="relative h-[250px] w-full overflow-hidden bg-secondary">
                                    <img
                                        src={combo.imageUrl || "https://placehold.co/600x400?text=Combo+Image"}
                                        alt={combo.comboName}
                                        className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                                    />
                                    {combo.status === 'active' && (
                                        <div className="absolute top-4 left-4 bg-accentGold text-white text-xs px-3 py-1 font-semibold uppercase tracking-wider">
                                            Ưu đãi
                                        </div>
                                    )}
                                </div>

                                <div className="p-6 flex-1 flex flex-col">
                                    <h4 className="text-xl font-semibold mb-2 group-hover:text-accentGold transition-colors duration-300">
                                        {combo.comboName}
                                    </h4>
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">
                                        {combo.description}
                                    </p>
                                    <div className="flex items-center justify-between mt-auto">
                                        <div className="space-y-1">
                                            {combo.originalPrice && combo.originalPrice > combo.price && (
                                                <p className="text-sm text-gray-400 line-through">
                                                    {combo.originalPrice.toLocaleString("vi-VN")}₫
                                                </p>
                                            )}
                                            <p className="text-lg font-bold text-textPrimary">
                                                {combo.price?.toLocaleString("vi-VN")}₫
                                            </p>
                                        </div>
                                        <button className="text-sm border border-textPrimary px-4 py-2 hover:bg-textPrimary hover:text-white transition-colors duration-300">
                                            Xem chi tiết
                                        </button>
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
