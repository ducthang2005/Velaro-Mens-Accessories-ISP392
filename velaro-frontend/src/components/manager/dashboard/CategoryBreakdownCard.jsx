import { Box, Loader2 } from "lucide-react";

export default function CategoryBreakdownCard({
    breakdown = { items: [], totalCategories: 0, totalProducts: 0 },
    loading = false,
    isRefreshing = false,
}) {
    const { items = [], totalCategories = 0, totalProducts = 0 } = breakdown;

    return (
        <div className="flex h-full flex-col justify-between rounded-2xl border border-borderColor bg-white p-5 shadow-xs transition-colors dark:bg-[#1a1a1a]">
            <div>
                <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                        <h3 className="flex items-center gap-2 text-sm font-bold text-textPrimary">
                            <Box size={16} className="text-accentGold" />
                            <span>Tỷ trọng danh mục</span>
                        </h3>
                        <p className="mt-0.5 text-xs text-textMuted tabular-nums">
                            {totalProducts} sản phẩm · {totalCategories} danh mục
                        </p>
                    </div>
                </div>

                <div
                    className={`space-y-3.5 transition-opacity duration-200 ${
                        isRefreshing ? "opacity-65" : "opacity-100"
                    }`}
                >
                    {loading ? (
                        <div className="space-y-3.5 py-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="space-y-1.5 animate-pulse">
                                    <div className="flex justify-between">
                                        <div className="h-3.5 w-28 rounded bg-tertiary" />
                                        <div className="h-3.5 w-16 rounded bg-tertiary" />
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-tertiary" />
                                </div>
                            ))}
                            <div className="flex items-center justify-center gap-2 pt-2 text-xs text-textSecondary">
                                <Loader2 size={15} className="animate-spin text-accentGold" />
                                <span>Đang phân tích danh mục...</span>
                            </div>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="flex h-48 items-center justify-center text-sm text-textMuted">
                            Chưa có dữ liệu danh mục
                        </div>
                    ) : (
                        items.map((cat) => (
                            <div key={cat.name} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="truncate font-medium text-textPrimary">
                                        {cat.name}
                                    </span>
                                    <span className="shrink-0 text-textSecondary tabular-nums">
                                        <strong className="font-semibold text-textPrimary">
                                            {cat.count} SP
                                        </strong>{" "}
                                        ({cat.percent}%)
                                    </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary dark:bg-[#262626]">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${Math.max(cat.percent, 4)}%`,
                                            backgroundColor: cat.color,
                                        }}
                                    />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-borderColor pt-4">
                <div className="rounded-xl border border-borderColor bg-primary px-3.5 py-2.5 dark:bg-[#141414]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-textMuted">
                        Tổng sản phẩm
                    </p>
                    <p className="mt-1 text-lg font-bold text-textPrimary tabular-nums">
                        {loading ? "—" : totalProducts}
                    </p>
                </div>
                <div className="rounded-xl border border-borderColor bg-primary px-3.5 py-2.5 dark:bg-[#141414]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-textMuted">
                        Danh mục hiện có
                    </p>
                    <p className="mt-1 text-lg font-bold text-textPrimary tabular-nums">
                        {loading ? "—" : totalCategories}
                    </p>
                </div>
            </div>
        </div>
    );
}
