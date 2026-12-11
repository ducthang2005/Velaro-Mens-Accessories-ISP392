export default function VelaroLoader({
    label = "Đang tải dữ liệu...",
    minHeight = "min-h-[65vh]",
    compact = false,
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            className={`w-full ${compact ? "py-10" : minHeight} flex flex-col items-center justify-center px-4 text-center`}
        >
            <div className="relative flex items-center justify-center w-14 h-14">
                <div className="absolute inset-0 rounded-full border-2 border-[#c2a45a]/20 border-t-[#c2a45a] animate-spin" />
                <div className="absolute inset-1.5 rounded-full border border-[#c2a45a]/15 border-b-[#c2a45a]/70 animate-spin [animation-direction:reverse] [animation-duration:1.4s]" />
                <span className="font-luxury text-lg font-bold text-[#c2a45a] select-none">
                    V
                </span>
            </div>
            <p className="mt-4 text-xs sm:text-sm font-medium tracking-wide text-textSecondary">
                {label}
            </p>
            <div className="mt-2.5 w-28 h-[2px] rounded-full velaro-shimmer" />
        </div>
    );
}

export function OrderListSkeleton({ cards = 3 }) {
    return (
        <div className="bg-primary min-h-screen text-textPrimary antialiased">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
                <div className="h-9 sm:h-10 w-56 rounded-lg velaro-shimmer mb-3" />
                <div className="h-4 w-72 max-w-full rounded velaro-shimmer mb-8" />

                <div className="border border-borderColor rounded-lg overflow-hidden mb-5 bg-secondary/40">
                    <div className="flex gap-3 p-3 border-b border-borderColor overflow-hidden">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <div key={idx} className="h-6 w-24 rounded-md velaro-shimmer shrink-0" />
                        ))}
                    </div>
                    <div className="p-3">
                        <div className="h-5 w-72 max-w-full rounded velaro-shimmer" />
                    </div>
                </div>

                <div className="space-y-4">
                    {Array.from({ length: cards }).map((_, idx) => (
                        <div
                            key={idx}
                            className="rounded-xl border border-borderColor bg-secondary/50 overflow-hidden"
                        >
                            <div className="px-4 sm:px-6 py-3.5 border-b border-borderColor flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="h-4 w-32 rounded velaro-shimmer" />
                                    <div className="h-3 w-20 rounded velaro-shimmer hidden sm:block" />
                                </div>
                                <div className="h-6 w-24 rounded-full velaro-shimmer" />
                            </div>
                            <div className="p-4 sm:px-6 space-y-3">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl velaro-shimmer shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 w-3/4 rounded velaro-shimmer" />
                                        <div className="h-3 w-1/3 rounded velaro-shimmer" />
                                    </div>
                                    <div className="h-4 w-20 rounded velaro-shimmer hidden sm:block" />
                                </div>
                            </div>
                            <div className="px-4 sm:px-6 py-3.5 border-t border-borderColor flex items-center justify-between gap-3 bg-primary/30">
                                <div className="h-4 w-32 rounded velaro-shimmer" />
                                <div className="flex gap-2">
                                    <div className="h-8 w-24 rounded-lg velaro-shimmer" />
                                    <div className="h-8 w-24 rounded-lg velaro-shimmer" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function OrderDetailSkeleton() {
    return (
        <div className="max-w-5xl mx-auto p-6 md:p-10 mt-10 mb-20 bg-primary rounded-xl border border-borderColor">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-borderColor pb-8 mb-8 gap-4">
                <div className="space-y-3">
                    <div className="h-8 w-64 rounded-lg velaro-shimmer" />
                    <div className="h-4 w-48 rounded velaro-shimmer" />
                </div>
                <div className="h-9 w-40 rounded velaro-shimmer" />
            </div>

            <div className="bg-secondary rounded-lg p-6 md:p-8 border border-borderColor mb-8">
                <div className="h-4 w-40 rounded velaro-shimmer mb-6" />
                <div className="grid grid-cols-5 gap-4">
                    {Array.from({ length: 5 }).map((_, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-2.5">
                            <div className="w-12 h-12 rounded-full velaro-shimmer" />
                            <div className="h-3 w-20 rounded velaro-shimmer" />
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-secondary rounded-lg p-8 border border-borderColor h-52 space-y-4">
                    <div className="h-4 w-40 rounded velaro-shimmer" />
                    <div className="h-4 w-full rounded velaro-shimmer" />
                    <div className="h-4 w-2/3 rounded velaro-shimmer" />
                </div>
                <div className="bg-secondary rounded-lg p-8 border border-borderColor h-52 space-y-4">
                    <div className="h-4 w-32 rounded velaro-shimmer" />
                    <div className="h-4 w-full rounded velaro-shimmer" />
                    <div className="h-7 w-40 rounded velaro-shimmer" />
                </div>
            </div>

            <div className="bg-secondary rounded-lg border border-borderColor p-6 space-y-3">
                {Array.from({ length: 2 }).map((_, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg velaro-shimmer shrink-0" />
                        <div className="flex-1 h-4 rounded velaro-shimmer" />
                        <div className="w-24 h-4 rounded velaro-shimmer" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export function ProductGridSkeleton({ count = 4 }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="rounded-xl border border-borderColor bg-secondary/40 overflow-hidden p-3 space-y-3"
                >
                    <div className="aspect-[4/5] w-full rounded-lg velaro-shimmer" />
                    <div className="h-4 w-4/5 rounded velaro-shimmer" />
                    <div className="h-4 w-1/2 rounded velaro-shimmer" />
                </div>
            ))}
        </div>
    );
}

export function TablePageSkeleton({ rows = 6, title }) {
    return (
        <div className="p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                    {title ? (
                        <h2 className="text-xl font-semibold text-textPrimary">{title}</h2>
                    ) : (
                        <div className="h-7 w-52 rounded-lg velaro-shimmer" />
                    )}
                    <div className="h-3.5 w-64 max-w-full rounded velaro-shimmer" />
                </div>
                <div className="h-9 w-36 rounded-lg velaro-shimmer" />
            </div>

            <div className="bg-secondary border border-borderColor rounded-xl overflow-hidden">
                <div className="p-4 border-b border-borderColor flex flex-wrap gap-3">
                    <div className="h-9 w-64 max-w-full rounded-lg velaro-shimmer" />
                    <div className="h-9 w-32 rounded-lg velaro-shimmer" />
                </div>
                <div className="divide-y divide-borderColor">
                    {Array.from({ length: rows }).map((_, idx) => (
                        <div key={idx} className="px-4 py-4 flex items-center gap-4">
                            <div className="h-4 w-12 rounded velaro-shimmer shrink-0" />
                            <div className="h-4 flex-1 rounded velaro-shimmer" />
                            <div className="h-4 w-28 rounded velaro-shimmer hidden sm:block" />
                            <div className="h-6 w-20 rounded-full velaro-shimmer" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
