import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import { ArrowLeft } from 'lucide-react';
import { login, loginWithGoogle } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import LoginForm from '../../components/auth/LoginForm';
import { redirectByRole } from '../../utils/redirectByRole';
import cartService from '../../services/cartService';
import boutiqueHero from "../../assets/images/velaro-boutique-hero.webp";

function LoginContent() {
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
      
      // Sync guest cart before redirect
      try {
        await cartService.syncGuestCart();
      } catch (syncErr) {
        console.error("Failed to sync guest cart:", syncErr);
      }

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

  const handleGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        const data = await loginWithGoogle(tokenResponse.access_token);
        
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("user", JSON.stringify(data));

        authLogin(data);

        try {
          await cartService.syncGuestCart();
        } catch (syncErr) {
          console.error("Failed to sync guest cart:", syncErr);
        }

        redirectByRole(data.role, navigate);
      } catch (err) {
        setError(err.response?.data?.message || 'Đăng nhập Google thất bại');
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setError('Đăng nhập Google bị hủy hoặc thất bại');
    }
  });

  return (
    <main className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#fbf9f5] font-body text-[#25282b] selection:bg-[#a77d45]/20">

      {/* LEFT - LUXURY SHOWCASE (7 COLS) */}
      <section className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-10 xl:p-14 overflow-hidden bg-[#1f1c18] text-white">
        {/* Boutique Imagery with Warm Amber Vignette */}
        <img
          src={boutiqueHero}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45 mix-blend-luminosity scale-105 transition-transform duration-1000"
          alt="Velaro Men Lifestyle"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#181613] via-[#181613]/60 to-[#181613]/40" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(167,125,69,0.3),transparent_65%)]" />

        {/* Empty top space for clean, minimal breathing room */}
        <div className="relative z-10" />

        {/* Editorial Typography */}
        <div className="relative z-10 max-w-xl my-auto py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-[#c9a368] mb-3">
            Tinh hoa phụ kiện quý ông
          </p>
          <h1 className="font-luxury text-4xl xl:text-5xl 2xl:text-6xl font-medium leading-[1.05] tracking-tight text-[#fbf9f5] mb-6">
            Thanh lịch từ những điều tinh tế.
          </h1>
          <div className="w-16 h-0.5 bg-[#a77d45] mb-6" />
          <p className="text-sm md:text-base leading-relaxed text-[#ded5c8] font-light max-w-md">
            Bộ sưu tập phụ kiện nam cao cấp từ da bò Ý thủ công, đồng hồ cơ khí và trang sức độc bản định hình khí chất riêng của bạn.
          </p>
        </div>

        {/* Bottom Quote & Copyright */}
        <div className="relative z-10 flex items-center justify-between text-xs text-[#8f8576]">
          <span>© 2026 VELARO</span>
          <span className="italic font-display text-base text-[#b8ad9e]">“Chi tiết tạo nên đẳng cấp.”</span>
        </div>
      </section>

      {/* RIGHT - LOGIN FORM (5 COLS - WARM CHAMPAGNE LIGHT) */}
      <section className="lg:col-span-5 flex flex-col justify-between p-8 sm:p-12 xl:p-14 bg-[#fbf9f5] border-l border-[#ded8ce] relative overflow-y-auto">
        
        {/* Top navigation */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#8d6637] hover:text-[#25282b] transition group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Quay lại trang chủ</span>
          </Link>

          <div className="text-right">
            <span className="text-xs text-[#8a857d]">Chưa có tài khoản?</span>
            <Link
              to="/register"
              className="ml-1.5 text-xs font-semibold text-[#a77d45] hover:text-[#8d6637] underline underline-offset-4"
            >
              Đăng ký
            </Link>
          </div>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-[400px] mx-auto my-auto py-6">
          <div className="mb-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#a77d45] mb-2">
              Không gian đặc quyền
            </p>
            <h2 className="font-luxury text-3xl sm:text-4xl text-[#25282b] tracking-tight mb-2.5">
              Chào mừng trở lại
            </h2>
            <p className="text-sm text-[#62666a] leading-relaxed">
              Vui lòng xác thực thông tin để truy cập bộ sưu tập riêng của bạn.
            </p>
          </div>

          <LoginForm
            onSubmit={handleLogin}
            loading={loading}
            error={error}
          />

          {/* Google Option */}
          <div className="mt-8">
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#ded8ce]" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-[0.2em]">
                <span className="bg-[#fbf9f5] px-3 text-[#8a857d] font-medium">Hoặc tiếp tục với</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleGoogle()}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[#ded8ce] bg-white hover:border-[#a77d45] text-xs font-semibold text-[#25282b] shadow-sm hover:shadow-md transition-all duration-300"
            >
              {/* Google SVG */}
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span className="text-xs font-semibold tracking-wide">Tiếp tục với Google</span>
            </button>
          </div>

          {/* Mobile Register Link */}
          <p className="text-xs text-center mt-7 text-[#8a857d] sm:hidden">
            Chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="text-[#a77d45] font-semibold hover:underline ml-1"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>

        {/* Footer */}
        <footer className="w-full pt-4 border-t border-[#ded8ce]/70 flex justify-center gap-6 text-[11px] text-[#8a857d]">
          <a href="#" className="hover:text-[#25282b] transition">Pháp lý</a>
          <a href="#" className="hover:text-[#25282b] transition">Quyền riêng tư</a>
          <a href="#" className="hover:text-[#25282b] transition">Toàn cầu</a>
        </footer>

      </section>
    </main>
  );
}

export default function Login() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <LoginContent />
    </GoogleOAuthProvider>
  );
}
