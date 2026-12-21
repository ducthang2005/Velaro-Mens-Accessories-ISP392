import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ArrowUpRight,
    ChevronDown,
    ChevronRight,
    LogOut,
    Menu,
    Moon,
    Sun,
} from "lucide-react";
import { getStaffNavByPath } from "../../constants/staffNavigation";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import NotificationBell from "../notification/NotificationBell";

function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "NV";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StaffTopbar({ onOpenMobileMenu }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const activeNav = useMemo(
        () => getStaffNavByPath(location.pathname),
        [location.pathname]
    );

    const [accountOpen, setAccountOpen] = useState(false);
    const accountRef = useRef(null);

    const accountName =
        user?.fullName?.trim() || user?.email?.split("@")[0] || "Nhân viên";
    const initials = getInitials(accountName);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setAccountOpen(false);
            }
        };
        const handleOutside = (e) => {
            if (accountRef.current && !accountRef.current.contains(e.target)) {
                setAccountOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleOutside);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleOutside);
        };
    }, []);

    const handleLogout = () => {
        setAccountOpen(false);
        logout();
        navigate(ROUTES.LOGIN);
    };

    return (
        <header className="sticky top-0 z-20 flex h-14 sm:h-16 shrink-0 items-center justify-between gap-3 border-b border-borderColor bg-white/95 px-3.5 backdrop-blur-md transition-colors duration-300 sm:px-6 dark:bg-[#141414]/95">
            {/* Left: Mobile drawer trigger + Breadcrumb */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <button
                    type="button"
                    onClick={onOpenMobileMenu}
                    aria-label="Mở menu nhân viên"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderColor bg-primary text-textPrimary transition-colors hover:border-accentGold lg:hidden cursor-pointer dark:bg-[#1c1c1c]"
                >
                    <Menu size={18} />
                </button>

                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
                    <Link
                        to={ROUTES.STAFF_DASHBOARD}
                        className="hidden sm:inline text-textMuted hover:text-accentGold transition-colors shrink-0"
                    >
                        Nhân viên
                    </Link>
                    <ChevronRight size={14} className="hidden sm:inline text-textMuted shrink-0" />
                    <span className="truncate font-semibold text-textPrimary">
                        {activeNav.breadcrumb}
                    </span>
                </nav>
            </div>

            {/* Right: Theme Toggle + Notifications + Account */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
                    title={theme === "dark" ? "Chuyển sang Light mode" : "Chuyển sang Dark mode"}
                    className="inline-flex h-9 items-center gap-2 rounded-xl border border-borderColor bg-primary px-2.5 text-xs font-medium text-textPrimary transition-colors hover:border-accentGold hover:text-accentGold cursor-pointer dark:bg-[#1c1c1c]"
                >
                    {theme === "dark" ? (
                        <>
                            <Sun size={15} className="text-accentGold" />
                            <span className="hidden xl:inline">Sáng</span>
                        </>
                    ) : (
                        <>
                            <Moon size={15} className="text-textSecondary" />
                            <span className="hidden xl:inline">Tối</span>
                        </>
                    )}
                </button>

                <div className="flex items-center justify-center rounded-xl border border-borderColor bg-primary px-1.5 py-1 dark:bg-[#1c1c1c]">
                    <NotificationBell />
                </div>

                {/* Account Menu */}
                <div ref={accountRef} className="relative">
                    <button
                        type="button"
                        onClick={() => setAccountOpen((prev) => !prev)}
                        className="flex items-center gap-2 rounded-xl border border-borderColor bg-primary py-1 pl-1.5 pr-2 sm:pr-2.5 transition-colors hover:border-accentGold/70 cursor-pointer dark:bg-[#1c1c1c]"
                    >
                        {user?.avatarUrl ? (
                            <img
                                src={user.avatarUrl}
                                alt={accountName}
                                className="h-7 w-7 rounded-lg object-cover border border-borderColor"
                            />
                        ) : (
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accentGold/15 text-[11px] font-bold text-accentGold">
                                {initials}
                            </span>
                        )}
                        <span className="hidden sm:block max-w-[140px] truncate text-xs font-semibold text-textPrimary">
                            {accountName}
                        </span>
                        <ChevronDown
                            size={14}
                            className={`text-textMuted transition-transform ${
                                accountOpen ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    {accountOpen && (
                        <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-borderColor bg-white p-2 shadow-xl z-50 dark:bg-[#1a1a1a]">
                            <div className="border-b border-borderColor px-3 py-2.5 mb-1.5">
                                <p className="truncate text-sm font-semibold text-textPrimary">
                                    {accountName}
                                </p>
                                <p className="truncate text-xs text-textMuted">
                                    {user?.email || "staff@velaro.vn"}
                                </p>
                                <span className="mt-1.5 inline-block rounded-full border border-accentGold/30 bg-accentGold/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accentGold">
                                    Nhân viên vận hành
                                </span>
                            </div>

                            <Link
                                to={ROUTES.HOME}
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-textSecondary transition-colors hover:bg-secondary hover:text-textPrimary"
                            >
                                <span>Xem cửa hàng công khai</span>
                                <ArrowUpRight size={14} />
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400 cursor-pointer"
                            >
                                <LogOut size={14} />
                                <span>Đăng xuất</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
