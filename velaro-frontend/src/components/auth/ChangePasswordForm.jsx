import { useState } from 'react';
import profileService from '../../services/profileService';
import { toast } from 'react-toastify';

export default function ChangePasswordForm() {
  const [passData, setPassData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState('');
  
  // OTP States
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  // --- Styles đồng bộ ---
  const inputStyle = "w-full px-4 py-3 text-sm text-gray-200 rounded-lg border border-zinc-700 bg-zinc-800/50 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 outline-none transition-all duration-300 placeholder-zinc-500";
  const errorStyle = "mt-2 text-[11px] text-red-400 bg-red-900/20 border border-red-900/50 px-3 py-2 rounded-md animate-pulse";

  const validatePassword = (password) => {
    if (password.length < 8) return "Mật khẩu phải từ 8 ký tự trở lên.";
    if (!/[A-Z]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 chữ hoa.";
    if (!/[a-z]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 chữ thường.";
    if (!/[0-9]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 chữ số.";
    if (!/[!@#$%^&*]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt.";
    return null;
  };

  const handlePassChange = (e) => {
    const { name, value } = e.target;
    setPassData(prev => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassError('');
    if (passData.newPassword !== passData.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    const validationError = validatePassword(passData.newPassword);
    if (validationError) {
      setPassError(validationError);
      return;
    }
    setPassLoading(true);
    try {
      await profileService.initChangePassword(passData);
      toast.success("Mã OTP đã được gửi về email của bạn. Vui lòng kiểm tra!");
      setShowOtpModal(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi gửi mã OTP");
    } finally {
      setPassLoading(false);
    }
  };

  const handleConfirmChangePassword = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Vui lòng nhập đầy đủ mã OTP 6 số");
      return;
    }
    setOtpLoading(true);
    try {
      await profileService.changePassword({
        ...passData,
        otp: otp
      });
      toast.success("Đổi mật khẩu thành công!");
      setPassData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      setOtp("");
      setShowOtpModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || "OTP không hợp lệ hoặc lỗi đổi mật khẩu");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setPassLoading(true);
    try {
      await profileService.initChangePassword(passData);
      toast.success("Đã gửi lại mã OTP, vui lòng kiểm tra email.");
    } catch (err) {
      toast.error("Gửi lại mã OTP thất bại.");
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="mt-10 pt-10 border-t border-zinc-800">
      <form onSubmit={handleChangePassword} className="space-y-4">
        <h3 className="text-zinc-100 font-semibold tracking-wide mb-4">Bảo mật</h3>
        <input name="oldPassword" type="password" placeholder="Mật khẩu cũ" value={passData.oldPassword} onChange={handlePassChange} className={inputStyle} required />
        <input name="newPassword" type="password" placeholder="Mật khẩu mới" value={passData.newPassword} onChange={handlePassChange} className={inputStyle} required />
        <input name="confirmPassword" type="password" placeholder="Xác nhận mật khẩu" value={passData.confirmPassword} onChange={handlePassChange} className={inputStyle} required />
        {passError && <p className={errorStyle}>{passError}</p>}
        <button type="submit" disabled={passLoading} className="w-full py-3 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 rounded-lg text-xs font-bold uppercase tracking-widest transition">
          {passLoading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
        </button>
      </form>

      {showOtpModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-zinc-950 p-8 rounded-2xl border border-zinc-800 shadow-2xl max-w-md w-full relative">
            <button
              onClick={() => setShowOtpModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition text-lg"
            >
              ✕
            </button>
            <h3 className="text-xl font-semibold text-zinc-100 mb-2">Xác thực OTP</h3>
            <p className="text-sm text-zinc-400 mb-6">
              Mã OTP đã được gửi về email đăng ký của bạn. Vui lòng kiểm tra hộp thư đến để lấy mã xác thực gồm 6 số.
            </p>
            <form onSubmit={handleConfirmChangePassword} className="space-y-4">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Mã OTP 6 số"
                className="w-full text-center tracking-[0.5em] text-lg bg-zinc-900 border border-zinc-800 focus:border-zinc-500 rounded-lg px-4 py-3 outline-none transition text-white placeholder-zinc-700"
                required
              />
              <button
                type="submit"
                disabled={otpLoading || otp.length !== 6}
                className="w-full py-3 bg-zinc-100 hover:bg-white text-black font-bold text-xs uppercase tracking-widest rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {otpLoading ? 'Đang xác thực...' : 'Xác nhận đổi mật khẩu'}
              </button>
            </form>
            <div className="mt-4 text-center">
              <button
                onClick={handleResendOtp}
                disabled={passLoading}
                className="text-xs text-zinc-400 hover:text-white transition underline"
              >
                {passLoading ? 'Đang gửi...' : 'Gửi lại mã OTP'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
