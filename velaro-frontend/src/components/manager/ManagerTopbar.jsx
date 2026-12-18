import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ArrowUpRight,
    ChevronDown,
    ChevronRight,
    Command,
    LogOut,
    Menu,
    Moon,
    Search,
    Sun,
    X,
} from "lucide-react";
import { MANAGER_NAV_ITEMS, getManagerNavByPath } from "../../constants/managerNavigation";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import NotificationBell from "../notification/NotificationBell";

function normalizeVietnamese(str = "") {
    return str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
}

function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "MG";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ManagerTopbar({ onOpenMobileMenu }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const activeNav = useMemo(
        () => getManagerNavByPath(location.pathname),
        [location.pathname]
    );

    const [commandOpen, setCommandOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [accountOpen, setAccountOpen] = useState(false);

    const commandInputRef = useRef(null);
    const accountRef = useRef(null);

    const accountName =
        user?.fullName?.trim() || user?.email?.split("@")[0] || "Quản lý";
    const initials = getInitials(accountName);

    const filteredModules = useMemo(() => {
        const q = normalizeVietnamese(query.trim());
        if (!q) return MANAGER_NAV_ITEMS;
        return MANAGER_NAV_ITEMS.filter((item) => {
            const haystack = normalizeVietnamese(
                `${item.label} ${item.breadcrumb} ${item.description} ${(item.keywords || []).join(" ")}`
            );
            return haystack.includes(q);
        });
    }, [query]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setCommandOpen((prev) => !prev);
                setQuery("");
                setSelectedIdx(0);
            } else if (e.key === "Escape") {
                setCommandOpen(false);
                setAccountOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        if (commandOpen) {
            const timer = setTimeout(() => {
                commandInputRef.current?.focus();
            }, 20);
            return () => clearTimeout(timer);
        }
    }, [commandOpen]);

    useEffect(() => {
        const handleOutside = (e) => {
            if (accountRef.current && !accountRef.current.contains(e.target)) {
                setAccountOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const handleSelectModule = (path) => {
        setCommandOpen(false);
        setQuery("");
        navigate(path);
    };

    const handleCommandKeyDown = (e) => {
        if (filteredModules.length === 0) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIdx((prev) => (prev + 1) % filteredModules.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIdx((prev) => (prev - 1 + filteredModules.length) % filteredModules.length);
        } else if (e.key === "Enter") {
            e.preventDefault();
            const target = filteredModules[selectedIdx] || filteredModules[0];
            if (target) handleSelectModule(target.path);
        }
    };

    const handleLogout = () => {
        setAccountOpen(false);
        logout();
        navigate(ROUTES.LOGIN);
    };

    return (
        <>
            <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-borderColor bg-white/95 px-4 backdrop-blur-md transition-colors duration-300 sm:px-6 dark:bg-[#141414]/95">
                {/* Left: Mobile drawer trigger + Breadcrumb */}
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        type="button"
                        onClick={onOpenMobileMenu}
                        aria-label="Mở menu quản lý"
                        className="inline-flex items-center justify-center rounded-xl border border-borderColor bg-primary p-2 text-textPrimary transition-colors hover:border-accentGold lg:hidden cursor-pointer"
                    >
                        <Menu size={18} />
                    </button>

                    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
                        <Link
                            to={ROUTES.MANAGER_DASHBOARD}
                            className="hidden sm:inline text-textMuted hover:text-accentGold transition-colors shrink-0"
                        >
                            Quản trị
                        </Link>
                        <ChevronRight size={14} className="hidden sm:inline text-textMuted shrink-0" />
                        <span className="truncate font-semibold text-textPrimary">
                            {activeNav.label}
                        </span>
                    </nav>
                </div>

                {/* Center: Quick Command Trigger */}
                <button
                    type="button"
                    onClick={() => {
                        setCommandOpen(true);
                        setQuery("");
                        setSelectedIdx(0);
                    }}
                    className="hidden md:flex w-full max-w-sm items-center justify-between gap-3 rounded-xl border border-borderColor bg-primary/80 px-3.5 py-2 text-left text-xs text-textMuted transition-colors hover:border-accentGold/60 hover:text-textPrimary cursor-pointer dark:bg-[#1c1c1c]"
                >
                    <span className="flex items-center gap-2 truncate">
                        <Search size={14} className="shrink-0 text-textMuted" />
                        <span className="truncate">Tìm nhanh phân hệ quản trị...</span>
                    </span>
                    <kbd className="inline-flex items-center gap-0.5 rounded-md border border-borderColor bg-white px-1.5 py-0.5 text-[10px] font-semibold text-textSecondary dark:bg-[#262626]">
                        <Command size={10} />K
                    </kbd>
                </button>

                {/* Right: Mobile Search + Theme Toggle + Notifications + Account */}
                <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => {
                            setCommandOpen(true);
                            setQuery("");
                            setSelectedIdx(0);
                        }}
                        aria-label="Tìm nhanh phân hệ"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderColor bg-primary text-textSecondary transition-colors hover:border-accentGold hover:text-accentGold md:hidden cursor-pointer dark:bg-[#1c1c1c]"
                    >
                        <Search size={16} />
                    </button>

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
                            className="flex items-center gap-2.5 rounded-xl border border-borderColor bg-primary py-1 pl-1.5 pr-2.5 transition-colors hover:border-accentGold/70 cursor-pointer dark:bg-[#1c1c1c]"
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
                                        {user?.email || "manager@velaro.vn"}
                                    </p>
                                    <span className="mt-1.5 inline-block rounded-full border border-accentGold/30 bg-accentGold/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accentGold">
                                        Quản lý cửa hàng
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

            {/* Quick Command Search Modal (Ctrl+K) */}
            {commandOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-[2px]">
                    <div
                        className="fixed inset-0"
                        onClick={() => setCommandOpen(false)}
                        aria-hidden="true"
                    />
                    <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-borderColor bg-white shadow-2xl dark:bg-[#161616]">
                        <div className="flex items-center gap-3 border-b border-borderColor px-4 py-3">
                            <Search size={17} className="text-accentGold shrink-0" />
                            <input
                                ref={commandInputRef}
                                type="text"
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setSelectedIdx(0);
                                }}
                                onKeyDown={handleCommandKeyDown}
                                placeholder="Nhập tên trang (ví dụ: Đơn hàng, Kho, Voucher, Sản phẩm...)"
                                className="w-full bg-transparent text-sm text-textPrimary placeholder:text-textMuted focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setCommandOpen(false)}
                                className="rounded-lg p-1 text-textMuted hover:bg-secondary hover:text-textPrimary cursor-pointer"
                                aria-label="Đóng tìm kiếm nhanh"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="custom-scrollbar max-h-80 overflow-y-auto p-2 space-y-1">
                            {filteredModules.length === 0 ? (
                                <p className="py-8 text-center text-xs text-textMuted">
                                    Không tìm thấy phân hệ phù hợp với &ldquo;{query}&rdquo;.
                                </p>
                            ) : (
                                filteredModules.map((item, idx) => {
                                    const Icon = item.icon;
                                    const isHighlighted = idx === selectedIdx;
                                    const isCurrent = location.pathname
                                        .toLowerCase()
                                        .startsWith(item.path.toLowerCase());
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => handleSelectModule(item.path)}
                                            onMouseEnter={() => setSelectedIdx(idx)}
                                            className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                                                isHighlighted
                                                    ? "bg-[#f4efe7] dark:bg-[#24211d]"
                                                    : "hover:bg-secondary/60"
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-borderColor bg-white text-accentGold dark:bg-[#1f1f1f]">
                                                    <Icon size={16} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-textPrimary">
                                                        {item.label}
                                                    </p>
                                                    <p className="truncate text-xs text-textMuted">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-textMuted">
                                                {isCurrent ? "Đang mở" : item.groupTitle}
                                            </span>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
