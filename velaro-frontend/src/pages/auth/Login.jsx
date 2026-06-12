import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { login as loginService } from '../../services/authService'

export default function Login() {
  const navigate = useNavigate()
  const { login: authLogin } = useAuth()

  // ================= STATE =================
  const [form, setForm] = useState({
    email: '',
    password: '',
    remember: false,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const data = await loginService(form.email, form.password)

      // data = { token, user: { role, name, ... } }
      authLogin(data)

      const role = data.role

      if (role === 'admin') navigate('/admin/dashboard')
      else if (role === 'manager') navigate('/manager/dashboard')
      else if (role === 'staff') navigate('/staff/dashboard')
      else navigate('/')

    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
  }

  // ================= UI =================
  return (
    <main className="w-full h-screen grid grid-cols-1 md:grid-cols-2 overflow-hidden bg-surface">

      {/* ================= LEFT SIDE ================= */}
      <section className="relative hidden md:block">
        <img
          src="/assets/images/login-bg.jpg"
          alt="VELARO"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/30 luxury-gradient" />

        <div className="absolute bottom-16 left-16 text-white">
          <h1 className="text-[48px] tracking-[0.3em] uppercase font-bold">
            VELARO
          </h1>
          <p className="italic opacity-80">
            "Sự tinh tế trong từng đường nét."
          </p>
        </div>
      </section>

      {/* ================= RIGHT SIDE ================= */}
      <section className="flex items-center justify-center px-8 md:px-16">

        <div className="w-full max-w-sm">

          {/* TITLE */}
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-primary">
              Đăng nhập
            </h1>
            <p className="text-sm text-on-surface-variant mt-2">
              Vui lòng nhập thông tin để tiếp tục
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-4 text-red-600 bg-red-50 p-3 text-sm rounded">
              {error}
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* EMAIL */}
            <div>
              <label className="text-sm text-on-surface-variant">
                Email
              </label>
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
              <label className="text-sm text-on-surface-variant">
                Mật khẩu
              </label>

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
              <span className="text-sm text-gray-600">
                Ghi nhớ tôi
              </span>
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

          {/* REGISTER LINK */}
          <p className="text-sm text-center mt-6 text-gray-500">
            Chưa có tài khoản?{' '}
            <span
              onClick={() => navigate('/register')}
              className="text-black cursor-pointer font-semibold"
            >
              Đăng ký
            </span>
          </p>

        </div>
      </section>
    </main>
  )
}