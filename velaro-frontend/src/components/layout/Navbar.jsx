import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();

    // Helper cho các link nav để tạo hiệu ứng đồng nhất
    const navLinkClass = "relative uppercase tracking-[0.3em] text-sm text-gray-300 hover:text-white transition-colors duration-300 after:content-[''] after:absolute after:left-0 after:-bottom-2 after:w-0 after:h-[1px] after:bg-white after:transition-all after:duration-300 hover:after:w-full";

    return (
        <header className="fixed top-0 left-0 w-full z-50 transition-all duration-500 bg-black/50 backdrop-blur-md border-b border-white/5">
            <div className="max-w-[1440px] mx-auto flex justify-between items-center px-10 py-6">

                {/* Logo sang trọng hơn với tracking lớn */}
                <a href={ROUTES.HOME} className="cursor-pointer">
                    <h1 className="text-2xl tracking-[0.5em] font-serif uppercase cursor-pointer text-white">
                        Velaro
                    </h1>
                </a>

                <nav className="flex items-center gap-10">
                    <a href={ROUTES.HOME} className={navLinkClass}>TRANG CHỦ</a>
                    <a href={ROUTES.PRODUCTS} className={navLinkClass}>SẢN PHẨM</a>
                    
                    {user && user.role?.toLowerCase() === "customer" && (
                        <a href={ROUTES.ORDERS} className={navLinkClass}>ĐƠN HÀNG</a>
                    )}

                    {user ? (
                        <>
                            {(user.role?.toLowerCase() === "admin" || user.role?.toLowerCase() === "manager" || user.role?.toLowerCase() === "staff") && (
                                <a href={user.role?.toLowerCase() === "admin" ? ROUTES.ADMIN_DASHBOARD : ROUTES.MANAGER_DASHBOARD} className={navLinkClass}>
                                    Dashboard
                                </a>
                            )}

                            <a href={ROUTES.CART} className="hover:text-white text-gray-300 transition-colors" title="Giỏ hàng">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </a>

                            <span className="text-[12px] tracking-[0.2em] font-body italic text-outline font-medium text-white">
                                Xin chào, {user.fullName || user.email?.split("@")[0]}
                            </span>

                            {["admin", "manager", "staff"].includes(user.role?.toLowerCase()) && (
                                <button onClick={logout} className="text-[10px] uppercase tracking-[0.2em] text-red-400 hover:text-white transition-colors">
                                    Logout
                                </button>
                            )}

                            {user.role?.toLowerCase() === "customer" && (
                                <a href={ROUTES.CUSTOMER_PROFILE} className="group relative">
                                    {user.avatarUrl ? (
                                        <img src={user.avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-white/20 group-hover:border-white transition-all" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:border-white transition-all">
                                            {user.email?.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </a>
                            )}
                        </>
                    ) : (
                        <a href={ROUTES.LOGIN} className={`${navLinkClass} border border-white/20 px-4 py-1.5 hover:border-white transition-all`}>
                            Login
                        </a>
                    )}
                </nav>
            </div>
        </header >
    );
}
