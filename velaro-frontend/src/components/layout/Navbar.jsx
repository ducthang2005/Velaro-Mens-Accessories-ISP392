import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <header className="fixed top-0 left-0 w-full z-50 backdrop-blur-md bg-primary/80 text-on-primary">
            <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">

                <h1 className="text-xl tracking-[0.3em] font-display uppercase">
                    Velaro
                </h1>

                <nav className="flex items-center gap-6 text-sm uppercase tracking-widest">

                    <a href={ROUTES.HOME} className="hover:text-secondary transition">
                        Home
                    </a>

                    <a href={ROUTES.PRODUCTS} className="hover:text-secondary transition">
                        Products
                    </a>

                    {user ? (
                        <>

                            {user.role?.toLowerCase() === "admin" && (
                                <a href={ROUTES.ADMIN_DASHBOARD} className="hover:text-secondary transition">
                                    Dashboard
                                </a>
                            )}

                            {user.role?.toLowerCase() === "manager" && (
                                <a href={ROUTES.MANAGER_DASHBOARD} className="hover:text-secondary transition">
                                    Dashboard
                                </a>
                            )}

                            {user.role?.toLowerCase() === "staff" && (
                                <a href={ROUTES.STAFF_DASHBOARD} className="hover:text-secondary transition">
                                    Dashboard
                                </a>
                            )}
                            <a href={ROUTES.CART} className="relative hover:text-secondary transition" title="Giỏ hàng">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                        d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </a>

                            <span className="text-xs opacity-70 tracking-widest">
                                Hello, {user.fullName || user.email?.split("@")[0]}
                            </span>

                            {/* LOGOUT CHỈ CHO ADMIN / MANAGER / STAFF */}
                            {["admin", "manager", "staff"].includes(user.role?.toLowerCase()) && (
                                <button
                                    onClick={logout}
                                    className="text-xs uppercase tracking-widest text-red-400 opacity-80 hover:opacity-100 hover:text-red-300 transition"
                                >
                                    Logout
                                </button>
                            )}



                            {user.role?.toLowerCase() === "customer" && (
                                <a
                                    href={ROUTES.CUSTOMER_PROFILE}
                                    className="flex items-center hover:opacity-80 transition"
                                    title="Xem hồ sơ"
                                >
                                    {user.avatarUrl ? (
                                        <img
                                            src={user.avatarUrl}
                                            alt="Avatar"
                                            className="w-8 h-8 rounded-full object-cover border border-gray-300"
                                        />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-white text-xs font-bold border border-gray-300">
                                            {user.email
                                                ? user.email.charAt(0).toUpperCase()
                                                : "U"}
                                        </div>
                                    )}
                                </a>
                            )}
                        </>
                    ) : (
                        <a
                            href={ROUTES.LOGIN}
                            className="hover:text-secondary"
                        >
                            Login
                        </a>
                    )}

                </nav>
            </div>
        </header>
    );
}