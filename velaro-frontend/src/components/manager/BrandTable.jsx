import BrandLogo from '../common/BrandLogo';

const BrandTable = ({ brands, onEdit, onDelete }) => {
    const rowHeightClass = "h-[44px] min-h-[44px]";

    return (
        <>
            {/* Mobile Card View (< md) */}
            <div className="md:hidden space-y-3">
                {brands.length === 0 ? (
                    <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textMuted dark:bg-[#141414]">
                        Chưa có thương hiệu nào
                    </div>
                ) : (
                    brands.map((brand) => (
                        <div
                            key={brand.brandId}
                            className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]"
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-11 h-11 shrink-0 rounded-xl border border-borderColor bg-tertiary p-1.5 flex items-center justify-center overflow-hidden">
                                    <BrandLogo
                                        brandName={brand.brandName}
                                        serverLogoUrl={brand.logoUrl}
                                        className="max-w-full max-h-full w-auto h-5 object-contain text-textPrimary"
                                    />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-sm font-bold text-textPrimary truncate">{brand.brandName}</h3>
                                        <span className="shrink-0 text-xs text-textMuted tabular-nums">#{brand.brandId}</span>
                                    </div>
                                    <p className="mt-1 text-xs text-textSecondary line-clamp-2">
                                        {brand.description || "Chưa có mô tả"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-borderColor/60 pt-2">
                                <button
                                    type="button"
                                    onClick={() => onEdit(brand)}
                                    className="inline-flex h-8 items-center rounded-lg border border-blue-600/25 bg-blue-500/10 px-3 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer"
                                >
                                    Sửa
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(brand.brandId)}
                                    className="inline-flex h-8 items-center rounded-lg border border-red-600/25 bg-red-500/10 px-3 text-xs font-semibold text-red-700 dark:text-red-400 cursor-pointer"
                                >
                                    Xóa
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Desktop & Tablet Table (>= md) */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                <table className="w-full min-w-[640px] text-sm text-textSecondary">
                    <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                        <tr>
                            <th className="w-14 px-4 py-3 text-left font-semibold whitespace-nowrap">ID</th>
                            <th className="w-16 px-4 py-3 text-left font-semibold whitespace-nowrap">Logo</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Tên Thương Hiệu</th>
                            <th className="px-4 py-3 text-left font-semibold">Mô tả</th>
                            <th className="w-24 px-4 py-3 text-center font-semibold whitespace-nowrap">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {brands.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-3 py-10 text-center text-textMuted">Chưa có thương hiệu nào</td>
                            </tr>
                        ) : (
                            brands.map((brand) => (
                                <tr key={brand.brandId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                                    <td className={`px-4 py-2 align-middle whitespace-nowrap tabular-nums ${rowHeightClass}`}>{brand.brandId}</td>
                                    <td className={`px-4 py-2 align-middle ${rowHeightClass}`}>
                                        <div className="w-10 h-10 rounded-lg border border-borderColor bg-tertiary p-1.5 flex items-center justify-center overflow-hidden">
                                            <BrandLogo
                                                brandName={brand.brandName}
                                                serverLogoUrl={brand.logoUrl}
                                                className="max-w-full max-h-full w-auto h-5 object-contain text-textPrimary"
                                            />
                                        </div>
                                    </td>
                                    <td className={`px-4 py-2 align-middle font-medium text-textPrimary whitespace-nowrap ${rowHeightClass}`}>{brand.brandName}</td>
                                    <td className={`px-4 py-2 align-middle text-textSecondary max-w-[300px] truncate ${rowHeightClass}`} title={brand.description}>{brand.description}</td>
                                    <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>
                                        <div className="flex min-h-[24px] items-center justify-center gap-2">
                                            <button
                                                onClick={() => onEdit(brand)}
                                                className="p-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-500/10 rounded transition-colors cursor-pointer"
                                                title="Sửa thương hiệu"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                    />
                                                </svg>
                                            </button>

                                            <button
                                                onClick={() => onDelete(brand.brandId)}
                                                className="p-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                                                title="Xóa thương hiệu"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
};

export default BrandTable;
