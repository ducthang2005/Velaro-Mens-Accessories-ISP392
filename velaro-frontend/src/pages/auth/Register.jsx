import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import RegisterForm from '../../components/auth/RegisterForm';
import { register, verifyRegisterOtp, resendRegisterOtp } from '../../services/authService';
import boutiqueHero from "../../assets/images/velaro-boutique-hero.webp";

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState('register'); // 'register' | 'verify'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleRegisterSubmit = async (formData) => {
    try {
      await register(formData);
      setEmail(formData.email);
      setStep('verify');
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.error || error.response?.data?.message || "Đăng ký thất bại, vui lòng thử lại.";
      alert(msg);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyRegisterOtp(email, otp);
      alert("Xác thực thành công! Vui lòng đăng nhập.");
      navigate('/login');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Mã OTP không đúng hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendRegisterOtp(email);
      alert("Đã gửi lại mã OTP, vui lòng kiểm tra email.");
    } catch (error) {
      console.error(error);
      alert("Gửi lại mã thất bại.");
    } finally {
      setResending(false);
    }
  };

  const handleBackToRegister = () => {
    setOtp('');
    setStep('register');
  };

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

        {/* Empty top space for clean breathing room */}
        <div className="relative z-10" />

        {/* Editorial Typography */}
        <div className="relative z-10 max-w-xl my-auto py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-[#c9a368] mb-3">
            Khởi đầu đặc quyền
          </p>
          <h1 className="font-luxury text-4xl xl:text-5xl 2xl:text-6xl font-medium leading-[1.05] tracking-tight text-[#fbf9f5] mb-6">
            Gia nhập Velaro
          </h1>
          <div className="w-16 h-0.5 bg-[#a77d45] mb-6" />
          <p className="text-sm md:text-base leading-relaxed text-[#ded5c8] font-light max-w-md">
            Trở thành một phần của cộng đồng tinh hoa. Khám phá những bộ sưu tập giới hạn và tận hưởng đặc quyền dành riêng cho bạn từ hôm nay.
          </p>
        </div>

        {/* Bottom Quote & Copyright */}
        <div className="relative z-10 flex items-center justify-between text-xs text-[#8f8576]">
          <span>© 2026 VELARO</span>
          <span className="italic font-display text-base text-[#b8ad9e]">“Chi tiết tạo nên đẳng cấp.”</span>
        </div>
      </section>

      {/* RIGHT - FORM (5 COLS - WARM CHAMPAGNE LIGHT) */}
      <section className="lg:col-span-5 flex flex-col justify-between p-8 sm:p-12 xl:p-14 bg-[#fbf9f5] border-l border-[#ded8ce] relative overflow-y-auto">
        
        {/* Top navigation */}
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#8d6637] hover:text-[#25282b] transition group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Quay lại trang chủ</span>
          </Link>

          <div className="text-right">
            <span className="text-xs text-[#8a857d]">Đã có tài khoản?</span>
            <Link
              to="/login"
              className="ml-1.5 text-xs font-semibold text-[#a77d45] hover:text-[#8d6637] underline underline-offset-4"
            >
              Đăng nhập
            </Link>
          </div>
        </div>

        {/* Main Content Box */}
        <div className="w-full max-w-[430px] mx-auto my-auto py-4">
          {step === 'register' ? (
            <>
              <div className="mb-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#a77d45] mb-2">
                  Thành viên mới
                </p>
                <h2 className="font-luxury text-3xl sm:text-4xl text-[#25282b] tracking-tight mb-2">
                  Tạo tài khoản
                </h2>
                <p className="text-sm text-[#62666a] leading-relaxed">
                  Trở thành thành viên để trải nghiệm đặc quyền mua sắm riêng biệt.
                </p>
              </div>

              <RegisterForm onSubmit={handleRegisterSubmit} />

              <p className="text-xs text-center mt-6 text-[#8a857d] sm:hidden">
                Đã có tài khoản?{' '}
                <Link
                  to="/login"
                  className="text-[#a77d45] font-semibold hover:underline ml-1"
                >
                  Đăng nhập ngay
                </Link>
              </p>
            </>
          ) : (
            <div className="py-4">
              <div className="mb-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#a77d45] mb-2">
                  Bảo mật thông tin
                </p>
                <h2 className="font-luxury text-3xl sm:text-4xl text-[#25282b] tracking-tight mb-2">
                  Xác thực email
                </h2>
                <p className="text-sm text-[#62666a] leading-relaxed">
                  Velaro đã gửi mã OTP gồm 6 chữ số đến địa chỉ{' '}
                  <span className="font-semibold text-[#25282b]">{email}</span>
                </p>
              </div>

              <form onSubmit={handleVerifySubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4f5357]">
                    Mã xác thực 6 số
                  </label>
                  <div className="relative rounded-xl border border-[#ded8ce] bg-white focus-within:border-[#a77d45] focus-within:ring-2 focus-within:ring-[#a77d45]/20 transition-all duration-200 shadow-sm">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••••"
                      className="w-full text-center tracking-[0.6em] text-xl font-medium py-3.5 bg-transparent outline-none rounded-xl text-[#25282b]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#25282b] hover:bg-[#a77d45] text-white text-xs font-semibold uppercase tracking-[0.2em] shadow-md hover:shadow-lg hover:shadow-[#a77d45]/20 active:scale-[0.99] transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <span>{loading ? "Đang xác thực..." : "Hoàn tất đăng ký"}</span>
                  {!loading && (
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  )}
                </button>
              </form>

              <div className="mt-7 flex flex-col items-center gap-2 text-xs text-[#8a857d]">
                <p>
                  Chưa nhận được mã?{' '}
                  <button
                    type="button"
                    onClick={!resending ? handleResend : undefined}
                    disabled={resending}
                    className="text-[#a77d45] font-semibold hover:underline ml-1 cursor-pointer"
                  >
                    {resending ? "Đang gửi..." : "Gửi lại mã"}
                  </button>
                </p>
                <button
                  type="button"
                  onClick={handleBackToRegister}
                  className="text-[#62666a] hover:text-[#25282b] underline transition cursor-pointer"
                >
                  Quay lại sửa email
                </button>
              </div>
            </div>
          )}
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
