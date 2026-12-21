import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { formatVND } from "../../../utils/managerDashboardAnalytics";

function MiniSparkline({ points = [] }) {
    const safePoints = points.length >= 2 ? points : [0, 0];
    const max = Math.max(...safePoints, 1);
    const min = Math.min(...safePoints, 0);
    const span = max - min || 1;
    const width = 72;
    const height = 28;

    const coords = safePoints
        .map((val, idx) => {
            const x = (idx / (safePoints.length - 1)) * width;
            const y = height - ((val - min) / span) * (height - 6) - 3;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-7 w-[72px] shrink-0 overflow-visible"
            aria-hidden="true"
        >
            <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={coords}
                className="text-accentGold"
            />
        </svg>
    );
}

function DeltaBadge({ delta, label }) {
    const direction = delta?.direction || "flat";
    const text = delta?.text || "0%";

    const style =
        direction === "up"
            ? "bg-emerald-500/12 text-emerald-700 border-emerald-600/25 dark:text-emerald-300"
            : direction === "down"
                ? "bg-rose-500/12 text-rose-700 border-rose-600/25 dark:text-rose-300"
                : "bg-tertiary/70 text-textSecondary border-borderColor";

    const Icon =
        direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;

    return (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold tabular-nums ${style}`}
            >
                <Icon size={12} />
                {text}
            </span>
            {label && <span className="text-textMuted truncate">{label}</span>}
        </div>
    );
}

export default function KpiCardsRow({
    metrics,
    loading = false,
    isRefreshing = false,
}) {
    const cards = [
        {
            id: "revenue",
            title: "Doanh thu thuần",
            value: formatVND(metrics?.totalRevenue || 0),
            delta: metrics?.revenueDelta,
            subLabel: metrics?.revenueComparisonLabel || "so với kỳ trước",
            hasSparkline: true,
        },
        {
            id: "orders",
            title: "Đơn hàng hợp lệ",
            value: String(metrics?.validOrders ?? 0),
            delta: metrics?.ordersDelta,
            subLabel: `${metrics?.completedOrders ?? 0} hoàn tất · ${metrics?.pendingOrdersBacklog ?? 0} chờ`,
        },
        {
            id: "aov",
            title: "Giá trị đơn TB (AOV)",
            value: formatVND(metrics?.aov || 0),
            delta: metrics?.aovDelta,
            subLabel: "trên mỗi đơn hợp lệ",
        },
        {
            id: "customers",
            title: "Khách hàng",
            value: String(metrics?.totalUsers ?? 0),
            customSub:
                metrics?.newUsersCount !== null && metrics?.newUsersCount !== undefined
                    ? {
                          badge: `+${metrics.newUsersCount} mới`,
                          text: "trong kỳ đã chọn",
                      }
                    : {
                          badge: "Đã đăng ký",
                          text: "trên hệ thống Velaro",
                      },
        },
    ];

    return (
        <div
            className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 transition-opacity duration-200 ${
                isRefreshing ? "opacity-70" : "opacity-100"
            }`}
        >
            {cards.map((card) => (
                <div
                    key={card.id}
                    className="rounded-2xl border border-borderColor bg-white p-5 shadow-xs transition-colors hover:border-borderHover dark:bg-[#1a1a1a]"
                >
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-textMuted">
                        {card.title}
                    </p>

                    {loading ? (
                        <div className="mt-3 space-y-3 animate-pulse">
                            <div className="h-8 w-36 rounded-lg bg-tertiary" />
                            <div className="h-4 w-40 rounded bg-tertiary" />
                        </div>
                    ) : (
                        <>
                            <div className="mt-2.5 flex items-end justify-between gap-2">
                                <span className="text-2xl font-bold tracking-tight text-textPrimary tabular-nums sm:text-[26px]">
                                    {card.value}
                                </span>
                                {card.hasSparkline && (
                                    <MiniSparkline points={metrics?.sparkline} />
                                )}
                            </div>

                            {card.customSub ? (
                                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                    <span className="inline-flex items-center rounded-full border border-emerald-600/25 bg-emerald-500/12 px-2 py-0.5 font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                                        {card.customSub.badge}
                                    </span>
                                    <span className="text-textMuted truncate">
                                        {card.customSub.text}
                                    </span>
                                </div>
                            ) : (
                                <DeltaBadge delta={card.delta} label={card.subLabel} />
                            )}
                        </>
                    )}
                </div>
            ))}
        </div>
    );
}
