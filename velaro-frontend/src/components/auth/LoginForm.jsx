import { useState } from 'react';

export default function LoginForm({ onSubmit, loading, error }) {
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ email: '', password: '', remember: false });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-6">
            {error && (
                <div className="mb-4 text-red-600 bg-red-50 p-3 text-sm rounded">
                    {error}
                </div>
            )}

            {/* EMAIL */}
            <div>
                <label className="text-sm text-on-surface-variant">Email</label>
                <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full py-3 border-b border-outline bg-transparent focus:border-secondary outline-none"
                    placeholder="example@velaro.com"
                    required
                />
            </div>

            {/* PASSWORD */}
            <div>
                <label className="text-sm text-on-surface-variant">Mật khẩu</label>
                <div className="relative">
                    <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        className="w-full py-3 border-b border-outline bg-transparent focus:border-secondary outline-none"
                        placeholder="••••••••"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-0 top-3 text-sm text-gray-500"
                    >
                        {showPassword ? 'Hide' : 'Show'}
                    </button>
                </div>
            </div>

            {/* REMEMBER */}
            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    name="remember"
                    checked={form.remember}
                    onChange={handleChange}
                />
                <span className="text-sm text-gray-600">Ghi nhớ tôi</span>
            </div>

            {/* BUTTON */}
            <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-black text-white uppercase tracking-widest hover:bg-secondary transition"
            >
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
        </form>
    );
}