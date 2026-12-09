import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
    ArrowRight, ChevronDown, LayoutDashboard, LogIn, LogOut, Menu, MessageSquare, Moon,
    Package, Search, ShoppingBag, Sparkles, Sun, Ticket, UserRound, X,
} from "lucide-react";
import velaroCrest from "../../assets/images/velaro-gold-crest.webp";
import walletImg from "../../assets/images/category/wallet.webp";
import beltImg from "../../assets/images/category/belt.webp";
import watchImg from "../../assets/images/category/watch.webp";
import ringImg from "../../assets/images/category/ring.webp";
import categoryService from "../../services/categoryService";
import { ROUTES } from "../../constants/routes";
import { ROLES } from "../../constants/role";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getCategoryUrl } from "../../utils/slugify";
import SearchBar from "../search/SearchBar";
import NotificationBell from "../notification/NotificationBell";

const navLinkClass = ({ isActive }) =>
    `relative whitespace-nowrap py-6 text-sm transition-colors after:absolute after:bottom-4 after:left-0 after:h-px after:bg-[#a77d45] after:transition-all ${
        isActive
            ? "text-[#9b7541] dark:text-[#cca43b] after:w-full"
            : "text-[#33373a] hover:text-[#9b7541] after:w-0 hover:after:w-full dark:text-[#e8e3da] dark:hover:text-[#cca43b]"
    }`;

const CATEGORY_IMAGE_MAP = {
    "Ví Da": walletImg,
    "Thắt Lưng": beltImg,
    "Đồng Hồ": watchImg,
    "Nhẫn": ringImg,
    "Cà Vạt & Ghim": "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=400&auto=format&fit=crop&q=80",
    "Túi xách": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop&q=80",
    "Mắt Kính": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&auto=format&fit=crop&q=80",
    "Giày": "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&auto=format&fit=crop&q=80",
    "Nước hoa": "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=400&auto=format&fit=crop&q=80",
    "Ba Lô": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format&fit=crop&q=80",
    "Dây Chuyền": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&auto=format&fit=crop&q=80",
};

