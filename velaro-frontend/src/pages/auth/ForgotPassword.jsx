import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { forgotPassword, verifyResetOtp, resetPassword } from '../../services/authService';
import { toast } from 'react-toastify';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // form state
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [resetToken, setResetToken] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return setError('Vui lòng nhập email');
    
    setLoading(true);
    setError('');
    try {
      await forgotPassword(email);
      setStep(2);
      toast.success('Mã OTP đã được gửi đến email của bạn');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi mã OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) return setError('Vui lòng nhập mã OTP');

    setLoading(true);
    setError('');
    try {
      const data = await verifyResetOtp(email, otp);
      setResetToken(data.resetToken);
      setStep(3);
      toast.success('Xác thực OTP thành công');
    } catch (err) {
      setError(err.response?.data?.message || 'Mã OTP không hợp lệ');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return setError('Mật khẩu xác nhận không khớp');
    }
    if (newPassword.length < 6) {
      return setError('Mật khẩu phải có ít nhất 6 ký tự');
    }

    setLoading(true);
    setError('');
    try {
      await resetPassword(resetToken, newPassword);
      toast.success('Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể đặt lại mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full h-screen grid grid-cols-1 md:grid-cols-12 overflow-hidden bg-[#0D0D0D] font-sans text-white">
      {/* LEFT - IMAGE & BRANDING */}
      <section className="relative hidden md:block md:col-span-7 h-full">
        <img
          src="https://pub-7003f991c9ee426fa678b8266bdcd9a6.r2.dev/z7958677349044_db5e346b31ed77ba10224e27f79e77e8.jpg"
          className="absolute inset-0 w-full h-full object-cover"
          alt="Luxury background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-16 left-16 right-16 text-white max-w-md">
          <span className="text-xs tracking-[0.4em] uppercase text-gray-400 font-medium mb-2 block">
            Tinh hoa tuyển chọn
          </span>
          <h1 className="text-5xl tracking-wide uppercase font-light leading-tight font-serif mb-6">
            KHÔI PHỤC <br /> TRUY CẬP
          </h1>
          <div className="w-12 h-[1px] bg-white mb-6"></div>
          <p className="text-sm text-gray-400 leading-relaxed font-light">
            Chúng tôi sẽ giúp bạn lấy lại quyền truy cập vào bộ sưu tập cá nhân một cách nhanh chóng và an toàn.
          </p>
        </div>
      </section>

      {/* RIGHT - FORM */}
      <section className="flex flex-col justify-between items-center px-8 py-10 md:col-span-5 bg-[#0D0D0D] relative overflow-y-auto">
        <div className="hidden md:block"></div>
        <div className="w-full max-w-[420px] my-auto">
          <div className="mb-8">
            <h2 className="text-5xl font-serif tracking-wide text-white mb-3">
              Quên mật khẩu
            </h2>
            <p className="text-[20px] text-gray-400 font-light leading-relaxed">
              {step === 1 && 'Vui lòng nhập email đã đăng ký để nhận mã OTP.'}
              {step === 2 && 'Vui lòng nhập mã OTP vừa được gửi đến email của bạn.'}
              {step === 3 && 'Tạo mật khẩu mới cho tài khoản của bạn.'}
            </p>
          </div>

          <form onSubmit={step === 1 ? handleSendOtp : step === 2 ? handleVerifyOtp : handleResetPassword} className="space-y-5">
            {error && (
              <div className="text-red-400 bg-red-950/30 border border-red-900/50 p-3 text-xs rounded">
                {error}
              </div>
            )}

            {step === 1 && (
              <div className="flex flex-col space-y-2">
                <label className="text-[10px] tracking-[0.15em] uppercase text-gray-400 font-medium">
                  Địa chỉ Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700"
                  placeholder="ten@velaro.com"
                  required
                />
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col space-y-2">
                <label className="text-[10px] tracking-[0.15em] uppercase text-gray-400 font-medium">
                  Mã OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-4 py-3 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700 tracking-widest text-center text-xl font-bold"
                  placeholder="••••••"
                  required
                />
              </div>
            )}

            {step === 3 && (
              <>
                <div className="flex flex-col space-y-2">
                  <label className="text-[10px] tracking-[0.15em] uppercase text-gray-400 font-medium">
                    Mật khẩu mới
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700 tracking-widest"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="flex flex-col space-y-2">
                  <label className="text-[10px] tracking-[0.15em] uppercase text-gray-400 font-medium">
                    Xác nhận mật khẩu
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700 tracking-widest"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-[#EAEAEA] text-black font-medium text-xs tracking-[0.2em] uppercase rounded hover:bg-[#C0C0C0] active:scale-[0.99] transition duration-200 disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : (step === 1 ? 'Gửi mã OTP' : step === 2 ? 'Xác nhận' : 'Đổi mật khẩu')}
            </button>
          </form>

          <p className="text-[15px] text-center mt-8 text-gray-400 font-light">
            Nhớ mật khẩu?{" "}
            <span
              onClick={() => navigate('/login')}
              className="text-white cursor-pointer font-medium hover:underline ml-1"
            >
              Đăng nhập
            </span>
          </p>
        </div>

        <footer className="w-full max-w-[420px] flex justify-center gap-6 text-[10px] text-gray-500 font-light mt-10 md:mt-0">
          <a href="#" className="hover:text-gray-300 transition">Pháp lý</a>
          <a href="#" className="hover:text-gray-300 transition">Quyền riêng tư</a>
          <a href="#" className="hover:text-gray-300 transition">Toàn cầu</a>
        </footer>
      </section>
    </main>
  );
}
