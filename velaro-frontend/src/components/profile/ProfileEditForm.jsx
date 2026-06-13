import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function ProfileEditForm({ profile, setProfile, onCancel, onSuccess }) {
  const { updateUser } = useAuth();
  const [formData, setFormData] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
    gender: profile.gender || '',
    dateOfBirth: profile.dateOfBirth || '',
    address: profile.address || ''
  });
  const [passData, setPassData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [error, setError] = useState('');
  const [passError, setPassError] = useState('');

  const handleInfoChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePassChange = (e) => {
    setPassData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fd = new FormData();
    fd.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:8080/api/accounts/profile/avatar', fd, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(prev => ({ ...prev, avatarUrl: res.data.avatarUrl }));
      updateUser({ avatarUrl: res.data.avatarUrl }); // update Navbar immediately
      onSuccess('Tải ảnh đại diện thành công!');
    } catch (err) {
      console.error(err);
      setError('Lỗi khi tải ảnh lên');
    }
  };

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:8080/api/accounts/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(prev => ({ ...prev, ...formData }));
      onSuccess('Cập nhật thông tin thành công!');
      onCancel(); // Quay lại view
    } catch (err) {
      setError('Lỗi cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassError('');
    if (passData.newPassword !== passData.confirmPassword) {
      setPassError('Mật khẩu xác nhận không khớp');
      return;
    }
    setPassLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:8080/api/accounts/profile/password', passData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onSuccess('Đổi mật khẩu thành công!');
      setPassData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
        setPassError(err.response?.data?.error || 'Lỗi đổi mật khẩu');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {error && <div className="text-red-500 bg-red-50 p-3 rounded">{error}</div>}
      
      {/* Cập nhật thông tin cơ bản */}
      <div className="flex flex-col md:flex-row gap-8">
          <div className="flex flex-col items-center gap-4 w-full md:w-1/3">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 border-2 border-gray-300">
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="w-full h-full flex items-center justify-center text-gray-500 text-5xl font-bold uppercase">
                    {profile.email?.charAt(0)}
                  </span>
                )}
              </div>
              <label className="cursor-pointer bg-gray-200 text-black px-4 py-2 rounded text-sm hover:bg-gray-300 transition">
                Đổi ảnh đại diện
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
              </label>
          </div>

          <form onSubmit={handleSaveInfo} className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <h3 className="col-span-1 md:col-span-2 text-lg font-semibold border-b pb-2 mb-2">Chỉnh sửa thông tin</h3>
              
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Email (Không thể sửa)</label>
                <input type="email" value={profile.email || ''} readOnly className="w-full border rounded p-2 bg-gray-100 outline-none text-gray-500" />
              </div>
              
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Họ và Tên</label>
                <input type="text" name="fullName" value={formData.fullName} onChange={handleInfoChange} className="w-full border rounded p-2 outline-none focus:border-black" required />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Số điện thoại</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleInfoChange} className="w-full border rounded p-2 outline-none focus:border-black" />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Giới tính</label>
                <select name="gender" value={formData.gender} onChange={handleInfoChange} className="w-full border rounded p-2 bg-white outline-none focus:border-black">
                  <option value="">Chọn giới tính</option>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Ngày sinh</label>
                <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInfoChange} className="w-full border rounded p-2 outline-none focus:border-black" />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Địa chỉ</label>
                <textarea name="address" value={formData.address} onChange={handleInfoChange} className="w-full border rounded p-2 outline-none focus:border-black" rows="2"></textarea>
              </div>

              <div className="col-span-1 md:col-span-2 flex gap-4 mt-2">
                  <button type="submit" disabled={loading} className="px-6 py-2 bg-black text-white rounded hover:bg-gray-800 transition flex-1">
                      {loading ? 'Đang lưu...' : 'Lưu Thông Tin'}
                  </button>
                  <button type="button" onClick={onCancel} className="px-6 py-2 bg-gray-200 text-black rounded hover:bg-gray-300 transition">
                      Hủy
                  </button>
              </div>
          </form>
      </div>

      <hr className="my-4" />

      {/* Đổi mật khẩu */}
      <form onSubmit={handleChangePassword} className="max-w-md mx-auto w-full border p-6 rounded bg-gray-50">
        <h3 className="text-lg font-semibold border-b pb-2 mb-4">Đổi Mật Khẩu</h3>
        {passError && <div className="text-red-500 text-sm mb-4">{passError}</div>}
        <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Mật khẩu cũ</label>
              <input type="password" name="oldPassword" value={passData.oldPassword} onChange={handlePassChange} className="w-full border rounded p-2 outline-none focus:border-black" required />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Mật khẩu mới</label>
              <input type="password" name="newPassword" value={passData.newPassword} onChange={handlePassChange} className="w-full border rounded p-2 outline-none focus:border-black" required minLength="6" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nhập lại mật khẩu mới</label>
              <input type="password" name="confirmPassword" value={passData.confirmPassword} onChange={handlePassChange} className="w-full border rounded p-2 outline-none focus:border-black" required minLength="6" />
            </div>
            <button type="submit" disabled={passLoading} className="w-full bg-red-600 text-white rounded py-2 hover:bg-red-700 transition mt-2">
              {passLoading ? 'Đang cập nhật...' : 'Cập nhật Mật Khẩu'}
            </button>
        </div>
      </form>
    </div>
  );
}
