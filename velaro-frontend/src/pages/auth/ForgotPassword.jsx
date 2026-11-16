import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { forgotPassword, verifyResetOtp, resetPassword } from "../../services/authService";
import { toast } from "react-toastify";
import boutiqueHero from "../../assets/images/velaro-boutique-hero.webp";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form states
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [resetToken, setResetToken] = useState("");

  // Countdown cho việc gửi lại OTP
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Gửi OTP qua email (Bước 1)
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email || !email.trim()) {
      return setError("Vui lòng nhập địa chỉ email");
    }

    setLoading(true);
    setError("");
    try {
      await forgotPassword(email.trim());
      setStep(2);
      setCountdown(60);
      toast.success("Mã OTP đã được gửi đến email của bạn");
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Không thể gửi mã OTP. Vui lòng kiểm tra lại email.");
    } finally {
      setLoading(false);
    }
  };

  // Gửi lại OTP (Bước 2)
  const handleResendOtp = async () => {
    if (countdown > 0 || loading) return;
    setLoading(true);
    setError("");
    try {
      await forgotPassword(email.trim());
      setCountdown(60);
      toast.success("Mã OTP mới đã được gửi lại đến email của bạn");
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Không thể gửi lại mã OTP");
    } finally {
      setLoading(false);
    }
  };

  // Xác thực OTP (Bước 2)
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || !otp.trim()) {
      return setError("Vui lòng nhập mã OTP");
    }

    setLoading(true);
    setError("");
    try {
      const data = await verifyResetOtp(email.trim(), otp.trim());
      setResetToken(data.resetToken);
      setStep(3);
      toast.success("Xác thực OTP thành công");
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Mã OTP không chính xác hoặc đã hết hạn");
    } finally {
      setLoading(false);
    }
  };

  // Đặt lại mật khẩu mới (Bước 3)
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      return setError("Mật khẩu mới phải có ít nhất 6 ký tự");
    }
    if (newPassword !== confirmPassword) {
      return setError("Mật khẩu xác nhận không khớp");
    }

    setLoading(true);
    setError("");
    try {
      await resetPassword(resetToken, newPassword);
      toast.success("Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Không thể đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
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

      {/* RIGHT - FORGOT PASSWORD FORM (5 COLS - WARM CHAMPAGNE LIGHT) */}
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
              Quên mật khẩu
            </h2>
            <p className="text-sm text-[#62666a] leading-relaxed">
              {step === 1 && "Vui lòng nhập email đã đăng ký để nhận mã OTP xác thực."}
              {step === 2 && `Mã xác thực gồm 6 số đã được gửi tới ${email}.`}
              {step === 3 && "Thiết lập mật khẩu mới an toàn cho tài khoản của bạn."}
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-3.5 rounded-xl border border-red-200 bg-red-50 text-xs text-red-600 flex items-center gap-2 animate-fadeIn">
              <span className="font-semibold">•</span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={
              step === 1
                ? handleSendOtp
                : step === 2
                ? handleVerifyOtp
                : handleResetPassword
            }
            className="space-y-5"
          >
            {/* STEP 1: NHẬP EMAIL */}
            {step === 1 && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a857d] block">
                  Địa chỉ Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ten@velaro.com"
                  required
                  autoFocus
                  className="w-full px-4 py-3 text-xs rounded-xl border border-[#ded8ce] bg-white text-[#25282b] placeholder-[#b0a89d] outline-none transition focus:border-[#a77d45] focus:ring-2 focus:ring-[#a77d45]/20"
                />
              </div>
            )}

            {/* STEP 2: NHẬP OTP */}
            {step === 2 && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a857d] block">
                      Mã xác thực OTP
                    </label>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[11px] font-medium text-[#a77d45] hover:underline"
                    >
                      Đổi email
                    </button>
                  </div>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="••••••"
                    maxLength={6}
                    required
                    autoFocus
                    className="w-full px-4 py-3 text-center text-xl font-bold tracking-[0.4em] rounded-xl border border-[#ded8ce] bg-white text-[#25282b] placeholder-[#b0a89d] outline-none transition focus:border-[#a77d45] focus:ring-2 focus:ring-[#a77d45]/20"
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[#8a857d] pt-1">
                  <span>Chưa nhận được mã?</span>
                  <button
                    type="button"
                    disabled={countdown > 0 || loading}
                    onClick={handleResendOtp}
                    className="font-semibold text-[#a77d45] hover:underline disabled:text-[#8a857d] disabled:no-underline"
                  >
                    {countdown > 0 ? `Gửi lại sau (${countdown}s)` : "Gửi lại mã"}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: MẬT KHẨU MỚI */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a857d] block">
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Ít nhất 6 ký tự"
                      minLength={6}
                      required
                      autoFocus
                      className="w-full px-4 py-3 pr-10 text-xs rounded-xl border border-[#ded8ce] bg-white text-[#25282b] placeholder-[#b0a89d] outline-none transition focus:border-[#a77d45] focus:ring-2 focus:ring-[#a77d45]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a857d] hover:text-[#25282b] transition-colors"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a857d] block">
                    Xác nhận mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới"
                      minLength={6}
                      required
                      className="w-full px-4 py-3 pr-10 text-xs rounded-xl border border-[#ded8ce] bg-white text-[#25282b] placeholder-[#b0a89d] outline-none transition focus:border-[#a77d45] focus:ring-2 focus:ring-[#a77d45]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a857d] hover:text-[#25282b] transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#1f1c18] hover:bg-[#a77d45] text-white text-xs font-semibold uppercase tracking-[0.2em] shadow-sm hover:shadow-md transition-all duration-300 disabled:opacity-50 mt-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {loading
                  ? "Đang xử lý..."
                  : step === 1
                  ? "Gửi mã OTP →"
                  : step === 2
                  ? "Xác nhận mã OTP →"
                  : "Cập nhật mật khẩu →"}
              </span>
            </button>
          </form>

          {/* Back to Login Link */}
          <div className="text-center mt-8">
            <span className="text-xs text-[#8a857d]">Nhớ mật khẩu?</span>
            <Link
              to="/login"
              className="ml-1.5 text-xs font-semibold text-[#a77d45] hover:text-[#8d6637] underline underline-offset-4"
            >
              Đăng nhập
            </Link>
          </div>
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
