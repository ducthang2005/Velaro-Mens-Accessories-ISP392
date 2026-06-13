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

                    <a href="/" className="hover:text-secondary transition">Home</a>
                    <a href="/products" className="hover:text-secondary transition">Shop</a>

                    {user ? (
                        <>
                            <span className="text-xs opacity-70">{user.role}</span>
                            
                            {/* Hiển thị Dashboard cho admin/manager/staff */}
                            {['admin', 'manager', 'staff'].includes(user.role?.toLowerCase()) && (
                                <a href={`/${user.role?.toLowerCase()}/dashboard`} className="hover:text-secondary transition">Dashboard</a>
                            )}

                            <button
                                onClick={logout}
                                className="border border-white px-3 py-1 hover:bg-secondary transition"
                            >
                                Logout
                            </button>

                            {/* Hiển thị Profile chỉ cho customer ở ngoài cùng bên phải */}
                            {user.role?.toLowerCase() === 'customer' && (
                                <a href="/customer/profile" className="flex items-center hover:opacity-80 transition" title="Xem hồ sơ">
                                    {user.avatarUrl ? (
                                        <img src={user.avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-gray-300" />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-white text-xs font-bold border border-gray-300">
                                            {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
                                        </div>
                                    )}
                                </a>
                            )}
                        </>
                    ) : (
                        <a href="/login" className="hover:text-secondary">
                            Login
                        </a>
                    )}

                </nav>

            </div>
        </header>
    );
}