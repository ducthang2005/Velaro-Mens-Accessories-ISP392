import { useState } from 'react';
import { X, KeyRound, ShieldCheck } from 'lucide-react';
import profileService from '../../services/profileService';
import { toast } from 'react-toastify';

export default function ChangePasswordForm({ onCancel, onSuccess }) {
  const [passData, setPassData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState('');

  // OTP States
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  const inputStyle = "w-full rounded-xl border border-borderColor bg-secondary/35 px-3.5 py-2.5 text-sm font-medium text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:bg-primary focus:ring-2 focus:ring-accentGold/20 transition outline-none";
  const labelStyle = "block text-[11px] font-semibold uppercase tracking-wider text-textSecondary mb-1.5";
  const errorStyle = "mt-1.5 text-xs text-red-500 font-medium";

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
      if (onSuccess) onSuccess();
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
    <div className="w-full">
      <div className="border-b border-borderColor/80 pb-5 mb-6">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accentGold mb-1">
          <KeyRound className="w-3.5 h-3.5" />
          <span>Bảo mật tài&nbsp;khoản</span>
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-textPrimary text-balance">
          Đổi mật&nbsp;khẩu
        </h2>
        <p className="text-xs sm:text-sm text-textSecondary mt-1 text-pretty">
          Nhập mật khẩu hiện tại và mật khẩu mới để nhận mã OTP xác&nbsp;thực.
        </p>
      </div>

      <form onSubmit={handleChangePassword} className="space-y-4 sm:space-y-5">
        <div>
          <label htmlFor="oldPassword" className={labelStyle}>Mật khẩu hiện tại</label>
          <input
            id="oldPassword"
            name="oldPassword"
            type="password"
            placeholder="Nhập mật khẩu hiện tại"
            value={passData.oldPassword}
            onChange={handlePassChange}
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label htmlFor="newPassword" className={labelStyle}>Mật khẩu mới</label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            placeholder="Nhập mật khẩu mới"
            value={passData.newPassword}
            onChange={handlePassChange}
            className={inputStyle}
            required
          />
          <p className="mt-1.5 text-xs text-textMuted text-pretty">
            Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc&nbsp;biệt.
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className={labelStyle}>Xác nhận mật khẩu mới</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Nhập lại mật khẩu mới"
            value={passData.confirmPassword}
            onChange={handlePassChange}
            className={inputStyle}
            required
          />
        </div>

        {passError && <p className={errorStyle}>{passError}</p>}

        <div className="flex items-center justify-end gap-3 pt-6 border-t border-borderColor/80">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-borderColor bg-primary px-5 py-2.5 text-xs font-semibold text-textPrimary hover:bg-secondary transition cursor-pointer whitespace-nowrap"
            >
              Hủy
            </button>
          )}
          <button
            type="submit"
            disabled={passLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accentGold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-accentHover hover:text-white disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{passLoading ? 'Đang xử lý...' : 'Đổi mật khẩu'}</span>
          </button>
        </div>
      </form>

      {showOtpModal && (
        <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-primary p-6 sm:p-8 rounded-2xl shadow-2xl border border-borderColor max-w-md w-full mx-4 relative">
            <button
              type="button"
              aria-label="Đóng"
              onClick={() => setShowOtpModal(false)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-textSecondary hover:bg-secondary hover:text-textPrimary transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accentGold/12 text-accentGold mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-textPrimary mb-1.5 text-balance">
              Xác thực mã&nbsp;OTP
            </h3>
            <p className="text-xs sm:text-sm text-textSecondary mb-6 leading-relaxed text-pretty">
              Mã OTP 6 số đã được gửi về email đăng ký của&nbsp;bạn. Vui lòng kiểm tra hộp thư để xác&nbsp;nhận.
            </p>

            <form onSubmit={handleConfirmChangePassword} className="space-y-5">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="••••••"
                className="w-full text-center tracking-[0.55em] text-2xl font-bold rounded-xl border border-borderColor bg-secondary/40 px-4 py-3 text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:bg-primary focus:ring-2 focus:ring-accentGold/20 outline-none transition"
                required
              />
              <button
                type="submit"
                disabled={otpLoading || otp.length !== 6}
                className="w-full py-3 rounded-xl bg-accentGold hover:bg-accentHover hover:text-white text-black font-bold text-xs uppercase tracking-wider transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                {otpLoading ? 'Đang xác thực...' : 'Xác nhận đổi mật khẩu'}
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={passLoading}
                className="text-xs font-semibold text-textSecondary hover:text-accentGold transition cursor-pointer whitespace-nowrap disabled:opacity-60"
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
