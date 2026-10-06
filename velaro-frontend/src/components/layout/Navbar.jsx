import { useState, useEffect, useRef } from "react";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ROLES } from "../../constants/role";
import NotificationBell from "../notification/NotificationBell";
import { LogOut, User, Package } from 'lucide-react';
import logoImg from "../../assets/images/logo.png";

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 30) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Helper cho các link nav để tạo hiệu ứng đồng nhất
    const navLinkClass = "relative uppercase tracking-[0.25em] text-xs md:text-sm text-textSecondary font-semibold hover:text-accentGold transition-colors duration-300 after:content-[''] after:absolute after:left-0 after:-bottom-1.5 after:w-0 after:h-[1px] after:bg-textPrimary after:transition-all after:duration-300 hover:after:w-full";

    return (
        <header
            className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
                isScrolled
                    ? "bg-primary/95 backdrop-blur-xl border-b border-borderColor shadow-md shadow-black/5 dark:shadow-black/25"
                    : "bg-primary/90 backdrop-blur-md border-b border-borderColor/60"
            }`}
        >
            <div
                className={`max-w-[1440px] mx-auto flex justify-between items-center px-6 md:px-10 transition-all duration-500 ease-in-out ${
                    isScrolled ? "py-2.5 md:py-3" : "py-5 md:py-6"
                }`}
            >

                {/* Toàn bộ role nhấn Logo đều quay về trang chủ */}
                <a
                    href={ROUTES.HOME}
                    className="cursor-pointer flex items-center gap-3 md:gap-4 group"
                    title="Trang chủ Velaro"
                >
                    <img
                        src={logoImg}
                        alt="Velaro Logo"
                        className={`w-auto object-contain transition-all duration-500 ease-in-out ${
                            isScrolled ? "h-7 md:h-8" : "h-9 md:h-10"
                        }`}
                    />
                    <h1
                        className={`font-serif uppercase cursor-pointer text-textPrimary transition-all duration-500 ease-in-out ${
                            isScrolled
                                ? "text-lg md:text-xl tracking-[0.35em]"
                                : "text-xl md:text-2xl tracking-[0.5em]"
                        }`}
                    >
                        Velaro
                    </h1>
                </a>

                <nav className={`flex items-center transition-all duration-500 ease-in-out ${isScrolled ? "gap-6 lg:gap-8" : "gap-7 lg:gap-10"}`}>
                    {(!user || user.role?.toLowerCase() !== ROLES.ADMIN) && (
                        <>
                            <a href={ROUTES.PRODUCTS} className={navLinkClass}>SẢN PHẨM</a>
                            <a href={ROUTES.COMBOS} className={navLinkClass}>COMBO</a>
                        </>
                    )}

                    {user ? (
                        <>
                            {(user.role?.toLowerCase() === ROLES.MANAGER || user.role?.toLowerCase() === ROLES.STAFF) && (
                                <a href={user.role?.toLowerCase() === ROLES.MANAGER ? ROUTES.MANAGER_DASHBOARD : ROUTES.STAFF_DASHBOARD} className={navLinkClass}>
                                    Dashboard
                                </a>
                            )}

                            {user.role?.toLowerCase() === ROLES.CUSTOMER && (
                                <>
                                    <NotificationBell />
                                </>
                            )}

                            {[ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF].includes(user.role?.toLowerCase()) && (
                                <button onClick={logout} className="flex items-center gap-2 text-sm text-textPrimary/80 hover:text-textPrimary transition-colors">
                                    <LogOut className="w-4 h-4" />
                                    Đăng xuất
                                </button>
                            )}

                            {/* Dropdown Avatar cho role Customer / User */}
                            {user.role?.toLowerCase() === ROLES.CUSTOMER && (
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setIsDropdownOpen(prev => !prev)}
                                        className="flex items-center focus:outline-none group cursor-pointer"
                                        title="Tài khoản cá nhân"
                                    >
                                        {user.avatarUrl ? (
                                            <img
                                                src={user.avatarUrl}
                                                alt="Avatar"
                                                className={`rounded-full object-cover border border-borderColor group-hover:border-accentGold transition-all duration-300 ${
                                                    isScrolled ? "w-7 h-7" : "w-8 h-8"
                                                }`}
                                            />
                                        ) : (
                                            <div
                                                className={`rounded-full border border-borderColor flex items-center justify-center text-textPrimary group-hover:border-accentGold transition-all duration-300 ${
                                                    isScrolled ? "w-8 h-8 text-xs" : "w-9 h-9 text-sm"
                                                }`}
                                            >
                                                {user.email?.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                    </button>

                                    {/* Menu thả xuống khi bấm vào Avatar */}
                                    {isDropdownOpen && (
                                        <div className="absolute right-0 mt-3 w-56 bg-secondary border border-borderColor rounded-xl shadow-2xl py-2 z-50 text-textPrimary backdrop-blur-xl animate-in fade-in duration-200">
                                            {/* Header user info */}
                                            <div className="px-4 py-2.5 border-b border-borderColor/60">
                                                <p className="text-xs font-semibold text-textPrimary truncate">{user.fullName || "Khách hàng"}</p>
                                                <p className="text-[11px] text-textSecondary truncate">{user.email}</p>
                                            </div>

                                            {/* Feature 1: Xem Profile */}
                                            <a
                                                href={ROUTES.CUSTOMER_PROFILE}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-xs text-textSecondary hover:text-textPrimary hover:bg-tertiary transition-colors"
                                            >
                                                <User className="w-4 h-4 text-accentGold" />
                                                <span>Xem hồ sơ</span>
                                            </a>

                                            {/* Feature 2: Xem Đơn hàng */}
                                            <a
                                                href={ROUTES.ORDERS}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-xs text-textSecondary hover:text-textPrimary hover:bg-tertiary transition-colors"
                                            >
                                                <Package className="w-4 h-4 text-accentGold" />
                                                <span>Xem đơn hàng</span>
                                            </a>

                                            <div className="my-1 border-t border-borderColor/60"></div>

                                            {/* Đăng xuất */}
                                            <button
                                                onClick={() => {
                                                    setIsDropdownOpen(false);
                                                    logout();
                                                }}
                                                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left cursor-pointer"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                <span>Đăng xuất</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    ) : (
                        <a
                            href={ROUTES.LOGIN}
                            className={`${navLinkClass} border border-borderColor hover:border-textPrimary transition-all duration-300 ${
                                isScrolled ? "px-3.5 py-1" : "px-4 py-1.5"
                            }`}
                        >
                            Login
                        </a>
                    )}

                    {/* Cart Icon for both Guests and Customers */}
                    {(!user || user.role?.toLowerCase() === ROLES.CUSTOMER) && (
                        <a href={ROUTES.CART} className="text-textSecondary hover:text-accentGold transition-colors duration-300" title="Giỏ hàng">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </a>
                    )}

                    <button onClick={toggleTheme} className="text-textPrimary/60 hover:text-accentGold transition-colors p-2" title="Chuyển đổi giao diện">
                        {theme === "dark" ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                        )}
                    </button>
                </nav>
            </div>
        </header >
    );
}
