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

  // --- Styles đồng bộ với CheckoutPage ---
  const inputStyle = "w-full bg-transparent border-0 border-b-2 border-[#151b2b]/30 focus:ring-0 focus:border-[#151b2b] px-0 py-3 text-lg text-black font-semibold placeholder-gray-400 transition-colors outline-none";
  const errorStyle = "mt-2 text-xs text-red-500 font-medium";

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
    <div className="mt-12 pt-10 border-t border-gray-100">
      <form onSubmit={handleChangePassword} className="space-y-6">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-4">
            <span className="w-8 h-[1px] bg-gray-400"></span>
            Bảo mật
        </h3>
        <input name="oldPassword" type="password" placeholder="Mật khẩu cũ" value={passData.oldPassword} onChange={handlePassChange} className={inputStyle} required />
        <input name="newPassword" type="password" placeholder="Mật khẩu mới" value={passData.newPassword} onChange={handlePassChange} className={inputStyle} required />
        <input name="confirmPassword" type="password" placeholder="Xác nhận mật khẩu" value={passData.confirmPassword} onChange={handlePassChange} className={inputStyle} required />
        {passError && <p className={errorStyle}>{passError}</p>}
        <button type="submit" disabled={passLoading} className="w-full bg-[#151b2b] hover:bg-[#0f131f] text-white py-4 rounded-lg font-bold tracking-widest uppercase transition-colors flex items-center justify-center gap-3 mt-4">
          {passLoading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
        </button>
      </form>

      {showOtpModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.1)] border border-gray-100 max-w-md w-full relative">
            <button
              onClick={() => setShowOtpModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black transition text-lg"
            >
              ✕
            </button>
            <h3 className="text-xl font-bold text-black mb-2 uppercase tracking-wider">Xác thực OTP</h3>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              Mã OTP đã được gửi về email đăng ký của bạn. Vui lòng kiểm tra hộp thư đến để lấy mã xác thực gồm 6 số.
            </p>
            <form onSubmit={handleConfirmChangePassword} className="space-y-8">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Mã OTP 6 số"
                className="w-full text-center tracking-[0.5em] text-2xl bg-transparent border-0 border-b-2 border-[#151b2b]/30 focus:border-[#151b2b] focus:ring-0 rounded-none px-4 py-3 outline-none transition text-black placeholder-gray-300"
                required
              />
              <button
                type="submit"
                disabled={otpLoading || otp.length !== 6}
                className="w-full py-4 bg-[#151b2b] hover:bg-[#0f131f] text-white font-bold text-xs uppercase tracking-widest rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {otpLoading ? 'Đang xác thực...' : 'Xác nhận đổi mật khẩu'}
              </button>
            </form>
            <div className="mt-6 text-center">
              <button
                onClick={handleResendOtp}
                disabled={passLoading}
                className="text-xs text-gray-500 hover:text-black transition font-semibold"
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
