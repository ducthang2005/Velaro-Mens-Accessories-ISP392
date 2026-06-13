import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login } from '../../services/authService';
import LoginForm from '../../components/auth/LoginForm';
import { redirectByRole } from '../../utils/redirectByRole';

export default function Login() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    setError('');

    try {
      const data = await login(email, password);

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("user", JSON.stringify(data));

      authLogin(data);

      redirectByRole(data.role, navigate);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Email hoặc mật khẩu không chính xác'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full h-screen grid grid-cols-1 md:grid-cols-2 overflow-hidden bg-surface">

      {/* LEFT */}
      <section className="relative hidden md:block">
        <img
          src="/assets/images/login-bg.jpg"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute bottom-16 left-16 text-white">
          <h1 className="text-[48px] tracking-[0.3em] uppercase font-bold">
            VELARO
          </h1>
          <p className="italic opacity-80">
            "Sự tinh tế trong từng đường nét."
          </p>
        </div>
      </section>

      {/* RIGHT */}
      <section className="flex items-center justify-center px-8 md:px-16">
        <div className="w-full max-w-sm">

          <div className="mb-10">
            <h1 className="text-3xl font-bold text-primary">
              Đăng nhập
            </h1>
            <p className="text-sm text-on-surface-variant mt-2">
              Vui lòng nhập thông tin để tiếp tục
            </p>
          </div>

          <LoginForm
            onSubmit={handleLogin}
            loading={loading}
            error={error}
          />

          <p className="text-sm text-center mt-6 text-gray-500">
            Chưa có tài khoản?{" "}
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
  );
}