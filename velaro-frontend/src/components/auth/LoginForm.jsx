import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function LoginForm({ onSubmit, loading, error }) {
    const [form, setForm] = useState({ email: '', password: '' });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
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
                <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full px-4 py-3 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700 tracking-widest"
                    placeholder="••••••••"
                    required
                />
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