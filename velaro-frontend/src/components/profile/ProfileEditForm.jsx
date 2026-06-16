import { useState } from 'react';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useAuth } from '../../context/AuthContext';

export default function ProfileEditForm({
  profile,
  setProfile,
  onCancel,
  onSuccess
}) {
  const { updateUser } = useAuth();

  const [formData, setFormData] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
    gender: profile.gender || '',
    dateOfBirth: profile.dateOfBirth || '',
    address: profile.address || ''
  });

  const [passData, setPassData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [error, setError] = useState('');
  const [passError, setPassError] = useState('');

  const handleInfoChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handlePassChange = (e) => {
    setPassData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // ================= AVATAR =================
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fd = new FormData();
    fd.append('file', file);

    try {
      const res = await api.post(
        API_ENDPOINTS.ACCOUNT_UPLOAD_AVATAR,
        fd,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      const updatedProfile = {
        ...profile,
        avatarUrl: res.data.avatarUrl
      };

      setProfile(updatedProfile);
      updateUser(updatedProfile);

      onSuccess('Tải ảnh đại diện thành công!');
    } catch (err) {
      console.error(err);
      setError('Lỗi khi tải ảnh lên');
    }
  };

  // ================= UPDATE INFO =================
  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.put(
        API_ENDPOINTS.ACCOUNT_PROFILE,
        formData
      );

      setProfile(res.data);
      updateUser(res.data);

      onSuccess('Cập nhật thông tin thành công!');
      onCancel();
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  // ================= CHANGE PASSWORD =================
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassError('');

    if (passData.newPassword !== passData.confirmPassword) {
      setPassError('Mật khẩu xác nhận không khớp');
      return;
    }

    setPassLoading(true);

    try {
      await api.put(
        API_ENDPOINTS.ACCOUNT_CHANGE_PASSWORD,
        passData
      );

      onSuccess('Đổi mật khẩu thành công!');
      setPassData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      setPassError(
        err.response?.data?.error || 'Lỗi đổi mật khẩu'
      );
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {error && (
        <div className="text-red-500 bg-red-50 p-3 rounded">
          {error}
        </div>
      )}

      {/* ===== INFO SECTION ===== */}
      <div className="flex flex-col md:flex-row gap-8">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-4 w-full md:w-1/3">
          <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 border-2 border-gray-300">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="w-full h-full flex items-center justify-center text-gray-500 text-5xl font-bold uppercase">
                {profile?.email?.charAt(0) || 'U'}
              </span>
            )}
          </div>

          <label className="cursor-pointer bg-gray-200 text-black px-4 py-2 rounded text-sm hover:bg-gray-300 transition">
            Đổi ảnh đại diện
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleAvatarUpload}
            />
          </label>
        </div>

        {/* FORM INFO */}
        <form
          onSubmit={handleSaveInfo}
          className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <h3 className="col-span-2 text-lg font-semibold border-b pb-2">
            Chỉnh sửa thông tin
          </h3>

          <div className="col-span-2">
            <label className="text-sm text-gray-600">Email</label>
            <input
              value={profile?.email || ''}
              readOnly
              className="w-full border p-2 bg-gray-100 text-gray-500"
            />
          </div>

          <div className="col-span-2">
            <label>Họ và tên</label>
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleInfoChange}
              className="w-full border p-2"
              required
            />
          </div>

          <div>
            <label>Số điện thoại</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleInfoChange}
              className="w-full border p-2"
            />
          </div>

          <div>
            <label>Giới tính</label>
            <select
              name="gender"
              value={formData.gender?.toLowerCase()}
              onChange={handleInfoChange}
              className="w-full border p-2"
            >
              <option value="">Chọn</option>
              <option value="male">Nam</option>
              <option value="female">Nữ</option>
              <option value="other">Khác</option>
            </select>
          </div>

          <div>
            <label>Ngày sinh</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleInfoChange}
              className="w-full border p-2"
            />
          </div>

          <div className="col-span-2">
            <label>Địa chỉ</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInfoChange}
              className="w-full border p-2"
            />
          </div>

          <div className="col-span-2 flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-black text-white py-2"
            >
              {loading ? 'Đang lưu...' : 'Lưu'}
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-300 px-4"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>

      {/* ===== PASSWORD ===== */}
      <form
        onSubmit={handleChangePassword}
        className="max-w-md mx-auto border p-6 bg-gray-50"
      >
        <h3 className="font-semibold mb-4">Đổi mật khẩu</h3>

        {passError && (
          <div className="text-red-500 mb-2">
            {passError}
          </div>
        )}

        <input
          name="oldPassword"
          type="password"
          placeholder="Mật khẩu cũ"
          value={passData.oldPassword}
          onChange={handlePassChange}
          className="w-full border p-2 mb-2"
        />

        <input
          name="newPassword"
          type="password"
          placeholder="Mật khẩu mới"
          value={passData.newPassword}
          onChange={handlePassChange}
          className="w-full border p-2 mb-2"
        />

        <input
          name="confirmPassword"
          type="password"
          placeholder="Xác nhận mật khẩu"
          value={passData.confirmPassword}
          onChange={handlePassChange}
          className="w-full border p-2 mb-2"
        />

        <button
          type="submit"
          disabled={passLoading}
          className="w-full bg-red-600 text-white py-2"
        >
          {passLoading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
        </button>
      </form>
    </div>
  );
}