const DEFAULT_CATEGORIES = [
    { name: "Ví Da", label: "Ví Da", image: walletImg },
    { name: "Thắt Lưng", label: "Thắt Lưng", image: beltImg },
    { name: "Cà Vạt & Ghim", label: "Cà Vạt & Ghim", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=400&auto=format&fit=crop&q=80" },
    { name: "Túi xách", label: "Túi Xách", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop&q=80" },
    { name: "Mắt Kính", label: "Mắt Kính", image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&auto=format&fit=crop&q=80" },
    { name: "Giày", label: "Giày Da", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&auto=format&fit=crop&q=80" },
    { name: "Đồng Hồ", label: "Đồng Hồ", image: watchImg },
    { name: "Nước hoa", label: "Nước Hoa", image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=400&auto=format&fit=crop&q=80" },
    { name: "Ba Lô", label: "Ba Lô", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format&fit=crop&q=80" },
    { name: "Nhẫn", label: "Nhẫn", image: ringImg },
    { name: "Dây Chuyền", label: "Dây Chuyền", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&auto=format&fit=crop&q=80" },
    { name: null, label: "Tất Cả Sản Phẩm", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&auto=format&fit=crop&q=80" },
];

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const dropdownRef = useRef(null);
    const megaMenuTimeoutRef = useRef(null);

    const [megaSearch, setMegaSearch] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [isMobileCatOpen, setIsMobileCatOpen] = useState(false);
    const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
    const [isTabletSearchOpen, setIsTabletSearchOpen] = useState(false);
    const [categories, setCategories] = useState([]);

    const role = user?.role?.toLowerCase();
    const dashboardRoute = role === ROLES.MANAGER
        ? ROUTES.MANAGER_DASHBOARD
        : role === ROLES.STAFF
            ? ROUTES.STAFF_DASHBOARD
            : role === ROLES.ADMIN
                ? ROUTES.ADMIN_DASHBOARD
                : null;

    const dashboardTitle = role === ROLES.MANAGER
        ? "Trang quản lý"
        : role === ROLES.STAFF
            ? "Trang nhân viên"
            : role === ROLES.ADMIN
                ? "Trang quản trị"
                : "Bảng điều khiển";

    const isDashboardActive = role === ROLES.MANAGER
        ? location.pathname.toLowerCase().startsWith("/manager")
        : role === ROLES.STAFF
            ? location.pathname.toLowerCase().startsWith("/staff")
            : role === ROLES.ADMIN
                ? location.pathname.toLowerCase().startsWith("/admin")
                : false;

    const userRoleLabel = role === ROLES.ADMIN
        ? "Quản trị viên"
        : role === ROLES.MANAGER
            ? "Quản lý"
            : role === ROLES.STAFF
                ? "Nhân viên"
                : "Người dùng";

    const accountName = user?.fullName?.trim() || user?.email?.split("@")[0] || userRoleLabel;
    const userDisplayName = accountName;

    const guestCartCount = (() => {
        if (user) return 0;
        try {
            const items = JSON.parse(localStorage.getItem("guest_cart") || "[]");
            return items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
        } catch {
            return 0;
        }
    })();

    // Lấy danh mục từ API nếu có
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await categoryService.getAll();
                if (Array.isArray(data) && data.length > 0) {
                    setCategories(data);
                }
            } catch (err) {
                console.error("Lỗi tải danh mục:", err);
            }
        };
        fetchCategories();
    }, []);

    // Đóng dropdown khi click ra ngoài hoặc khi chuyển trang
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        setIsMegaMenuOpen(false);
        setIsMobileOpen(false);
        setIsTabletSearchOpen(false);
    }, [location.pathname, location.search]);

    const handleMouseEnter = () => {
        if (megaMenuTimeoutRef.current) {
            clearTimeout(megaMenuTimeoutRef.current);
        }
        setIsMegaMenuOpen(true);
    };

    const handleMouseLeave = () => {
        megaMenuTimeoutRef.current = setTimeout(() => {
            setIsMegaMenuOpen(false);
        }, 200);
    };

    const handleCategoryClick = (categoryName) => {
        setIsMegaMenuOpen(false);
        setIsMobileOpen(false);
        if (categoryName) {
            navigate(getCategoryUrl(categoryName));
        } else {
            navigate(ROUTES.PRODUCTS);
        }
    };

    const handleMegaSearch = (event) => {
        event.preventDefault();
        setIsMegaMenuOpen(false);
        if (megaSearch.trim()) {
            navigate(`/products?search=${encodeURIComponent(megaSearch.trim())}`);
        } else {
            navigate(ROUTES.PRODUCTS);
        }
    };

    // Danh sách hiển thị trên Mega Menu
    const displayCategories = categories.length > 0
        ? [
            ...categories.map((cat) => {
                const name = cat.categoryName || cat.name;
                return {
                    name,
                    label: name,
                    image: CATEGORY_IMAGE_MAP[name] || "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format&fit=crop&q=80",
                };
            }),
            {
                name: null,
                label: "Tất Cả Sản Phẩm",
                image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&auto=format&fit=crop&q=80",
            }
        ]
        : DEFAULT_CATEGORIES;

    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-[#ded8ce] bg-[#fbf9f5]/95 text-[#25282b] shadow-[0_2px_18px_rgba(49,39,27,0.04)] backdrop-blur-xl dark:border-white/10 dark:bg-[#171614]/95 dark:text-[#f5f0e8] transition-colors duration-300">
            <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 lg:px-10 xl:px-12">
                
                {/* Brand Logo */}
                <Link
                    to={ROUTES.HOME}
                    title="Về trang chủ"
                    className="flex items-center gap-2 sm:gap-3 shrink-0 py-1.5 group select-none"
                    aria-label="Velaro - Trang chủ"
                >
                    <img
                        src={velaroCrest}
                        alt="VELARO Emblem"
                        width="40"
                        height="40"
                        decoding="async"
                        className="h-8 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_2px_8px_rgba(167,125,69,0.25)]"
                    />
                    <div className="flex flex-col">
                        <span className="font-luxury text-lg sm:text-2xl font-bold tracking-[0.18em] sm:tracking-[0.24em] text-[#25282b] dark:text-[#f7f2e9] leading-none transition-colors">
                            VELARO
                        </span>
                        <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.22em] sm:tracking-[0.32em] text-[#a77d45] dark:text-[#cca43b] font-semibold mt-0.5 sm:mt-1 transition-colors">
                            Men's Accessories
                        </span>
                    </div>
                </Link>

                {/* Desktop & Split-Screen Nav (>= md) */}
                <nav className="hidden items-center gap-4 lg:gap-7 xl:gap-9 md:flex shrink-0">
                    {dashboardRoute && (
                        <NavLink
                            to={dashboardRoute}
                            className={() => navLinkClass({ isActive: isDashboardActive })}
                        >
                            {dashboardTitle}
                        </NavLink>
                    )}

                    {/* Mục Sản phẩm với Trigger Dropdown gọn */}
                    <div
                        className="relative flex items-center"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                    >
                        <NavLink
                            to={ROUTES.PRODUCTS}
                            className={({ isActive }) =>
                                `relative flex items-center gap-1 whitespace-nowrap py-6 text-sm transition-colors after:absolute after:bottom-4 after:left-0 after:h-px after:bg-[#a77d45] after:transition-all ${
                                    isActive || isMegaMenuOpen
                                        ? "text-[#9b7541] dark:text-[#cca43b] after:w-full"
                                        : "text-[#33373a] hover:text-[#9b7541] after:w-0 hover:after:w-full dark:text-[#e8e3da] dark:hover:text-[#cca43b]"
                                }`
                            }
                        >
                            <span>Sản phẩm</span>
                        </NavLink>
                        <button
                            type="button"
                            onClick={() => setIsMegaMenuOpen((open) => !open)}
                            aria-label="Mở danh mục sản phẩm"
                            aria-expanded={isMegaMenuOpen}
                            className="p-1 text-[#33373a] hover:text-[#9b7541] dark:text-[#e8e3da] dark:hover:text-[#cca43b] transition-colors cursor-pointer"
                        >
                            <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                                    isMegaMenuOpen ? "rotate-180 text-[#9b7541] dark:text-[#cca43b]" : ""
                                }`}
                            />
                        </button>

                        {/* Dropdown gọn nằm trong viewport mọi kích thước md+ */}
                        {isMegaMenuOpen && (
                            <div
                                onMouseEnter={handleMouseEnter}
                                onMouseLeave={handleMouseLeave}
                                className="absolute left-0 lg:left-1/2 lg:-translate-x-[35%] top-[calc(100%-8px)] w-[min(500px,calc(100vw-2rem))] rounded-2xl border border-[#ded8ce] bg-[#fbf9f5]/98 p-4 shadow-[0_16px_50px_rgba(0,0,0,0.12)] backdrop-blur-2xl transition-all duration-200 dark:border-white/10 dark:bg-[#181614]/98 z-50 animate-fadeIn"
                            >
                                {/* Header gọn */}
                                <div className="flex items-center justify-between pb-3 mb-2.5 border-b border-[#ded8ce]/70 dark:border-white/10">
                                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#a77d45] dark:text-[#cca43b]">
                                        Danh mục phụ kiện
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleCategoryClick(null)}
                                        className="flex items-center gap-1 text-[11px] font-semibold text-[#8a857d] hover:text-[#a77d45] dark:text-[#a59e94] dark:hover:text-[#cca43b] transition-colors"
                                    >
                                        Xem tất cả ({categories.length || 11}) <ArrowRight className="h-3 w-3" />
                                    </button>
                                </div>

                                {/* Lưới danh mục */}
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                    {displayCategories.map((item) => (
                                        <button
                                            type="button"
                                            key={item.label}
                                            onClick={() => handleCategoryClick(item.name)}
                                            className="group flex flex-col items-center text-center cursor-pointer p-1.5 rounded-xl transition-all duration-200 hover:bg-[#efe9df]/70 dark:hover:bg-white/5"
                                        >
                                            <div className="relative mb-1 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-[#ded8ce]/80 bg-white p-1.5 shadow-2xs transition-all duration-300 group-hover:scale-105 group-hover:border-[#a77d45] dark:border-white/10 dark:bg-[#23201d]">
                                                <img
                                                    src={item.image}
                                                    alt={item.label}
                                                    className="h-full w-full rounded-lg object-cover"
                                                    loading="lazy"
                                                    decoding="async"
                                                />
                                            </div>
                                            <span className="text-center text-[10.5px] font-semibold uppercase tracking-wider text-[#33373a] transition-colors group-hover:text-[#a77d45] dark:text-[#ddd6ca] dark:group-hover:text-[#cca43b] line-clamp-1">
                                                {item.label}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                {/* Section Combo Phụ Kiện Đặc Quyền nổi bật */}
                                <div className="mt-3 pt-2.5 border-t border-[#ded8ce]/70 dark:border-white/10">
                                    <Link
                                        to={ROUTES.COMBOS}
                                        onClick={() => setIsMegaMenuOpen(false)}
                                        className="group relative flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-gradient-to-r from-[#a77d45]/20 via-[#a77d45]/10 to-transparent border border-[#a77d45]/45 hover:border-[#a77d45] hover:shadow-md transition-all duration-300"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#c39b58] to-[#8c652d] text-white shadow-xs shrink-0 group-hover:scale-105 transition-transform duration-300">
                                                <Sparkles className="h-5 w-5 text-[#fff6e0] animate-pulse" />
                                                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e8c872] opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#a77d45]"></span>
                                                </span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9.5px] font-bold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full bg-[#a77d45] text-white shadow-2xs">
                                                        HOT • ĐẶC QUYỀN
                                                    </span>
                                                    <span className="text-xs font-bold text-[#25282b] dark:text-[#f7f2e9] group-hover:text-[#a77d45] dark:group-hover:text-[#cca43b] transition-colors">
                                                        Bộ Sưu Tập Combo Quý Ông
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-[#706c64] dark:text-[#b4aca0] mt-0.5 font-light">
                                                    Set phối sẵn đồng điệu chuẩn phong cách — Tiết kiệm đến 30%
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs font-bold text-[#9b7541] dark:text-[#cca43b] group-hover:translate-x-1 transition-transform shrink-0">
                                            <span>Khám phá</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    <NavLink to={ROUTES.COMBOS} className={navLinkClass}>Combo ưu đãi</NavLink>
                    {user && role === ROLES.CUSTOMER && (
                        <NavLink to={ROUTES.CUSTOMER_SUPPORT} className={navLinkClass}>Hỗ trợ</NavLink>
                    )}
                </nav>

                {/* Right Controls (>= md) */}
                <div className="hidden items-center gap-2.5 lg:gap-4 xl:gap-5 md:flex shrink-0">
                    <div className="hidden xl:block">
                        <SearchBar placeholder="Tìm sản phẩm..." />
                    </div>

                    {/* Nút Search gọn cho Split-Screen / Laptop nhỏ (768px - 1279px) */}
                    <button
                        type="button"
                        onClick={() => setIsTabletSearchOpen((open) => !open)}
                        aria-label="Tìm kiếm sản phẩm"
                        aria-expanded={isTabletSearchOpen}
                        className="inline-flex xl:hidden items-center justify-center rounded-full p-2 text-[#33373a] hover:text-[#9b7541] hover:bg-[#efe9df]/60 dark:text-[#e8e3da] dark:hover:text-[#cca43b] dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                        {isTabletSearchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
                    </button>

                    <span className="hidden lg:block h-8 w-px bg-[#ded8ce] dark:bg-white/15" />

                    {user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                type="button"
                                onClick={() => setIsDropdownOpen((open) => !open)}
                                title={`${userDisplayName} (${userRoleLabel})`}
                                className="flex items-center gap-2 text-xs font-medium hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors cursor-pointer"
                            >
                                <UserRound className="h-5 w-5 shrink-0 stroke-[1.6]" />
                                <span className="max-w-[92px] lg:max-w-[140px] truncate">{userDisplayName}</span>
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute right-0 top-10 w-64 rounded-md border border-[#ded8ce] bg-[#fbf9f5] p-2 shadow-xl dark:border-white/10 dark:bg-[#22201d]">
                                    <div className="border-b border-[#ded8ce] px-3 py-2.5 dark:border-white/10">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="truncate text-sm font-semibold text-[#25282b] dark:text-[#f5f0e8]">{userDisplayName}</p>
                                            <span className="shrink-0 rounded-full border border-[#a77d45]/35 bg-[#a77d45]/10 px-2 py-0.5 text-[10px] font-semibold text-[#9b7541] dark:border-[#cca43b]/40 dark:bg-[#cca43b]/15 dark:text-[#cca43b]">
                                                {userRoleLabel}
                                            </span>
                                        </div>
                                        <p className="mt-1 truncate text-xs text-textSecondary">{user.email}</p>
                                    </div>
                                    {role === ROLES.CUSTOMER && (
                                        <>
                                            <Link
                                                to={ROUTES.CUSTOMER_PROFILE}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="mt-1 flex items-center gap-3 px-3 py-2.5 text-xs hover:bg-[#f0ebe2] dark:hover:bg-white/5"
                                            >
                                                <UserRound className="h-4 w-4 text-[#a77d45]" /> Hồ sơ của tôi
                                            </Link>
                                            <Link
                                                to={ROUTES.CUSTOMER_VOUCHERS}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2.5 text-xs hover:bg-[#f0ebe2] dark:hover:bg-white/5"
                                            >
                                                <Ticket className="h-4 w-4 text-[#a77d45]" /> Kho voucher
                                            </Link>
                                            <Link
                                                to={ROUTES.ORDERS}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2.5 text-xs hover:bg-[#f0ebe2] dark:hover:bg-white/5"
                                            >
                                                <Package className="h-4 w-4 text-[#a77d45]" /> Đơn hàng đã mua
                                            </Link>
                                            <Link
                                                to={ROUTES.CUSTOMER_SUPPORT}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2.5 text-xs hover:bg-[#f0ebe2] dark:hover:bg-white/5"
                                            >
                                                <MessageSquare className="h-4 w-4 text-[#a77d45]" /> Yêu cầu hỗ trợ
                                            </Link>
                                        </>
                                    )}
                                    {dashboardRoute && (
                                        <Link
                                            to={dashboardRoute}
                                            onClick={() => setIsDropdownOpen(false)}
                                            className="mt-1 flex items-center gap-3 px-3 py-2.5 text-xs font-medium hover:bg-[#f0ebe2] dark:hover:bg-white/5"
                                        >
                                            <LayoutDashboard className="h-4 w-4 text-[#a77d45]" /> {dashboardTitle}
                                        </Link>
                                    )}
                                    <button
                                        onClick={() => {
                                            setIsDropdownOpen(false);
                                            logout();
                                            navigate(ROUTES.LOGIN);
                                        }}
                                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                                    >
                                        <LogOut className="h-4 w-4" /> Đăng xuất
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
                            <Link
                                to={ROUTES.LOGIN}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#ded8ce] px-2.5 lg:px-3.5 py-1.5 text-xs font-medium text-[#25282b] hover:border-[#a77d45] hover:text-[#9b7541] dark:border-white/15 dark:text-[#e8e3da] dark:hover:border-[#cca43b] dark:hover:text-[#cca43b] transition-colors whitespace-nowrap"
                            >
                                <LogIn className="h-3.5 w-3.5 shrink-0 stroke-[1.8]" />
                                <span>Đăng nhập</span>
                            </Link>
                            <Link
                                to={ROUTES.REGISTER}
                                className="inline-flex items-center justify-center rounded-full bg-[#25282b] px-3 lg:px-4 py-1.5 text-xs font-semibold text-[#fbf9f5] hover:bg-[#a77d45] dark:bg-[#cca43b] dark:text-[#171614] dark:hover:bg-[#d8b454] transition-colors whitespace-nowrap shadow-2xs"
                            >
                                Đăng ký
                            </Link>
                        </div>
                    )}

                    {user && <NotificationBell />}

                    {(!user || role === ROLES.CUSTOMER) && (
                        <Link to={ROUTES.CART} className="relative border-l border-[#ded8ce] pl-3 lg:pl-5 hover:text-[#9b7541] dark:border-white/15 dark:hover:text-[#cca43b] transition-colors" aria-label="Giỏ hàng">
                            <ShoppingBag className="h-5 w-5 stroke-[1.6]" />
                            {guestCartCount > 0 && (
                                <span className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#a77d45] px-1 text-[10px] font-bold text-white">
                                    {guestCartCount}
                                </span>
                            )}
                        </Link>
                    )}

                    <button onClick={toggleTheme} className="hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors cursor-pointer" aria-label="Đổi giao diện">
                        {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
                    </button>
                </div>

                {/* Mobile Top Actions (< md) */}
                <div className="flex items-center gap-1 sm:gap-2 md:hidden shrink-0">
                    {user && <NotificationBell />}
                    <button
                        type="button"
                        onClick={() => setIsMobileOpen(true)}
                        className="flex h-10 w-10 items-center justify-center rounded-full hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors"
                        aria-label="Tìm kiếm sản phẩm"
                    >
                        <Search className="h-5 w-5 stroke-[1.6]" />
                    </button>

                    {user && <NotificationBell />}

                    {(!user || role === ROLES.CUSTOMER) && (
                        <Link
                            to={ROUTES.CART}
                            className="relative flex h-10 w-10 items-center justify-center rounded-full hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors"
                            aria-label="Giỏ hàng"
                        >
                            <ShoppingBag className="h-5 w-5 stroke-[1.6]" />
                            {guestCartCount > 0 && (
                                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a77d45] px-1 text-[9px] font-bold text-white">
                                    {guestCartCount}
                                </span>
                            )}
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={() => setIsMobileOpen((open) => !open)}
                        className="flex h-10 w-10 items-center justify-center rounded-full hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors"
                        aria-label={isMobileOpen ? "Đóng menu" : "Mở menu"}
                        aria-expanded={isMobileOpen}
                    >
                        {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Expandable Search Bar for Split-Screen & Small Laptops (768px - 1279px) */}
            {isTabletSearchOpen && (
                <div className="hidden md:block xl:hidden border-t border-[#ded8ce] bg-[#fbf9f5]/98 px-6 py-3 dark:border-white/10 dark:bg-[#171614]/98 animate-fadeIn">
                    <div className="mx-auto max-w-xl">
                        <SearchBar
                            isMobile={true}
                            onAfterNavigate={() => setIsTabletSearchOpen(false)}
                            placeholder="Tìm sản phẩm..."
                        />
                    </div>
                </div>
            )}



            {/* Mobile Navigation Drawer */}
            {isMobileOpen && (
                <div className="border-t border-[#ded8ce] bg-[#fbf9f5] px-5 py-5 md:hidden dark:border-white/10 dark:bg-[#171614] max-h-[85vh] overflow-y-auto">
                    <div className="mb-4">
                        <SearchBar
                            isMobile={true}
                            onAfterNavigate={() => setIsMobileOpen(false)}
                            placeholder="Tìm sản phẩm..."
                        />
                    </div>
                    <div className="grid gap-1 text-sm font-medium">
                        <Link to={ROUTES.HOME} onClick={() => setIsMobileOpen(false)} className="py-3 border-b border-borderColor/40">
                            Trang chủ
                        </Link>
                        
                        {/* Mobile Accordion Danh mục sản phẩm */}
                        <div className="border-b border-borderColor/40">
                            <div className="flex items-center justify-between py-3">
                                <Link to={ROUTES.PRODUCTS} onClick={() => setIsMobileOpen(false)}>
                                    Sản phẩm
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setIsMobileCatOpen(!isMobileCatOpen)}
                                    className="p-1.5 text-textSecondary hover:text-accentGold"
                                    aria-label="Mở danh mục"
                                >
                                    <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isMobileCatOpen ? "rotate-180 text-accentGold" : ""}`} />
                                </button>
                            </div>
                            {isMobileCatOpen && (
                                <div className="space-y-3 pb-4 pt-1 animate-fadeIn">
                                    <div className="grid grid-cols-3 gap-2.5">
                                        {displayCategories.map((cat) => (
                                            <button
                                                key={cat.label}
                                                type="button"
                                                onClick={() => handleCategoryClick(cat.name)}
                                                className="flex flex-col items-center p-2 rounded-lg bg-white/70 dark:bg-white/5 border border-borderColor/50 text-center"
                                            >
                                                <img src={cat.image} alt={cat.label} className="w-12 h-12 rounded object-cover mb-1.5" />
                                                <span className="text-[10px] uppercase font-semibold leading-tight line-clamp-1">
                                                    {cat.label}
                                                </span>
                                            </button>
                                        ))}
                                    </div>

                                    {/* Mobile Combo Card Nổi bật */}
                                    <Link
                                        to={ROUTES.COMBOS}
                                        onClick={() => setIsMobileOpen(false)}
                                        className="flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-accentGold/20 to-accentGold/5 border border-accentGold/40"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-lg bg-accentGold text-black flex items-center justify-center font-bold text-xs shrink-0">
                                                <Sparkles className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-textPrimary">Bộ Sưu Tập Combo Quý Ông</p>
                                                <p className="text-[10px] text-accentGold font-semibold">HOT • Tiết kiệm đến 30%</p>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-4 w-4 text-accentGold" />
                                    </Link>
                                </div>
                            )}
                        </div>
                        {dashboardRoute && (
                            <Link to={dashboardRoute} onClick={() => setIsMobileOpen(false)} className="py-3 border-b border-borderColor/40">
                                {dashboardTitle}
                            </Link>
                        )}
                        {user && role === ROLES.CUSTOMER && (
                            <>
                                <Link to={ROUTES.CUSTOMER_VOUCHERS} onClick={() => setIsMobileOpen(false)} className="py-3 border-b border-borderColor/40 flex items-center justify-between">
                                    <span>Kho voucher của tôi</span>
                                    <Ticket className="w-4 h-4 text-accentGold" />
                                </Link>
                                <Link to={ROUTES.ORDERS} onClick={() => setIsMobileOpen(false)} className="py-3 border-b border-borderColor/40 flex items-center justify-between">
                                    <span>Đơn hàng đã mua</span>
                                    <Package className="w-4 h-4 text-accentGold" />
                                </Link>
                                <Link to={ROUTES.CUSTOMER_SUPPORT} onClick={() => setIsMobileOpen(false)} className="py-3 border-b border-borderColor/40 flex items-center justify-between">
                                    <span>Yêu cầu hỗ trợ</span>
                                    <MessageSquare className="w-4 h-4 text-accentGold" />
                                </Link>
                            </>
                        )}
                        {user ? (
                            <>
                                <div className="flex items-center justify-between gap-2 py-3 border-b border-borderColor/40">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-textPrimary">{userDisplayName}</p>
                                        <p className="truncate text-xs text-textSecondary">{user.email}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full border border-[#a77d45]/35 bg-[#a77d45]/10 px-2 py-0.5 text-[10px] font-semibold text-[#9b7541] dark:border-[#cca43b]/40 dark:bg-[#cca43b]/15 dark:text-[#cca43b]">
                                        {userRoleLabel}
                                    </span>
                                </div>
                                <Link to={ROUTES.CUSTOMER_PROFILE} onClick={() => setIsMobileOpen(false)} className="py-3 border-b border-borderColor/40 flex items-center justify-between">
                                    <span>Hồ sơ của tôi</span>
                                    <UserRound className="w-4 h-4 text-accentGold" />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMobileOpen(false);
                                        logout();
                                        navigate(ROUTES.LOGIN);
                                    }}
                                    className="py-3 border-b border-borderColor/40 flex w-full items-center justify-between text-left text-red-600 dark:text-red-400"
                                >
                                    <span>Đăng xuất</span>
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </>
                        ) : (
                            <div className="grid grid-cols-2 gap-2.5 py-3 border-b border-borderColor/40">
                                <Link
                                    to={ROUTES.LOGIN}
                                    onClick={() => setIsMobileOpen(false)}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#ded8ce] px-4 py-2.5 text-xs font-semibold text-[#25282b] hover:border-[#a77d45] hover:text-[#9b7541] dark:border-white/15 dark:text-[#f5f0e8] dark:hover:border-[#cca43b] dark:hover:text-[#cca43b] transition-colors"
                                >
                                    <LogIn className="h-3.5 w-3.5 shrink-0 stroke-[1.8]" />
                                    <span>Đăng nhập</span>
                                </Link>
                                <Link
                                    to={ROUTES.REGISTER}
                                    onClick={() => setIsMobileOpen(false)}
                                    className="inline-flex items-center justify-center rounded-full bg-[#25282b] px-4 py-2.5 text-xs font-semibold text-[#fbf9f5] hover:bg-[#a77d45] dark:bg-[#cca43b] dark:text-[#171614] dark:hover:bg-[#d8b454] transition-colors shadow-2xs"
                                >
                                    Đăng ký
                                </Link>
                            </div>
                        )}

                        {/* Đổi giao diện Sáng / Tối trên Mobile */}
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="mt-1 flex w-full items-center justify-between py-3 text-left text-sm font-medium text-textPrimary hover:text-[#9b7541] dark:hover:text-[#cca43b] transition-colors"
                        >
                            <span>{theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}</span>
                            {theme === "dark" ? <Sun className="h-4 w-4 text-[#cca43b]" /> : <Moon className="h-4 w-4 text-[#a77d45]" />}
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
}
