import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Package } from "lucide-react";
import { ROUTES } from "../../../constants/routes";

export default function InventorySpotlightCard({
    lowStockItems = [],
    spotlightProducts = [],
    loading = false,
}) {
    const [tab, setTab] = useState("low_stock"); // "low_stock" | "spotlight"

    return (
        <div className="flex h-full flex-col justify-between rounded-2xl border border-borderColor bg-white p-5 shadow-xs transition-colors dark:bg-[#1a1a1a]">
            <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-xl border border-borderColor bg-primary p-1 text-xs dark:bg-[#141414]">
                        <button
                            type="button"
                            onClick={() => setTab("low_stock")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                                tab === "low_stock"
                                    ? "bg-textPrimary text-primary shadow-xs"
                                    : "text-textSecondary hover:text-textPrimary"
                            }`}
                        >
                            <AlertTriangle size={12} />
                            <span>Sắp hết hàng</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab("spotlight")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                                tab === "spotlight"
                                    ? "bg-textPrimary text-primary shadow-xs"
                                    : "text-textSecondary hover:text-textPrimary"
                            }`}
                        >
                            <Package size={12} />
                            <span>Sản phẩm mới</span>
                        </button>
                    </div>

                    <Link
                        to={tab === "low_stock" ? ROUTES.MANAGER_INVENTORY : ROUTES.MANAGER_PRODUCTS}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-accentGold hover:text-accentHover transition-colors"
                    >
                        <span>{tab === "low_stock" ? "Nhập kho" : "Quản lý"}</span>
                        <ArrowRight size={13} />
                    </Link>
                </div>

                {loading ? (
                    <div className="space-y-3 py-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="flex items-center justify-between gap-3 py-1.5 animate-pulse">
                                <div className="space-y-1.5">
                                    <div className="h-3.5 w-36 rounded bg-tertiary" />
                                    <div className="h-3 w-24 rounded bg-tertiary" />
                                </div>
                                <div className="h-5 w-14 rounded-full bg-tertiary" />
                            </div>
                        ))}
                    </div>
                ) : tab === "low_stock" ? (
                    lowStockItems.length === 0 ? (
                        <div className="flex h-44 flex-col items-center justify-center text-center text-xs text-textMuted">
                            <p className="font-medium text-textSecondary">
                                Không có SKU nào dưới ngưỡng tồn kho (≤ 5)
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-borderColor/60">
                            {lowStockItems.map((item) => {
                                const qty = Number(item.quantity ?? 0);
                                const badgeClass =
                                    qty <= 0
                                        ? "bg-red-500/15 text-red-700 border-red-600/30 dark:text-red-400"
                                        : "bg-amber-500/15 text-amber-800 border-amber-600/30 dark:text-amber-300";
                                return (
                                    <div
                                        key={item.inventoryId || item.variantId}
                                        className="flex items-center justify-between gap-3 py-2.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-textPrimary">
                                                {item.productName || "Sản phẩm"}
                                            </p>
                                            <p className="mt-0.5 truncate text-[11px] text-textMuted">
                                                SKU: {item.variantSku || "N/A"}
                                                {item.variantColor ? ` · ${item.variantColor}` : ""}
                                                {item.variantSize ? ` · ${item.variantSize}` : ""}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${badgeClass}`}
                                        >
                                            {qty <= 0 ? "Hết hàng" : `Còn ${qty}`}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )
                ) : spotlightProducts.length === 0 ? (
                    <div className="flex h-44 items-center justify-center text-xs text-textMuted">
                        Chưa có dữ liệu sản phẩm
                    </div>
                ) : (
                    <div className="divide-y divide-borderColor/60">
                        {spotlightProducts.map((product) => {
                            const thumb =
                                product.thumbnailUrl ||
                                product.imageUrl ||
                                product.images?.[0]?.imageUrl;
                            const isActive = product.status === "active";
                            return (
                                <div
                                    key={product.productId}
                                    className="flex items-center justify-between gap-3 py-2.5"
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        {thumb ? (
                                            <img
                                                src={thumb}
                                                alt={product.productName}
                                                className="h-9 w-9 shrink-0 rounded-lg border border-borderColor object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-borderColor bg-primary text-textMuted dark:bg-[#141414]">
                                                <Package size={15} />
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-textPrimary">
                                                {product.productName}
                                            </p>
                                            <p className="mt-0.5 truncate text-[11px] text-textMuted">
                                                {product.categoryName || "Phụ kiện"}{" "}
                                                {product.brandName ? `· ${product.brandName}` : ""}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                            isActive
                                                ? "bg-emerald-500/15 text-emerald-800 border-emerald-600/30 dark:text-emerald-300"
                                                : "bg-red-500/15 text-red-700 border-red-600/30 dark:text-red-400"
                                        }`}
                                    >
                                        {isActive ? "Đang bán" : "Tạm ẩn"}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
