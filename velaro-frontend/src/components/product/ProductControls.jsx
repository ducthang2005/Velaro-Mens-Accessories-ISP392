import { useState } from "react";

export default function ProductControls({
    search,
    setSearch,
    categories = [],
    brands = [],
    selectedCategoryName,
    setSelectedCategoryName,
    selectedBrandNames,
    setSelectedBrandNames,
    priceRange,
    setPriceRange,
    onClearAll
}) {
    const [isCategoryOpen, setIsCategoryOpen] = useState(true);
    const [isBrandOpen, setIsBrandOpen] = useState(true);

    const handleBrandChange = (brandName) => {
        if (selectedBrandNames.includes(brandName)) {
            setSelectedBrandNames(selectedBrandNames.filter(name => name !== brandName));
        } else {
            setSelectedBrandNames([...selectedBrandNames, brandName]);
        }
    };

    return (
        <div className="py-10 pr-8 pl-12 select-none">
            <div className="mb-10">
                <h2 className="text-2xl font-light text-textPrimary mb-2">Bộ lọc</h2>
                <p className="text-sm font-light text-textSecondary">Tinh chỉnh lựa chọn của bạn</p>
            </div>

            {/* Tìm kiếm */}
            <div className="mb-8">
                <input
                    type="text"
                    placeholder="TÌM KIẾM SẢN PHẨM..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-transparent border-b border-borderColor pb-2 text-sm text-textPrimary placeholder:text-textSecondary focus:outline-none focus:border-accentGold transition-colors"
                />
            </div>

            {/* DANH MỤC */}
            <div className="mb-5 pb-2">
                <div
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                    className="flex items-center justify-between cursor-pointer group mb-4"
                >
                    <h3 className="text-sm font-light text-textSecondary group-hover:text-accentGold transition-colors">
                        Danh mục
                    </h3>
                    {/* Mũi tên xoay khi đóng/mở */}
                    <svg
                        className={`w-3 h-3 text-textSecondary group-hover:text-accentGold transition-transform duration-300 ${isCategoryOpen ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>

                {isCategoryOpen && (
                    <div className="space-y-3 animate-fadeIn">
                        {categories.map((cat) => {
                            const catName = cat.categoryName || cat.name;
                            const isSelected = selectedCategoryName && catName
                                ? selectedCategoryName.toLowerCase().trim() === catName.toLowerCase().trim()
                                : false;
                            return (
                                <div
                                    key={cat.categoryId || catName}
                                    onClick={() => setSelectedCategoryName(isSelected ? null : catName)}
                                    className="flex items-center gap-3 cursor-pointer group text-sm"
                                >
                                    <div className={`w-4 h-4 border flex items-center justify-center transition-all ${isSelected ? "border-accentGold bg-accentGold/10" : "border-borderColor group-hover:border-accentGold"}`}>
                                        {isSelected && <div className="w-2 h-2 bg-accentGold"></div>}
                                    </div>
                                    <span className={isSelected ? "text-accentGold font-medium" : "text-textSecondary group-hover:text-textPrimary"}>
                                        {catName}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* THƯƠNG HIỆU */}
            <div className="mb-5 pb-2">
                <div
                    onClick={() => setIsBrandOpen(!isBrandOpen)}
                    className="flex items-center justify-between cursor-pointer group mb-4"
                >
                    <h3 className="text-sm font-light text-textSecondary group-hover:text-accentGold transition-colors">
                        Thương hiệu
                    </h3>
                    <svg
                        className={`w-3 h-3 text-textSecondary group-hover:text-accentGold transition-transform duration-300 ${isBrandOpen ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>

                {isBrandOpen && (
                    <div className="space-y-3 animate-fadeIn">
                        {brands.map((brand) => {
                            const bName = brand.brandName || brand.name;
                            const isChecked = selectedBrandNames.some(
                                (name) => name.toLowerCase().trim() === bName?.toLowerCase().trim()
                            );

                            return (
                                <label
                                    key={brand.brandId || bName}
                                    onClick={() => handleBrandChange(bName)}
                                    className="flex items-center gap-3 cursor-pointer group text-sm"
                                >
                                    <div className={`w-4 h-4 border flex items-center justify-center transition-all ${isChecked ? "border-accentGold bg-accentGold/10" : "border-borderColor group-hover:border-accentGold"}`}>
                                        {isChecked && <div className="w-2 h-2 bg-accentGold"></div>}
                                    </div>
                                    <span className={isChecked ? "text-accentGold" : "text-textSecondary group-hover:text-textPrimary"}>
                                        {bName}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* KHOẢNG GIÁ */}
            <div className="mb-8 border-b border-borderColor pb-6">
                <h3 className="text-sm font-light text-textSecondary mb-4">Khoảng giá (₫)</h3>
                <div className="flex items-center gap-2">
                    <input
                        type="number"
                        placeholder="Từ"
                        value={priceRange.min}
                        onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                        className="w-full bg-secondary border border-borderColor px-3 py-2 text-xs text-textPrimary focus:outline-none focus:border-accentGold placeholder:text-textSecondary transition-colors"
                    />
                    <input
                        type="number"
                        placeholder="Đến"
                        value={priceRange.max}
                        onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                        className="w-full bg-secondary border border-borderColor px-3 py-2 text-xs text-textPrimary focus:outline-none focus:border-accentGold placeholder:text-textSecondary transition-colors"
                    />
                </div>
            </div>

            {/* Button CLEAR ALL */}
            <button
                onClick={onClearAll}
                className="w-full border border-[#d4af37] text-[#d4af37] py-3 text-[10px] font-bold tracking-widest uppercase hover:bg-[#d4af37] hover:text-black transition-colors duration-300"
            >
                Làm mới bộ lọc
            </button>
        </div>
    );
}