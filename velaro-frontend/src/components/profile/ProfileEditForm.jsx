import { useState } from 'react';
import profileService from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { toast } from "react-toastify";

export default function ProfileEditForm({ profile, setProfile, onCancel, onSuccess }) {
  const { updateUser } = useAuth();

  // --- Styles đồng bộ với CheckoutPage ---
  const inputStyle = "w-full bg-transparent border-0 border-b-2 border-textPrimary/30 focus:ring-0 focus:border-textPrimary px-0 py-3 text-lg text-textPrimary font-semibold placeholder-textMuted transition-colors outline-none";
  const labelStyle = "text-xs text-textSecondary uppercase tracking-wider mb-1";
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
    <div className="h-full flex flex-col">
      <h3 className="text-xl font-bold border-b border-borderColor pb-4 mb-6 text-textPrimary">Chỉnh sửa thông tin</h3>

      <form onSubmit={handleSaveInfo} className="flex-1 flex flex-col space-y-5">
        <div>
          <label className={labelStyle}>Địa chỉ Email</label>
          <input value={profile?.email || ''} disabled className={`${inputStyle} bg-tertiary cursor-not-allowed text-textSecondary`} />
        </div>

        {/* Các trường khác giữ nguyên cấu trúc nhưng đổi class */}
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
          </div>
        </div>

        <div>
          <label className={labelStyle}>Ngày sinh</label>
          <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInfoChange} className={inputStyle} />
        </div>

        <div>
          <label className={labelStyle}>Địa chỉ</label>
          <textarea name="address" value={formData.address} onChange={handleInfoChange} className={`${inputStyle} min-h-[80px] resize-none`} />
        </div>

        {/* Nút lưu & hủy đã ở đúng vị trí cuối cùng bên phải */}
        <div className="flex justify-end gap-3 mt-auto pt-6 border-t border-borderColor">
          <button type="button" onClick={onCancel} className="px-6 py-2 border border-borderColor rounded hover:bg-tertiary transition text-textPrimary">
            Hủy
          </button>
          <button type="submit" disabled={loading} className="px-6 py-2 bg-textPrimary text-primary rounded hover:bg-textSecondary hover:text-white transition">
            {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </form >
    </div >
  );
}