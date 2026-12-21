import { useState } from "react";
import {
    Area,
    Bar,
    CartesianGrid,
    ComposedChart,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { AlertCircle, BarChart3, Loader2 } from "lucide-react";
import {
    formatCompactVND,
    formatVND,
} from "../../../utils/managerDashboardAnalytics";

function ChartTooltip({ active, payload, mode, range }) {
    if (!active || !payload || payload.length === 0) return null;
    const row = payload[0]?.payload;
    if (!row) return null;

    const prevTitle = range === "year" ? "Cùng kỳ năm trước" : "Kỳ trước";

    return (
        <div className="rounded-xl border border-borderColor bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-sm dark:bg-[#141414]/95">
            <p className="mb-1.5 border-b border-borderColor pb-1 text-xs font-bold text-textPrimary">
                {row.label || row.name}
            </p>
            <div className="space-y-1 text-xs">
                <p className="flex items-center justify-between gap-4 text-textSecondary">
                    <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-accentGold" />
                        Doanh thu:
                    </span>
                    <span className="font-semibold text-textPrimary tabular-nums">
                        {formatVND(row.revenue)}
                    </span>
                </p>

                {mode === "orders" ? (
                    <p className="flex items-center justify-between gap-4 text-textSecondary">
                        <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-xs bg-[#b8ad9e]" />
                            Đơn hàng:
                        </span>
                        <span className="font-semibold text-textPrimary tabular-nums">
                            {row.ordersCount} đơn
                        </span>
                    </p>
                ) : (
                    <p className="flex items-center justify-between gap-4 text-textSecondary">
                        <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-textMuted" />
                            {prevTitle}:
                        </span>
                        <span className="font-semibold text-textPrimary tabular-nums">
                            {formatVND(row.previous)}
                        </span>
                    </p>
                )}
            </div>
        </div>
    );
}

export default function RevenueOrdersChart({
    data = [],
    range = "year",
    loading = false,
    isRefreshing = false,
    fetchError = false,
    onRetry,
}) {
    const [mode, setMode] = useState("orders"); // "orders" | "compare"
    const hasData = Array.isArray(data) && data.length > 0;

    return (
        <div className="rounded-2xl border border-borderColor bg-white p-5 shadow-xs transition-colors dark:bg-[#1a1a1a]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-textPrimary">
                        <BarChart3 size={16} className="text-accentGold" />
                        <span>Doanh thu &amp; Đơn hàng</span>
                    </h3>
                    <p className="mt-0.5 text-xs text-textMuted">
                        {mode === "orders"
                            ? "Đường doanh thu kết hợp cột số lượng đơn hàng"
                            : range === "year"
                                ? "Đối chiếu doanh thu năm nay với cùng kỳ năm trước"
                                : "Đối chiếu doanh thu kỳ này với kỳ liền trước"}
                    </p>
                </div>

                <div className="inline-flex rounded-xl border border-borderColor bg-primary p-1 text-xs dark:bg-[#141414]">
                    <button
                        type="button"
                        onClick={() => setMode("orders")}
                        className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                            mode === "orders"
                                ? "bg-textPrimary text-primary shadow-xs"
                                : "text-textSecondary hover:text-textPrimary"
                        }`}
                    >
                        Doanh thu &amp; Đơn
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("compare")}
                        className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                            mode === "compare"
                                ? "bg-textPrimary text-primary shadow-xs"
                                : "text-textSecondary hover:text-textPrimary"
                        }`}
                    >
                        {range === "year" ? "So sánh năm trước" : "So sánh kỳ trước"}
                    </button>
                </div>
            </div>

            <div
                className={`h-72 w-full transition-opacity duration-200 ${
                    isRefreshing ? "opacity-65" : "opacity-100"
                }`}
            >
                {loading ? (
                    <div className="relative flex h-full w-full flex-col justify-end rounded-xl border border-borderColor/60 bg-primary/50 p-4">
                        <div className="flex h-40 items-end justify-between gap-2.5 animate-pulse">
                            {[38, 62, 46, 74, 52, 84, 58, 68].map((h, i) => (
                                <div
                                    key={i}
                                    style={{ height: `${h}%` }}
                                    className="flex-1 rounded-t-md bg-tertiary"
                                />
                            ))}
                        </div>
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs font-medium text-textSecondary">
                            <Loader2 size={20} className="animate-spin text-accentGold" />
                            <span>Đang tải biểu đồ doanh thu...</span>
                        </div>
                    </div>
                ) : fetchError && !hasData ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                        <AlertCircle size={24} className="text-red-500" />
                        <p className="text-sm text-textSecondary">
                            Không thể tải dữ liệu biểu đồ doanh thu.
                        </p>
                        {onRetry && (
                            <button
                                type="button"
                                onClick={onRetry}
                                className="rounded-lg border border-borderColor bg-primary px-3 py-1.5 text-xs font-semibold text-textPrimary hover:border-accentGold hover:text-accentGold cursor-pointer"
                            >
                                Thử lại
                            </button>
                        )}
                    </div>
                ) : hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                            data={data}
                            margin={{ top: 14, right: 8, left: 0, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient id="velaroGoldArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#a77d45" stopOpacity={0.28} />
                                    <stop offset="95%" stopColor="#a77d45" stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="var(--border-color)"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="name"
                                stroke="var(--text-muted)"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                interval={range === "30d" ? 4 : 0}
                            />
                            <YAxis
                                yAxisId="rev"
                                stroke="var(--text-muted)"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                width={64}
                                tickFormatter={(val) => formatCompactVND(val).replace(" ", "\u00A0")}
                                domain={[
                                    0,
                                    (dataMax) => Math.max(1000, Math.ceil((dataMax || 0) * 1.15)),
                                ]}
                            />
                            {mode === "orders" && (
                                <YAxis
                                    yAxisId="orders"
                                    orientation="right"
                                    hide
                                    domain={[
                                        0,
                                        (dataMax) => Math.max(5, Math.ceil((dataMax || 0) * 1.35)),
                                    ]}
                                />
                            )}
                            <Tooltip
                                content={<ChartTooltip mode={mode} range={range} />}
                                cursor={{ stroke: "var(--border-hover)", strokeDasharray: "3 3" }}
                            />
                            {mode === "orders" && (
                                <Bar
                                    yAxisId="orders"
                                    dataKey="ordersCount"
                                    barSize={range === "30d" ? 8 : 18}
                                    radius={[6, 6, 0, 0]}
                                    fill="var(--border-color)"
                                    fillOpacity={0.75}
                                />
                            )}
                            {mode === "compare" && (
                                <Line
                                    yAxisId="rev"
                                    type="monotone"
                                    dataKey="previous"
                                    stroke="var(--text-muted)"
                                    strokeWidth={1.75}
                                    strokeDasharray="4 4"
                                    dot={false}
                                />
                            )}
                            <Area
                                yAxisId="rev"
                                type="monotone"
                                dataKey="revenue"
                                stroke="#a77d45"
                                strokeWidth={2.5}
                                fillOpacity={1}
                                fill="url(#velaroGoldArea)"
                                activeDot={{ r: 5, strokeWidth: 2, stroke: "#ffffff", fill: "#a77d45" }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-textMuted">
                        Chưa có dữ liệu doanh thu trong kỳ này
                    </div>
                )}
            </div>
        </div>
    );
}
