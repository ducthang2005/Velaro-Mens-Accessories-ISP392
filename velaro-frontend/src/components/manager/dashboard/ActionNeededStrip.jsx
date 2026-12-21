import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ROUTES } from "../../../constants/routes";

export default function ActionNeededStrip({
    pendingOrders = 0,
    pendingReturns = 0,
    lowStockCount = 0,
    loading = false,
}) {
    if (loading) {
        return (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-borderColor bg-white px-4 py-3 dark:bg-[#1a1a1a]">
                <div className="h-4 w-28 animate-pulse rounded bg-tertiary" />
                <div className="h-7 w-40 animate-pulse rounded-full bg-tertiary" />
                <div className="h-7 w-44 animate-pulse rounded-full bg-tertiary" />
            </div>
        );
    }

    const items = [
        {
            key: "orders",
            count: pendingOrders,
            label: `${pendingOrders} đơn chờ xử lý`,
            to: ROUTES.MANAGER_ORDERS,
            dotClass: "bg-amber-500",
        },
        {
            key: "returns",
            count: pendingReturns,
            label: `${pendingReturns} yêu cầu hoàn trả`,
            to: ROUTES.MANAGER_RETURNS,
            dotClass: "bg-rose-500",
        },
        {
            key: "stock",
            count: lowStockCount,
            label: `${lowStockCount} SKU sắp hết kho`,
            to: ROUTES.MANAGER_INVENTORY,
            dotClass: "bg-orange-500",
        },
    ].filter((item) => item.count > 0);

    return (
        <div className="relative overflow-hidden rounded-2xl border border-borderColor bg-white px-4 py-3 shadow-xs transition-colors dark:bg-[#1a1a1a]">
            <span
                aria-hidden="true"
                className="absolute left-0 top-0 bottom-0 w-1 bg-accentGold"
            />
            <div className="flex flex-wrap items-center gap-2.5 pl-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-textSecondary mr-1">
                    Cần xử lý ngay:
                </span>

                {items.length === 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={14} />
                        Mọi đơn hàng và tồn kho đều đang ở trạng thái ổn định
                    </span>
                ) : (
                    items.map((item) => (
                        <Link
                            key={item.key}
                            to={item.to}
                            className="group inline-flex items-center gap-2 rounded-full border border-borderColor bg-primary px-3 py-1.5 text-xs font-medium text-textPrimary transition-all hover:border-accentGold hover:text-accentGold dark:bg-[#222222]"
                        >
                            <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />
                            <span className="tabular-nums">{item.label}</span>
                            <ArrowRight
                                size={13}
                                className="text-textMuted transition-transform group-hover:translate-x-0.5 group-hover:text-accentGold"
                            />
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
}
