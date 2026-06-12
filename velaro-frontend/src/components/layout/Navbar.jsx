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
                            <button
                                onClick={logout}
                                className="border border-white px-3 py-1 hover:bg-secondary transition"
                            >
                                Logout
                            </button>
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