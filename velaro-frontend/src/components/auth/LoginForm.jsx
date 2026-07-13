import { useState } from 'react';
import { Link } from 'react-router-dom';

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
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-5">
            {error && (
                <div className="text-red-400 bg-red-950/30 border border-red-900/50 p-3 text-xs rounded">
                    {error}
                </div>
            )}

            {/* EMAIL */}
            <div className="flex flex-col space-y-2">
                <label className="text-[10px] tracking-[0.15em] uppercase text-gray-400 font-medium">
                    Địa chỉ Email
                </label>

                <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700"
                    placeholder="ten@velaro.com"
                    required
                />
            </div>

            {/* PASSWORD */}
            <div className="flex flex-col space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-[10px] tracking-[0.15em] uppercase text-gray-400 font-medium">
                        Mật khẩu
                    </label>
                    <Link to="/forgot-password" className="text-[12px] text-white hover:text-gray-300 font-light transition">
                        Quên mật khẩu?
                    </Link>
                </div>
                <div className="relative">
                    <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        className="w-full px-4 py-3 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 outline-none transition duration-200 placeholder-zinc-700 tracking-widest"
                        placeholder="••••••••"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-3.5 text-gray-500 hover:text-white transition"
                    >
                        {showPassword ? (
                            /* Icon mắt bị gạch (Ẩn) */
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                        ) : (
                            /* Icon mắt thường (Hiện) */
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* BUTTON SUBMIT */}
            <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 bg-[#EAEAEA] text-black font-medium text-xs tracking-[0.2em] uppercase rounded hover:bg-[#C0C0C0] active:scale-[0.99] transition duration-200 disabled:opacity-50"
            >
                {loading ? 'Đang xác thực...' : 'Đăng nhập'}
            </button>
        </form>
    );
}