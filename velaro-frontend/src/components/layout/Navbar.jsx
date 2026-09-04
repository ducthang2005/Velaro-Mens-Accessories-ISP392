import { useState, useEffect } from "react";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ROLES } from "../../constants/role";
import NotificationBell from "../notification/NotificationBell";
import { LogOut } from 'lucide-react';
import logoImg from "../../assets/images/logo.png";

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [isScrolled, setIsScrolled] = useState(false);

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

                {/* Logo sang trọng với hiệu ứng co giãn mượt mà */}
                <a
                    href={user && [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF].includes(user.role?.toLowerCase()) ? (user.role?.toLowerCase() === ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : user.role?.toLowerCase() === ROLES.MANAGER ? ROUTES.MANAGER_DASHBOARD : ROUTES.STAFF_DASHBOARD) : ROUTES.HOME}
                    className="cursor-pointer flex items-center gap-3 md:gap-4 group"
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
                            <a href={ROUTES.HOME} className={navLinkClass}>TRANG CHỦ</a>
                            <a href={ROUTES.PRODUCTS} className={navLinkClass}>SẢN PHẨM</a>
                            <a href={ROUTES.COMBOS} className={navLinkClass}>COMBO</a>
                        </>
                    )}

                    {user && user.role?.toLowerCase() === "customer" && (
                        <a href={ROUTES.ORDERS} className={navLinkClass}>ĐƠN HÀNG</a>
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

                            {user.role?.toLowerCase() === ROLES.CUSTOMER && (
                                <a href={ROUTES.CUSTOMER_PROFILE} className="group relative">
                                    {user.avatarUrl ? (
                                         <img
                                            src={user.avatarUrl}
                                            alt="Avatar"
                                            className={`rounded-full object-cover border border-borderColor group-hover:border-textPrimary transition-all duration-300 ${
                                                isScrolled ? "w-7 h-7" : "w-8 h-8"
                                            }`}
                                        />
                                    ) : (
                                        <div
                                            className={`rounded-full border border-borderColor flex items-center justify-center text-textPrimary hover:border-textPrimary transition-all duration-300 ${
                                                isScrolled ? "w-8 h-8 text-xs" : "w-9 h-9 text-sm"
                                            }`}
                                        >
                                            {user.email?.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </a>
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
