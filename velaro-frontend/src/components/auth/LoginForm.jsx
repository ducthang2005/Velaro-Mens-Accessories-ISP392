import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function LoginForm({ onSubmit, loading, error }) {
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
            {error && (
                <div className="text-red-700 bg-red-50 border border-red-200/80 p-3.5 text-xs rounded-xl flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* EMAIL */}
            <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4f5357]">
                    Địa chỉ Email
                </label>

                <div className="relative rounded-xl border border-[#ded8ce] bg-white focus-within:border-[#a77d45] focus-within:ring-2 focus-within:ring-[#a77d45]/20 transition-all duration-200 shadow-sm">
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 text-sm text-[#25282b] bg-transparent outline-none rounded-xl"
                        required
                    />
                </div>
            </div>

            {/* PASSWORD */}
            <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4f5357]">
                        Mật khẩu
                    </label>
                    <Link to="/forgot-password" className="text-xs text-[#a77d45] hover:text-[#8d6637] font-medium transition">
                        Quên mật khẩu?
                    </Link>
                </div>
                <div className="relative rounded-xl border border-[#ded8ce] bg-white focus-within:border-[#a77d45] focus-within:ring-2 focus-within:ring-[#a77d45]/20 transition-all duration-200 shadow-sm">
                    <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        className="w-full px-4 py-3 pr-11 text-sm text-[#25282b] bg-transparent outline-none rounded-xl tracking-widest"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8a857d] hover:text-[#25282b] transition p-1 cursor-pointer"
                        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    >
                        {showPassword ? (
                            <EyeOff className="w-4 h-4 text-[#a77d45]" />
                        ) : (
                            <Eye className="w-4 h-4" />
                        )}
                    </button>
                </div>
            </div>

            {/* BUTTON SUBMIT */}
            <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-6 rounded-xl bg-[#25282b] hover:bg-[#a77d45] text-white text-xs font-semibold uppercase tracking-[0.2em] shadow-md hover:shadow-lg hover:shadow-[#a77d45]/20 active:scale-[0.99] transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 group cursor-pointer"
            >
                <span>{loading ? 'Đang xác thực...' : 'Đăng nhập'}</span>
                {!loading && (
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                )}
            </button>
        </form>
    );
}
