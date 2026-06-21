import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { login, loginWithGoogle } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import LoginForm from '../../components/auth/LoginForm';
import { redirectByRole } from '../../utils/redirectByRole';
import loginImg from "../../assets/images/login-bg.jpg";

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

  const handleGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        // implicit flow returns access_token
        const data = await loginWithGoogle(tokenResponse.access_token);
        
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("user", JSON.stringify(data));

        authLogin(data);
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
    <main className="w-full h-screen grid grid-cols-1 md:grid-cols-12 overflow-hidden bg-[#0D0D0D] font-sans text-white">

      {/* LEFT - IMAGE & BRANDING */}
      <section className="relative hidden md:block md:col-span-7 h-full">
        <img
          src="https://pub-7003f991c9ee426fa678b8266bdcd9a6.r2.dev/z7958677349044_db5e346b31ed77ba10224e27f79e77e8.jpg"
          className="absolute inset-0 w-full h-full object-cover"
          alt="Luxury background"
        />
        {/* Phủ một lớp gradient tối từ dưới lên để làm nổi bật chữ */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Nội dung text bên trái */}
        <div className="absolute bottom-16 left-16 right-16 text-white max-w-md">
          <span className="text-xs tracking-[0.4em] uppercase text-gray-400 font-medium mb-2 block">
            Tinh hoa tuyển chọn
          </span>
          <h1 className="text-5xl tracking-wide uppercase font-light leading-tight font-serif mb-6">
            SỰ SANG TRỌNG <br /> CỦA ĐÊM
          </h1>
          <div className="w-12 h-[1px] bg-white mb-6"></div>
          <p className="text-sm text-gray-400 leading-relaxed font-light">
            Dành riêng cho biểu tượng đương đại. Hành trình vào kho lưu trữ huyền thoại của bạn bắt đầu tại đây.
          </p>
        </div>
      </section>

      {/* RIGHT - LOGIN FORM */}
      <section className="flex flex-col justify-between items-center px-8 py-10 md:col-span-5 bg-[#0D0D0D] relative overflow-y-auto">
        {/* Spacer top để đẩy form vào giữa */}
        <div className="hidden md:block"></div>

        <div className="w-full max-w-[420px] my-auto">
          <div className="mb-8">
            <h2 className="text-5xl font-serif tracking-wide text-white mb-3">
              Chào mừng trở lại
            </h2>
            <p className="text-[20px] text-gray-400 font-light leading-relaxed">
              Vui lòng xác thực thông tin để truy cập bộ sưu tập riêng của bạn.
            </p>
          </div>

          <LoginForm
            onSubmit={handleLogin}
            loading={loading}
            error={error}
          />

          {/* Google & Facebook Options */}
          <div className="mt-8">
            <p className="text-[11px] tracking-[0.2em] text-center text-gray-500 uppercase mb-4">
              Hoặc tiếp tục với
            </p>
            <div className="grid grid-cols-2 gap-3">

              {/* GOOGLE BUTTON */}
              <button
                type="button"
                onClick={() => handleGoogle()}
                className="flex items-center justify-center gap-2.5 py-2.5 px-4 rounded border border-zinc-800 bg-zinc-900/40 text-xs text-gray-300 hover:bg-zinc-800/80 hover:text-white transition duration-300"
              >
                {/* SVG Google chuẩn */}
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                <span className="text-[15px] font-medium tracking-wide">Google</span>
              </button>

              {/* FACEBOOK BUTTON */}
              <button
                type="button"
                className="flex items-center justify-center gap-2.5 py-2.5 px-4 rounded border border-zinc-800 bg-zinc-900/40 text-xs text-gray-300 hover:bg-zinc-800/80 hover:text-white transition duration-300"
              >
                {/* SVG Facebook chuẩn */}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="#1877F2" />
                </svg>
                <span className="text-[15px] font-medium tracking-wide">Facebook</span>
              </button>

            </div>
          </div>

          {/* Register link */}
          <p className="text-[15px] text-center mt-8 text-gray-400 font-light">
            Chưa có tài khoản?{" "}
            <span
              onClick={() => navigate('/register')}
              className="text-white cursor-pointer font-medium hover:underline ml-1"
            >
              Đăng ký ngay
            </span>
          </p>
          <p className="text-[15px] text-center mt-8 text-gray-400 font-light">
            Quên mật khẩu?{" "}
            <span
              onClick={() => navigate('/reset-password')}
              className="text-white cursor-pointer font-medium hover:underline ml-1"
            >
              Đặt lại mật khẩu
            </span>
          </p>
        </div>

        {/* FOOTER */}
        <footer className="w-full max-w-[420px] flex justify-center gap-6 text-[10px] text-gray-500 font-light mt-10 md:mt-0">
          <a href="#" className="hover:text-gray-300 transition">Pháp lý</a>
          <a href="#" className="hover:text-gray-300 transition">Quyền riêng tư</a>
          <a href="#" className="hover:text-gray-300 transition">Toàn cầu</a>
        </footer>
      </section>
    </main>
  );
}