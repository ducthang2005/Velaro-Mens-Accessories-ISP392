import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { ROUTES } from "../../../constants/routes";
import { getOrderStatusMeta } from "../../../constants/orderStatus";
import { formatVND, parseDateValue } from "../../../utils/managerDashboardAnalytics";

function formatShortDate(dt) {
    const parsed = parseDateValue(dt);
    if (!parsed) return "—";
    return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    }).format(parsed);
}

export default function RecentOrdersCard({ orders = [], loading = false }) {
    return (
        <div className="rounded-2xl border border-borderColor bg-white p-5 shadow-xs transition-colors dark:bg-[#1a1a1a]">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-textPrimary">
                        <ShoppingBag size={16} className="text-accentGold" />
                        <span>Đơn hàng gần đây</span>
                    </h3>
                    <p className="mt-0.5 text-xs text-textMuted">
                        5 đơn mới nhất được ghi nhận trên hệ thống
                    </p>
                </div>

                <Link
                    to={ROUTES.MANAGER_ORDERS}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accentGold hover:text-accentHover transition-colors"
                >
                    <span>Xem tất cả</span>
                    <ArrowRight size={13} />
                </Link>
            </div>

            {loading ? (
                <div className="space-y-3 py-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center justify-between gap-3 py-1.5 animate-pulse">
                            <div className="h-4 w-24 rounded bg-tertiary" />
                            <div className="h-4 w-28 rounded bg-tertiary" />
                            <div className="h-5 w-20 rounded-full bg-tertiary" />
                        </div>
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-sm text-textMuted">
                    Chưa có đơn hàng nào
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="border-b border-borderColor text-[11px] uppercase tracking-wider text-textMuted">
                                <th className="pb-2.5 pr-3 font-semibold">Mã đơn</th>
                                <th className="pb-2.5 px-3 font-semibold">Thời gian</th>
                                <th className="pb-2.5 px-3 font-semibold text-right">Tổng tiền</th>
                                <th className="pb-2.5 pl-3 font-semibold text-right">Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor/60">
                            {orders.map((order) => {
                                const meta = getOrderStatusMeta(order.orderStatus);
                                return (
                                    <tr
                                        key={order.orderId || order.orderCode}
                                        className="transition-colors hover:bg-primary/60 dark:hover:bg-[#222222]"
                                    >
                                        <td className="py-3 pr-3 font-semibold text-textPrimary tabular-nums whitespace-nowrap">
                                            #{order.orderCode || order.orderId}
                                        </td>
                                        <td className="py-3 px-3 text-textSecondary tabular-nums whitespace-nowrap">
                                            {formatShortDate(order.createdAt)}
                                        </td>
                                        <td className="py-3 px-3 text-right font-semibold text-textPrimary tabular-nums whitespace-nowrap">
                                            {formatVND(order.totalAmount ?? order.totalPrice ?? 0)}
                                        </td>
                                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                                            <span
                                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                                            >
                                                {meta.label}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
