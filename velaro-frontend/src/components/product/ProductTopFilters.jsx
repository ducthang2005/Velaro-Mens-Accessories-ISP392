import { useState, useRef, useEffect } from "react";
import { SlidersHorizontal, X, Search, Check, ChevronDown, RotateCcw } from "lucide-react";
import BrandLogo from "../common/BrandLogo";

const QUICK_PRICES = [
    { label: "Dưới 500k", min: "", max: "500000" },
    { label: "500k – 1 triệu", min: "500000", max: "1000000" },
    { label: "1 – 2 triệu", min: "1000000", max: "2000000" },
    { label: "Trên 2 triệu", min: "2000000", max: "" },
];

export default function ProductTopFilters({
    search,
    setSearch,
    categories = [],
    brands = [],
    selectedCategoryName,
    onSelectCategory,
    selectedBrandNames = [],
    onSelectBrands,
    priceRange = { min: "", max: "" },
    setPriceRange,
    sortBy,
    onSortChange,
    onClearAll,
    totalProductsCount = 0,
}) {
    const [isAllFiltersOpen, setIsAllFiltersOpen] = useState(false);
    const [isSortOpen, setIsSortOpen] = useState(false);
    const sortDropdownRef = useRef(null);

    // Đếm số lượng bộ lọc đang được áp dụng
    let activeFilterCount = 0;
    if (selectedCategoryName) activeFilterCount += 1;
    activeFilterCount += selectedBrandNames.length;
    if (priceRange.min || priceRange.max) activeFilterCount += 1;
    if (search.trim()) activeFilterCount += 1;

    // Toggle 1 thương hiệu
    const handleToggleBrand = (brandName) => {
        if (selectedBrandNames.includes(brandName)) {
            onSelectBrands(selectedBrandNames.filter((b) => b !== brandName));
        } else {
            onSelectBrands([...selectedBrandNames, brandName]);
        }
    };

    // Toggle khoảng giá nhanh
    const handleSelectQuickPrice = (qp) => {
        if (priceRange.min === qp.min && priceRange.max === qp.max) {
            setPriceRange({ min: "", max: "" });
        } else {
            setPriceRange({ min: qp.min, max: qp.max });
        }
    };

    // Đóng dropdown sort khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target)) {
                setIsSortOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="w-full space-y-4 mb-8">
            {/* ── HÀNG 1: HEADER TRANG + SEARCH + SORT ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-borderColor/60">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-luxury text-textPrimary leading-tight tracking-normal">
                        {selectedCategoryName || "Tất cả Sản phẩm"}
                    </h1>
                    <p className="text-xs text-textSecondary mt-1">
                        Hiển thị <span className="font-semibold text-textPrimary">{totalProductsCount}</span> sản phẩm phù hợp
                    </p>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
                    {/* Ô TÌM KIẾM NHANH */}
                    <div className="relative min-w-[200px] flex-1 sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-textMuted" />
                        <input
                            type="text"
                            placeholder="Tìm sản phẩm, thương hiệu..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-secondary/60 border border-borderColor text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold transition-all"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* SẮP XẾP */}
                    <div className="relative" ref={sortDropdownRef}>
                        <button
                            type="button"
                            onClick={() => setIsSortOpen(!isSortOpen)}
                            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-borderColor bg-secondary/60 hover:border-accentGold text-textPrimary text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap"
                        >
                            <span className="hidden md:inline text-textSecondary font-normal">Xếp theo:</span>
                            <span>
                                {sortBy === "latest" && "Mới nhất"}
                                {sortBy === "priceAsc" && "Giá tăng dần"}
                                {sortBy === "priceDesc" && "Giá giảm dần"}
                            </span>
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isSortOpen ? "rotate-180" : ""}`} />
                        </button>

                        {isSortOpen && (
                            <div className="absolute right-0 top-full mt-1.5 w-44 bg-primary border border-borderColor rounded-xl shadow-xl z-50 overflow-hidden text-xs py-1 animate-fadeIn">
                                <button
                                    type="button"
                                    onClick={() => { onSortChange("latest"); setIsSortOpen(false); }}
                                    className={`w-full text-left px-4 py-2.5 hover:bg-secondary font-medium transition-colors ${sortBy === "latest" ? "text-accentGold font-bold bg-accentGold/10" : "text-textPrimary"}`}
                                >
                                    Mới nhất
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { onSortChange("priceAsc"); setIsSortOpen(false); }}
                                    className={`w-full text-left px-4 py-2.5 hover:bg-secondary font-medium transition-colors ${sortBy === "priceAsc" ? "text-accentGold font-bold bg-accentGold/10" : "text-textPrimary"}`}
                                >
                                    Giá tăng dần
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { onSortChange("priceDesc"); setIsSortOpen(false); }}
                                    className={`w-full text-left px-4 py-2.5 hover:bg-secondary font-medium transition-colors ${sortBy === "priceDesc" ? "text-accentGold font-bold bg-accentGold/10" : "text-textPrimary"}`}
                                >
                                    Giá giảm dần
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── HÀNG 2: THANH BỘ LỌC THƯƠNG HIỆU (Xuống dòng riêng biệt, không để giá ngang) ── */}
            <div className="flex items-center gap-2.5 overflow-x-auto py-1.5 no-scrollbar">
                {/* Nút "Bộ lọc" chính mở Modal */}
                <button
                    type="button"
                    onClick={() => setIsAllFiltersOpen(true)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 transition-all border shadow-2xs cursor-pointer ${
                        activeFilterCount > 0
                            ? "bg-accentGold text-black border-accentGold"
                            : "bg-secondary hover:bg-tertiary border-borderColor text-textPrimary hover:border-accentGold"
                    }`}
                >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Bộ lọc</span>
                    {activeFilterCount > 0 && (
                        <span className="w-4 h-4 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-bold">
                            {activeFilterCount}
                        </span>
                    )}
                </button>

                {/* Phân cách nhẹ */}
                <div className="w-[1px] h-6 bg-borderColor/60 shrink-0 mx-1"></div>

                {/* Quick Brand Pills với logo chuẩn chính hãng */}
                {brands.map((b) => {
                    const bName = b.brandName || b.name;
                    const isSelected = selectedBrandNames.includes(bName);

                    return (
                        <button
                            key={b.brandId || bName}
                            type="button"
                            onClick={() => handleToggleBrand(bName)}
                            className={`group flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs shrink-0 transition-all border cursor-pointer ${
                                isSelected
                                    ? "border-accentGold bg-accentGold/15 text-accentGold font-bold shadow-xs ring-1 ring-accentGold/30"
                                    : "border-borderColor/80 bg-secondary/50 text-textSecondary hover:border-textPrimary hover:text-textPrimary hover:bg-secondary"
                            }`}
                        >
                            <BrandLogo
                                brandName={bName}
                                serverLogoUrl={b.logoUrl}
                                className="h-3.5 max-w-[32px] object-contain opacity-90 group-hover:opacity-100 transition-opacity"
                            />
                            <span className="whitespace-nowrap font-medium">{bName}</span>
                            {isSelected && <Check className="w-3 h-3 text-accentGold ml-0.5" />}
                        </button>
                    );
                })}
            </div>

            {/* ── HÀNG 3: QUICK CATEGORY SUGGESTION PILLS (Danh mục dạng viên thuốc gợi ý) ── */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
                <span className="text-[11px] font-semibold text-textMuted uppercase tracking-wider shrink-0 mr-1">
                    Danh mục:
                </span>

                <button
                    type="button"
                    onClick={() => onSelectCategory(null)}
                    className={`px-3 py-1 rounded-full text-xs shrink-0 transition-all cursor-pointer ${
                        !selectedCategoryName
                            ? "bg-textPrimary text-primary font-bold shadow-2xs"
                            : "bg-secondary/70 text-textSecondary hover:text-textPrimary border border-borderColor/60"
                    }`}
                >
                    Tất cả
                </button>

                {categories.map((cat) => {
                    const catName = cat.categoryName || cat.name;
                    const isSelected = selectedCategoryName && selectedCategoryName.toLowerCase().trim() === catName.toLowerCase().trim();

                    return (
                        <button
                            key={cat.categoryId || catName}
                            type="button"
                            onClick={() => onSelectCategory(isSelected ? null : catName)}
                            className={`px-3 py-1 rounded-full text-xs shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                                isSelected
                                    ? "bg-accentGold text-black font-bold shadow-xs"
                                    : "bg-secondary/70 text-textSecondary hover:text-textPrimary border border-borderColor/60"
                            }`}
                        >
                            <span>{catName}</span>
                            {isSelected && <X className="w-3 h-3" />}
                        </button>
                    );
                })}
            </div>

            {/* ── HÀNG 4: TAGS ĐANG LỌC ACTIVE (Nếu có) ── */}
            {activeFilterCount > 0 && (
                <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
                    <span className="text-textMuted text-[11px]">Đang lọc:</span>

                    {selectedCategoryName && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accentGold/10 border border-accentGold/30 text-accentGold font-medium">
                            Danh mục: {selectedCategoryName}
                            <X className="w-3 h-3 cursor-pointer hover:opacity-75" onClick={() => onSelectCategory(null)} />
                        </span>
                    )}

                    {selectedBrandNames.map((bn) => (
                        <span key={bn} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accentGold/10 border border-accentGold/30 text-accentGold font-medium">
                            Thương hiệu: {bn}
                            <X className="w-3 h-3 cursor-pointer hover:opacity-75" onClick={() => handleToggleBrand(bn)} />
                        </span>
                    ))}

                    {(priceRange.min || priceRange.max) && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accentGold/10 border border-accentGold/30 text-accentGold font-medium">
                            Giá: {priceRange.min ? `${Number(priceRange.min).toLocaleString("vi-VN")}₫` : "0₫"} – {priceRange.max ? `${Number(priceRange.max).toLocaleString("vi-VN")}₫` : "Tối đa"}
                            <X className="w-3 h-3 cursor-pointer hover:opacity-75" onClick={() => setPriceRange({ min: "", max: "" })} />
                        </span>
                    )}

                    {search && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accentGold/10 border border-accentGold/30 text-accentGold font-medium">
                            Từ khóa: "{search}"
                            <X className="w-3 h-3 cursor-pointer hover:opacity-75" onClick={() => setSearch("")} />
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={onClearAll}
                        className="inline-flex items-center gap-1 text-[11px] text-red-500 hover:text-red-600 font-semibold underline underline-offset-2 ml-2 cursor-pointer"
                    >
                        <RotateCcw className="w-3 h-3" />
                        Xóa tất cả
                    </button>
                </div>
            )}

            {/* ── MODAL "TẤT CẢ BỘ LỌC" (Chuẩn 100% Ảnh 2 Thế Giới Di Động) ── */}
            {isAllFiltersOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
                    <div className="w-full max-w-2xl bg-primary border border-borderColor rounded-2xl shadow-2xl flex flex-col max-h-[88dvh] overflow-hidden">
                        {/* Header Modal */}
                        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-borderColor flex items-center justify-between">
                            <h3 className="text-base font-bold text-textPrimary uppercase tracking-wider flex items-center gap-2">
                                <SlidersHorizontal className="w-4 h-4 text-accentGold" />
                                <span>Tất cả bộ lọc</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsAllFiltersOpen(false)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-textSecondary hover:text-textPrimary px-2.5 py-1 rounded-lg hover:bg-secondary cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                                <span>Đóng</span>
                            </button>
                        </div>

                        {/* Nội dung cuộn được */}
                        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
                            {/* 1. THƯƠNG HIỆU */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-textPrimary uppercase tracking-wider">
                                        Thương hiệu
                                    </h4>
                                    {selectedBrandNames.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => onSelectBrands([])}
                                            className="text-[11px] text-accentGold hover:underline"
                                        >
                                            Bỏ chọn thương hiệu ({selectedBrandNames.length})
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                                    {brands.map((b) => {
                                        const bName = b.brandName || b.name;
                                        const isSelected = selectedBrandNames.includes(bName);

                                        return (
                                            <div
                                                key={b.brandId || bName}
                                                onClick={() => handleToggleBrand(bName)}
                                                className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-all ${
                                                    isSelected
                                                        ? "border-accentGold bg-accentGold/10 ring-1 ring-accentGold/40 shadow-xs"
                                                        : "border-borderColor bg-secondary/40 hover:border-textPrimary hover:bg-secondary"
                                                }`}
                                            >
                                                <div className="h-7 w-full flex items-center justify-center">
                                                    <BrandLogo
                                                        brandName={bName}
                                                        serverLogoUrl={b.logoUrl}
                                                        className="h-6 max-w-[70px] object-contain"
                                                    />
                                                </div>
                                                <span className={`text-xs font-medium truncate w-full ${isSelected ? "text-accentGold font-bold" : "text-textPrimary"}`}>
                                                    {bName}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 2. LOẠI SẢN PHẨM (DANH MỤC) */}
                            <div className="space-y-3 pt-2 border-t border-borderColor/60">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-textPrimary uppercase tracking-wider">
                                        Loại sản phẩm (Danh mục)
                                    </h4>
                                    {selectedCategoryName && (
                                        <button
                                            type="button"
                                            onClick={() => onSelectCategory(null)}
                                            className="text-[11px] text-accentGold hover:underline"
                                        >
                                            Bỏ chọn danh mục
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                    {categories.map((cat) => {
                                        const catName = cat.categoryName || cat.name;
                                        const isSelected = selectedCategoryName && selectedCategoryName.toLowerCase().trim() === catName.toLowerCase().trim();

                                        return (
                                            <div
                                                key={cat.categoryId || catName}
                                                onClick={() => onSelectCategory(isSelected ? null : catName)}
                                                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                                                    isSelected
                                                        ? "border-accentGold bg-accentGold/10 ring-1 ring-accentGold/40 shadow-xs"
                                                        : "border-borderColor bg-secondary/40 hover:border-textPrimary hover:bg-secondary"
                                                }`}
                                            >
                                                <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected ? "border-accentGold bg-accentGold" : "border-borderColor"}`}>
                                                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-black"></div>}
                                                </div>
                                                <span className={`text-xs font-medium ${isSelected ? "text-accentGold font-bold" : "text-textPrimary"}`}>
                                                    {catName}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 3. KHOẢNG GIÁ */}
                            <div className="space-y-3 pt-2 border-t border-borderColor/60">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-textPrimary uppercase tracking-wider">
                                        Khoảng giá
                                    </h4>
                                    {(priceRange.min || priceRange.max) && (
                                        <button
                                            type="button"
                                            onClick={() => setPriceRange({ min: "", max: "" })}
                                            className="text-[11px] text-accentGold hover:underline"
                                        >
                                            Đặt lại giá
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                    {QUICK_PRICES.map((qp, idx) => {
                                        const isSelected = priceRange.min === qp.min && priceRange.max === qp.max;
                                        return (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => handleSelectQuickPrice(qp)}
                                                className={`p-2.5 rounded-xl border text-xs text-center font-medium transition-all cursor-pointer ${
                                                    isSelected
                                                        ? "border-accentGold bg-accentGold/10 text-accentGold font-bold ring-1 ring-accentGold/40"
                                                        : "border-borderColor bg-secondary/40 hover:border-textPrimary hover:bg-secondary text-textPrimary"
                                                }`}
                                            >
                                                {qp.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="flex items-center gap-3 pt-2">
                                    <div className="flex-1">
                                        <label className="text-[10px] uppercase font-semibold text-textMuted mb-1 block">Từ giá (₫)</label>
                                        <input
                                            type="number"
                                            placeholder="VD: 500000"
                                            value={priceRange.min}
                                            onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                                            className="w-full px-3 py-2 rounded-xl text-xs bg-secondary/60 border border-borderColor text-textPrimary focus:outline-none focus:border-accentGold"
                                        />
                                    </div>
                                    <span className="text-textMuted mt-4">—</span>
                                    <div className="flex-1">
                                        <label className="text-[10px] uppercase font-semibold text-textMuted mb-1 block">Đến giá (₫)</label>
                                        <input
                                            type="number"
                                            placeholder="VD: 2000000"
                                            value={priceRange.max}
                                            onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                                            className="w-full px-3 py-2 rounded-xl text-xs bg-secondary/60 border border-borderColor text-textPrimary focus:outline-none focus:border-accentGold"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Modal: Bỏ chọn & Xem kết quả */}
                        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-secondary/60 border-t border-borderColor flex items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={onClearAll}
                                className="px-4 py-2.5 rounded-xl border border-borderColor text-xs font-semibold text-textSecondary hover:bg-secondary hover:text-textPrimary transition-all cursor-pointer"
                            >
                                Bỏ chọn tất cả
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsAllFiltersOpen(false)}
                                className="flex-1 sm:flex-none sm:px-8 py-2.5 rounded-xl bg-accentGold hover:bg-accentHover text-black text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                            >
                                Xem {totalProductsCount} sản phẩm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

