import { useState } from 'react';
import profileService from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { toast } from "react-toastify";

export default function ProfileEditForm({ profile, setProfile, onCancel, onSuccess }) {
  const { updateUser } = useAuth();

  // --- Styles đồng bộ ---
  const inputStyle = "w-full px-4 py-3 text-sm text-gray-200 rounded-lg border border-zinc-700 bg-zinc-800/50 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 outline-none transition-all duration-300 placeholder-zinc-500";
  const labelStyle = "text-[10px] tracking-[0.2em] font-bold text-zinc-500 uppercase mb-2 block";
  const errorStyle = "mt-2 text-[11px] text-red-400 bg-red-900/20 border border-red-900/50 px-3 py-2 rounded-md animate-pulse";

  const [formData, setFormData] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
    gender: profile.gender || 'MALE',
    dateOfBirth: profile.dateOfBirth || '',
    address: profile.address || ''
  });

  const [passData, setPassData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [passError, setPassError] = useState('');

  const validatePassword = (password) => {
    if (password.length < 8) return "Mật khẩu phải từ 8 ký tự trở lên.";
    if (!/[A-Z]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 chữ hoa.";
    if (!/[a-z]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 chữ thường.";
    if (!/[0-9]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 chữ số.";
    if (!/[!@#$%^&*]/.test(password)) return "Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt.";
    return null;
  };

  const validateInfo = () => {
    const newErrors = {};

    // 1. Phone validation
    const phoneRegex = /^(03[2-9]|08[6]|09[678]|07[0678]|08[9]|09[03]|08[1-6]|08[8]|09[14]|05[268]|09[2]|05[9]|09[9])\d{7}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
        newErrors.phone = "Số điện thoại không hợp lệ (10 số, thuộc các nhà mạng VN).";
    }

    // 2. Full Name validation
    const trimmedName = formData.fullName.trim();
    const nameRegex = /^[\p{L}\s]+$/u;
    if (trimmedName.length < 2 || trimmedName.length > 255) {
        newErrors.fullName = "Họ tên phải từ 2 đến 255 ký tự.";
    } else if (!nameRegex.test(trimmedName)) {
        newErrors.fullName = "Họ tên chỉ được chứa chữ cái và khoảng trắng.";
    }

    // 3. Date of Birth validation
    if (formData.dateOfBirth) {
        const dob = new Date(formData.dateOfBirth);
        const now = new Date();
        if (dob > now) {
            newErrors.dateOfBirth = "Ngày sinh không thể ở tương lai.";
        } else {
            let age = now.getFullYear() - dob.getFullYear();
            const m = now.getMonth() - dob.getMonth();
            if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
                age--;
            }
            if (age < 13) {
                newErrors.dateOfBirth = "Bạn phải từ 13 tuổi trở lên.";
            } else if (age > 120) {
                newErrors.dateOfBirth = "Tuổi không hợp lệ.";
            }
        }
    }

    // 4. Gender validation
    if (!["MALE", "FEMALE", "OTHER"].includes(formData.gender)) {
        newErrors.gender = "Giới tính không hợp lệ.";
    }

    // 5. Address validation
    if (!formData.address || !formData.address.trim()) {
        newErrors.address = "Vui lòng nhập địa chỉ.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInfoChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handlePassChange = (e) => {
    const { name, value } = e.target;
    setPassData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const result = await profileService.uploadAvatar(fd);
      const updatedProfile = {
        ...profile, avatarUrl: result.avatarUrl
      };
      setProfile(updatedProfile);
      updateUser(updatedProfile);
      toast.success('Tải ảnh đại diện thành công!')
    } catch (err) {
      toast.error("Lỗi khi tải ảnh lên");
    }
  };

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    if (!validateInfo()) {
        return;
    }

    setLoading(true);
    try {
      const updatedProfile = await profileService.updateProfile(formData);
      setProfile(updatedProfile);
      updateUser(updatedProfile);
      toast.success('Cập nhật thông tin thành công!');
      onCancel();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật thông tin');
    } finally {
      setLoading(false);
    }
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
      await profileService.changePassword(passData);
      toast.success("Đổi mật khẩu thành công!");
      setPassData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi đổi mật khẩu");
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-8 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-2xl text-gray-200">
      <div className="flex flex-col items-center mb-10">
        <div className="relative group">
          <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-zinc-700 ring-4 ring-zinc-800 transition-transform group-hover:scale-105">
            {profile?.avatarUrl ? <img src={profile.avatarUrl} className="w-full h-full object-cover" /> :
              <div className="w-full h-full bg-gradient-to-br from-zinc-700 to-zinc-600 flex items-center justify-center text-3xl font-bold text-zinc-300">
                {profile?.email?.[0] || 'U'}
              </div>
            }
          </div>
          <label className="absolute bottom-0 right-0 bg-white text-black p-2 rounded-full shadow-lg cursor-pointer hover:bg-zinc-200 transition">
            <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
            ✎
          </label>
        </div>
      </div>

      <form onSubmit={handleSaveInfo} className="space-y-6">
        <h3 className="text-zinc-100 font-semibold tracking-wide border-b border-zinc-800 pb-3 mb-6">Thông tin cá nhân</h3>
        <div>
          <label className={labelStyle}>Địa chỉ Email</label>
          <input value={profile?.email || ''} readOnly className={`${inputStyle} opacity-50 cursor-not-allowed`} />
        </div>

        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className={labelStyle}>Họ và tên</label>
            <input name="fullName" value={formData.fullName} onChange={handleInfoChange} className={inputStyle} required />
            {errors.fullName && <p className={errorStyle}>{errors.fullName}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelStyle}>Số điện thoại</label>
              <input name="phone" value={formData.phone} onChange={handleInfoChange} className={inputStyle} />
              {errors.phone && <p className={errorStyle}>{errors.phone}</p>}
            </div>
            <div>
              <label className={labelStyle}>Giới tính</label>
              <select name="gender" value={formData.gender} onChange={handleInfoChange} className={inputStyle}>
                <option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option>
              </select>
              {errors.gender && <p className={errorStyle}>{errors.gender}</p>}
            </div>
          </div>
          <div>
            <label className={labelStyle}>Ngày sinh</label>
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInfoChange} className={`${inputStyle} [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-50 hover:[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:cursor-pointer`} />
            {errors.dateOfBirth && <p className={errorStyle}>{errors.dateOfBirth}</p>}
          </div>
          {/* TRƯỜNG ĐỊA CHỈ */}
          <div>
            <label className={labelStyle}>Địa chỉ</label>
            <textarea name="address" value={formData.address} onChange={handleInfoChange} className={`${inputStyle} min-h-[80px] resize-none`} />
            {errors.address && <p className={errorStyle}>{errors.address}</p>}
          </div>
        </div>

        <button type="submit" disabled={loading} className="w-full py-4 bg-zinc-100 hover:bg-white text-black font-bold text-xs uppercase tracking-[0.2em] rounded-lg transition active:scale-[0.98]">
          {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="mt-10 pt-10 border-t border-zinc-800 space-y-4">
        <h3 className="text-zinc-100 font-semibold tracking-wide mb-4">Bảo mật</h3>
        <input name="oldPassword" type="password" placeholder="Mật khẩu cũ" value={passData.oldPassword} onChange={handlePassChange} className={inputStyle} required />
        <input name="newPassword" type="password" placeholder="Mật khẩu mới" value={passData.newPassword} onChange={handlePassChange} className={inputStyle} required />
        <input name="confirmPassword" type="password" placeholder="Xác nhận mật khẩu" value={passData.confirmPassword} onChange={handlePassChange} className={inputStyle} required />
        {passError && <p className={errorStyle}>{passError}</p>}
        <button type="submit" disabled={passLoading} className="w-full py-3 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 rounded-lg text-xs font-bold uppercase tracking-widest transition">
          {passLoading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
        </button>
      </form>
    </div>
  );
}