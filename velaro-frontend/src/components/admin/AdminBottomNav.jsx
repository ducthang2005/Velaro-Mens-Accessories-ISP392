import { Link, useLocation } from "react-router-dom";
import { ADMIN_BOTTOM_NAV_ITEMS } from "../../constants/adminNavigation";

export default function AdminBottomNav({ badgeCounts }) {
    const location = useLocation();
    const currentPath = location.pathname.toLowerCase();

    return (
        <nav
            aria-label="Điều hướng nhanh quản trị trên di động"
            className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-borderColor bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:bg-[#141414]/95 dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)] pb-[env(safe-area-inset-bottom)]"
        >
            <div className="grid grid-cols-4 h-16">
                {ADMIN_BOTTOM_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPath.startsWith(item.path.toLowerCase());
                    const rawBadge = item.badgeKey ? Number(badgeCounts?.[item.badgeKey] || 0) : 0;
                    const badgeLabel = rawBadge > 99 ? "99+" : rawBadge > 0 ? String(rawBadge) : null;
                    const isAlertBadge = item.badgeTone === "rose";

                    return (
                        <Link
                            key={item.id}
                            to={item.path}
                            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 transition-colors ${
                                isActive
                                    ? "text-accentGold font-semibold"
                                    : "text-textSecondary hover:text-textPrimary"
                            }`}
                        >
                            {isActive && (
                                <span
                                    aria-hidden="true"
                                    className="absolute top-0 inset-x-5 h-[2.5px] rounded-b-full bg-accentGold"
                                />
                            )}

                            <div className="relative">
                                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                                {badgeLabel && (
                                    <span
                                        className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold leading-none flex items-center justify-center tabular-nums shadow-xs ${
                                            isAlertBadge
                                                ? "bg-rose-500 text-white"
                                                : "bg-accentGold text-black"
                                        }`}
                                    >
                                        {badgeLabel}
                                    </span>
                                )}
                            </div>

                            <span className="text-[11px] leading-none truncate max-w-full">
                                {item.shortLabel}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
