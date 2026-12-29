import { useState } from 'react';
import profileService from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { toast } from "react-toastify";

export default function ProfileEditForm({ profile, setProfile, onCancel }) {
  const { updateUser } = useAuth();

  const inputStyle = "w-full rounded-xl border border-borderColor bg-secondary/35 px-3.5 py-2.5 text-sm font-medium text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:bg-primary focus:ring-2 focus:ring-accentGold/20 transition outline-none";
  const labelStyle = "block text-[11px] font-semibold uppercase tracking-wider text-textSecondary mb-1.5";
  const errorStyle = "mt-1.5 text-xs text-red-500 font-medium";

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
    <div className="h-full flex flex-col">
      <div className="border-b border-borderColor/80 pb-5 mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accentGold mb-1">
          Hồ sơ thành&nbsp;viên
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-textPrimary text-balance">
          Chỉnh sửa thông&nbsp;tin
        </h2>
        <p className="text-xs sm:text-sm text-textSecondary mt-1 text-pretty">
          Cập nhật hồ sơ cá nhân của&nbsp;bạn.
        </p>
      </div>

      <form onSubmit={handleSaveInfo} className="flex-1 flex flex-col space-y-4 sm:space-y-5">
        <div>
          <label className={labelStyle}>Địa chỉ email</label>
          <input
            value={profile?.email || ''}
            disabled
            className={`${inputStyle} opacity-70 cursor-not-allowed bg-tertiary/60 text-textSecondary`}
          />
        </div>

        <div>
          <label className={labelStyle}>Họ và tên</label>
          <input
            name="fullName"
            value={formData.fullName}
            onChange={handleInfoChange}
            placeholder="Nhập họ và tên của bạn"
            className={inputStyle}
            required
          />
          {errors.fullName && <p className={errorStyle}>{errors.fullName}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelStyle}>Số điện thoại</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleInfoChange}
              placeholder="09xxxxxxxx"
              className={inputStyle}
            />
            {errors.phone && <p className={errorStyle}>{errors.phone}</p>}
          </div>
          <div>
            <label className={labelStyle}>Giới tính</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleInfoChange}
              className={inputStyle}
            >
              <option value="MALE" className="bg-primary text-textPrimary">Nam</option>
              <option value="FEMALE" className="bg-primary text-textPrimary">Nữ</option>
              <option value="OTHER" className="bg-primary text-textPrimary">Khác</option>
            </select>
            {errors.gender && <p className={errorStyle}>{errors.gender}</p>}
          </div>
        </div>

        <div>
          <label className={labelStyle}>Ngày sinh</label>
          <input
            type="date"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleInfoChange}
            className={inputStyle}
          />
          {errors.dateOfBirth && <p className={errorStyle}>{errors.dateOfBirth}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 mt-auto pt-6 border-t border-borderColor/80">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-borderColor bg-primary px-5 py-2.5 text-xs font-semibold text-textPrimary hover:bg-secondary transition cursor-pointer whitespace-nowrap"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-accentGold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-accentHover hover:text-white disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
          >
            {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </form>
    </div>
  );
}
