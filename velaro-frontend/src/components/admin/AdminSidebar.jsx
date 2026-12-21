import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import velaroCrest from "../../assets/images/velaro-gold-crest.webp";
import { ADMIN_NAV_GROUPS } from "../../constants/adminNavigation";
import { ROUTES } from "../../constants/routes";

function formatBadgeValue(count) {
    if (!count || count <= 0) return null;
    return count > 99 ? "99+" : String(count);
}

function SidebarContent({
    collapsed,
    onToggleCollapse,
    onCloseMobile,
    badgeCounts,
    isMobile = false,
}) {
    const location = useLocation();
    const currentPath = location.pathname.toLowerCase();

    return (
        <div className="flex h-full flex-col bg-white text-textPrimary transition-colors duration-300 dark:bg-[#141414]">
            {/* Brand Header */}
            <div
                className={`flex h-16 shrink-0 items-center border-b border-borderColor px-4 ${
                    collapsed && !isMobile ? "justify-center" : "justify-between"
                }`}
            >
                <Link
                    to={ROUTES.ADMIN_DASHBOARD}
                    onClick={onCloseMobile}
                    className="flex items-center gap-2.5 overflow-hidden"
                >
                    <img
                        src={velaroCrest}
                        alt="Velaro"
                        className="h-8 w-8 shrink-0 object-contain"
                    />
                    {(!collapsed || isMobile) && (
                        <div className="flex flex-col leading-none">
                            <div className="flex items-center gap-2">
                                <span className="font-luxury text-base font-bold tracking-[0.2em] text-textPrimary">
                                    VELARO
                                </span>
                                <span className="whitespace-nowrap rounded border border-accentGold/35 bg-accentGold/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accentGold">
                                    Quản trị
                                </span>
                            </div>
                            <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.18em] text-textMuted">
                                Men&apos;s Accessories
                            </span>
                        </div>
                    )}
                </Link>

                {isMobile && (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Đóng menu điều hướng"
                        className="rounded-lg p-1.5 text-textSecondary hover:bg-secondary hover:text-textPrimary cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Grouped Navigation */}
            <nav
                aria-label="Menu quản trị hệ thống"
                className="custom-scrollbar flex-1 overflow-y-auto px-3 py-4 space-y-5"
            >
                {ADMIN_NAV_GROUPS.map((group) => (
                    <div key={group.id}>
                        {(!collapsed || isMobile) ? (
                            <p className="mb-2 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-textMuted">
                                {group.title}
                            </p>
                        ) : (
                            <div className="mx-auto my-2 h-px w-6 bg-borderColor" />
                        )}

                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const isActive = currentPath.startsWith(item.path.toLowerCase());
                                const rawBadge = item.badgeKey ? badgeCounts?.[item.badgeKey] : 0;
                                const badgeText = formatBadgeValue(rawBadge);

                                const badgeClasses =
                                    item.badgeTone === "rose"
                                        ? "bg-rose-500/15 text-rose-700 border-rose-500/25 dark:text-rose-300"
                                        : "bg-amber-500/15 text-amber-800 border-amber-500/30 dark:text-amber-300";

                                return (
                                    <Link
                                        key={item.id}
                                        to={item.path}
                                        onClick={onCloseMobile}
                                        title={collapsed && !isMobile ? item.label : undefined}
                                        className={`group relative flex items-center rounded-xl transition-all duration-200 ${
                                            collapsed && !isMobile
                                                ? "justify-center px-2 py-2.5"
                                                : "justify-between px-3 py-2.5"
                                        } ${
                                            isActive
                                                ? "bg-[#f4efe7] text-textPrimary font-semibold shadow-xs dark:bg-[#22201d] dark:text-white"
                                                : "text-textSecondary hover:bg-primary hover:text-textPrimary dark:hover:bg-[#1d1d1d]"
                                        }`}
                                    >
                                        {isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-accentGold"
                                            />
                                        )}

                                        <div className="flex items-center gap-3 min-w-0">
                                            <Icon
                                                size={18}
                                                className={`shrink-0 transition-colors ${
                                                    isActive
                                                        ? "text-accentGold"
                                                        : "text-textMuted group-hover:text-textPrimary"
                                                }`}
                                            />
                                            {(!collapsed || isMobile) && (
                                                <span className="truncate text-[13px]">
                                                    {item.label}
                                                </span>
                                            )}
                                        </div>

                                        {badgeText && (!collapsed || isMobile) && (
                                            <span
                                                className={`ml-2 shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums leading-none ${badgeClasses}`}
                                            >
                                                {badgeText}
                                            </span>
                                        )}

                                        {badgeText && collapsed && !isMobile && (
                                            <span
                                                aria-label={`${badgeText} mục`}
                                                className={`absolute top-1.5 right-1.5 h-2 w-2 rounded-full ${
                                                    item.badgeTone === "rose" ? "bg-rose-500" : "bg-accentGold"
                                                }`}
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer Utilities */}
            <div className="shrink-0 border-t border-borderColor p-3 space-y-1.5">
                <Link
                    to={ROUTES.HOME}
                    onClick={onCloseMobile}
                    title={collapsed && !isMobile ? "Xem cửa hàng" : undefined}
                    className={`flex items-center rounded-xl py-2.5 text-[13px] font-medium text-textSecondary transition-colors hover:bg-primary hover:text-accentGold dark:hover:bg-[#1d1d1d] ${
                        collapsed && !isMobile ? "justify-center px-2" : "justify-between px-3"
                    }`}
                >
                    {(!collapsed || isMobile) ? (
                        <>
                            <span>Xem cửa hàng</span>
                            <ArrowUpRight size={15} className="text-textMuted" />
                        </>
                    ) : (
                        <ArrowUpRight size={17} />
                    )}
                </Link>

                {!isMobile && (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-label={collapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
                        className={`flex w-full items-center rounded-xl py-2 text-xs font-medium text-textMuted transition-colors hover:bg-primary hover:text-textPrimary dark:hover:bg-[#1d1d1d] cursor-pointer ${
                            collapsed ? "justify-center px-2" : "justify-between px-3"
                        }`}
                    >
                        {!collapsed && <span>Thu gọn menu</span>}
                        {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
                    </button>
                )}
            </div>
        </div>
    );
}

export default function AdminSidebar({
    collapsed,
    onToggleCollapse,
    mobileOpen,
    onCloseMobile,
    badgeCounts,
}) {
    return (
        <>
            {/* Desktop Sticky Adaptive Sidebar */}
            <aside
                className={`hidden lg:block shrink-0 border-r border-borderColor transition-all duration-300 sticky top-0 h-screen z-30 ${
                    collapsed ? "w-[76px]" : "w-64"
                }`}
            >
                <SidebarContent
                    collapsed={collapsed}
                    onToggleCollapse={onToggleCollapse}
                    badgeCounts={badgeCounts}
                />
            </aside>

            {/* Mobile / Tablet Slide-over Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
                        onClick={onCloseMobile}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 w-72 max-w-[85vw] h-full border-r border-borderColor shadow-2xl">
                        <SidebarContent
                            collapsed={false}
                            onCloseMobile={onCloseMobile}
                            badgeCounts={badgeCounts}
                            isMobile
                        />
                    </aside>
                </div>
            )}
        </>
    );
}
