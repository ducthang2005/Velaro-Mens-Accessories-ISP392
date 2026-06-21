import { useState } from 'react';
import profileService from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { toast } from "react-toastify";
import ChangePasswordForm from '../auth/ChangePasswordForm';

export default function ProfileEditForm({ profile, setProfile, onCancel, onSuccess }) {
  const { updateUser } = useAuth();

  // --- Styles đồng bộ với CheckoutPage ---
  const inputStyle = "w-full bg-transparent border-0 border-b-2 border-[#151b2b]/30 focus:ring-0 focus:border-[#151b2b] px-0 py-3 text-lg text-black font-semibold placeholder-gray-400 transition-colors outline-none";
  const labelStyle = "block text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1";
  const errorStyle = "mt-2 text-xs text-red-500 font-medium";

  const [formData, setFormData] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
    gender: profile.gender || 'MALE',
    dateOfBirth: profile.dateOfBirth || '',
    address: profile.address || ''
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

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



  return (
    <div className="w-full p-8 md:p-12 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 text-black">
      <h2 className="text-2xl font-bold mb-8 text-center uppercase tracking-widest text-black">Hồ Sơ Khách Hàng</h2>
      <div className="flex flex-col items-center mb-10">
        <div className="relative group">
          <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-white ring-4 ring-gray-50 shadow-lg transition-transform group-hover:scale-105">
            {profile?.avatarUrl ? <img src={profile.avatarUrl} className="w-full h-full object-cover" /> :
              <div className="w-full h-full bg-gray-100 flex items-center justify-center text-3xl font-bold text-gray-400">
                {profile?.email?.[0] || 'U'}
              </div>
            }
          </div>
          <label className="absolute bottom-0 right-0 bg-[#151b2b] text-white p-2 rounded-full shadow-lg cursor-pointer hover:bg-[#0f131f] transition">
            <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
            ✎
          </label>
        </div>
      </div>

      <form onSubmit={handleSaveInfo} className="space-y-8">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-4">
            <span className="w-8 h-[1px] bg-gray-400"></span>
            Thông tin cá nhân
        </h3>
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

        <button type="submit" disabled={loading} className="w-full bg-[#151b2b] hover:bg-[#0f131f] text-white py-4 rounded-lg font-bold tracking-widest uppercase transition-colors flex items-center justify-center gap-3">
          {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </form>

      <ChangePasswordForm />
    </div>
  );
}