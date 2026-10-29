import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    ChevronDown, LayoutDashboard, LogOut, Menu, Moon,
    Package, Search, ShoppingBag, Sun, UserRound, X,
} from "lucide-react";
import velaroCrest from "../../assets/images/velaro-gold-crest.png";
import { ROUTES } from "../../constants/routes";
import { ROLES } from "../../constants/role";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const navLinkClass = ({ isActive }) =>
    `relative py-6 text-sm transition-colors after:absolute after:bottom-4 after:left-0 after:h-px after:bg-[#a77d45] after:transition-all ${
        isActive
            ? "text-[#9b7541] dark:text-[#cca43b] after:w-full"
            : "text-[#33373a] hover:text-[#9b7541] after:w-0 hover:after:w-full dark:text-[#e8e3da] dark:hover:text-[#cca43b]"
    }`;

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const [search, setSearch] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const role = user?.role?.toLowerCase();
    const dashboardRoute = role === ROLES.MANAGER
        ? ROUTES.MANAGER_DASHBOARD
        : role === ROLES.STAFF
            ? ROUTES.STAFF_DASHBOARD
            : role === ROLES.ADMIN
                ? "/admin/dashboard"
                : null;

    const guestCartCount = (() => {
        if (user) return 0;
        try {
            const items = JSON.parse(localStorage.getItem("guest_cart") || "[]");
            return items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
        } catch {
            return 0;
        }
    })();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSearch = (event) => {
        event.preventDefault();
        navigate(ROUTES.PRODUCTS, { state: { searchTerm: search.trim() } });
        setIsMobileOpen(false);
    };

    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-[#ded8ce] bg-[#fbf9f5]/95 text-[#25282b] shadow-[0_2px_18px_rgba(49,39,27,0.04)] backdrop-blur-xl dark:border-white/10 dark:bg-[#171614]/95 dark:text-[#f5f0e8] transition-colors duration-300">
            <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
                
                {/* Brand Logo - Responsive to Light & Dark Theme */}
                <Link to={ROUTES.HOME} className="flex items-center gap-3 shrink-0 py-1.5 group select-none" aria-label="Velaro - Trang chủ">
                    <img
                        src={velaroCrest}
                        alt="VELARO Emblem"
                        className="h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_2px_8px_rgba(167,125,69,0.25)]"
                    />
                    <div className="flex flex-col">
                        <span className="font-luxury text-2xl font-bold tracking-[0.24em] text-[#25282b] dark:text-[#f7f2e9] leading-none transition-colors">
                            VELARO
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.32em] text-[#a77d45] dark:text-[#cca43b] font-semibold mt-1 transition-colors">
                            Men's Accessories
                        </span>
                    </div>
                </Link>

                <nav className="hidden items-center gap-10 lg:flex">
                    <NavLink to={ROUTES.HOME} className={navLinkClass}>Trang chủ</NavLink>
                    <NavLink to={ROUTES.PRODUCTS} className={navLinkClass}>
                        <span className="flex items-center gap-2">Sản phẩm <ChevronDown className="h-3.5 w-3.5" /></span>
                    </NavLink>
                    <NavLink to={ROUTES.COMBOS} className={navLinkClass}>Combo</NavLink>
                    {dashboardRoute && <NavLink to={dashboardRoute} className={navLinkClass}>Dashboard</NavLink>}
                </nav>

                <div className="hidden items-center gap-5 md:flex">
                    <form onSubmit={handleSearch} className="relative hidden xl:block">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555b60] dark:text-[#8a857d]" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Tìm sản phẩm..."
                            aria-label="Tìm sản phẩm"
                            className="h-10 w-52 rounded-md border border-[#dfd9cf] bg-transparent pl-10 pr-3 text-xs outline-none transition focus:border-[#a77d45] dark:border-white/15 dark:text-[#f5f0e8] dark:placeholder-[#8a857d]"
                        />
                    </form>

                    <span className="h-8 w-px bg-[#ded8ce] dark:bg-white/15" />

                    <div className="relative" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => user ? setIsDropdownOpen((open) => !open) : navigate(ROUTES.LOGIN)}
                            className="flex items-center gap-2 text-xs font-medium hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors"
                        >
                            <UserRound className="h-5 w-5 stroke-[1.6]" />
                            <span>{user?.fullName?.split(" ").pop() || "Tài khoản"}</span>
                        </button>

                        {user && isDropdownOpen && (
                            <div className="absolute right-0 top-10 w-60 rounded-md border border-[#ded8ce] bg-[#fbf9f5] p-2 shadow-xl dark:border-white/10 dark:bg-[#22201d]">
                                <div className="border-b border-[#ded8ce] px-3 py-2.5 dark:border-white/10">
                                    <p className="truncate text-sm font-semibold">{user.fullName || "Khách hàng"}</p>
                                    <p className="mt-0.5 truncate text-xs text-textSecondary">{user.email}</p>
                                </div>
                                {role === ROLES.CUSTOMER && (
                                    <>
                                        <Link to={ROUTES.CUSTOMER_PROFILE} className="mt-1 flex items-center gap-3 px-3 py-2.5 text-xs hover:bg-[#f0ebe2] dark:hover:bg-white/5">
                                            <UserRound className="h-4 w-4 text-[#a77d45]" /> Hồ sơ của tôi
                                        </Link>
                                        <Link to={ROUTES.ORDERS} className="flex items-center gap-3 px-3 py-2.5 text-xs hover:bg-[#f0ebe2] dark:hover:bg-white/5">
                                            <Package className="h-4 w-4 text-[#a77d45]" /> Đơn hàng
                                        </Link>
                                    </>
                                )}
                                {dashboardRoute && (
                                    <Link to={dashboardRoute} className="mt-1 flex items-center gap-3 px-3 py-2.5 text-xs hover:bg-[#f0ebe2] dark:hover:bg-white/5">
                                        <LayoutDashboard className="h-4 w-4 text-[#a77d45]" /> Dashboard
                                    </Link>
                                )}
                                <button onClick={logout} className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20">
                                    <LogOut className="h-4 w-4" /> Đăng xuất
                                </button>
                            </div>
                        )}
                    </div>

                    {(!user || role === ROLES.CUSTOMER) && (
                        <Link to={ROUTES.CART} className="relative border-l border-[#ded8ce] pl-5 hover:text-[#9b7541] dark:border-white/15 dark:hover:text-[#cca43b] transition-colors" aria-label="Giỏ hàng">
                            <ShoppingBag className="h-5 w-5 stroke-[1.6]" />
                            {guestCartCount > 0 && (
                                <span className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#a77d45] px-1 text-[10px] font-bold text-white">
                                    {guestCartCount}
                                </span>
                            )}
                        </Link>
                    )}

                    <button onClick={toggleTheme} className="hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors" aria-label="Đổi giao diện">
                        {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
                    </button>
                </div>

                <button type="button" onClick={() => setIsMobileOpen((open) => !open)} className="p-2 md:hidden" aria-label="Mở menu">
                    {isMobileOpen ? <X /> : <Menu />}
                </button>
            </div>

            {isMobileOpen && (
                <div className="border-t border-[#ded8ce] bg-[#fbf9f5] px-5 py-5 md:hidden dark:border-white/10 dark:bg-[#171614]">
                    <form onSubmit={handleSearch} className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm sản phẩm..." className="h-11 w-full border border-[#ded8ce] bg-transparent pl-10 pr-3 text-sm outline-none dark:border-white/15" />
                    </form>
                    <div className="grid gap-1 text-sm">
                        <Link to={ROUTES.HOME} onClick={() => setIsMobileOpen(false)} className="py-3">Trang chủ</Link>
                        <Link to={ROUTES.PRODUCTS} onClick={() => setIsMobileOpen(false)} className="py-3">Sản phẩm</Link>
                        <Link to={ROUTES.COMBOS} onClick={() => setIsMobileOpen(false)} className="py-3">Combo</Link>
                        {dashboardRoute && <Link to={dashboardRoute} className="py-3">Dashboard</Link>}
                        <Link to={user ? ROUTES.CUSTOMER_PROFILE : ROUTES.LOGIN} className="py-3">{user ? "Tài khoản" : "Đăng nhập"}</Link>
                    </div>
                </div>
            )}
        </header>
    );
}
