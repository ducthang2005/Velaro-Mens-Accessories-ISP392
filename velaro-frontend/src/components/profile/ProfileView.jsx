import { useAuth } from "../../context/AuthContext";

export default function ProfileView({ profile, onEditClick }) {
  const { logout } = useAuth();
  return (
    <div className="w-full p-8 md:p-12 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 text-black">
      <h2 className="text-2xl font-bold mb-8 text-center uppercase tracking-widest text-black">Hồ Sơ Khách Hàng</h2>
      <div className="flex flex-col md:flex-row gap-12">
      {/* Phần Avatar */}
      <div className="flex flex-col items-center gap-4 w-full md:w-1/3 border-r pr-4">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 border-2 border-gray-300">
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="w-full h-full flex items-center justify-center text-gray-500 text-5xl font-bold uppercase">
              {profile.email ? profile.email.charAt(0) : 'U'}
            </span>
          )}
        </div>
        <h3 className="text-xl font-bold mt-2 text-center">{profile.fullName || 'Chưa cập nhật tên'}</h3>
        <p className="text-gray-500 text-sm text-center">{profile.email}</p>
        <button
          onClick={onEditClick}
          className="mt-4 px-6 py-2 bg-black text-white rounded hover:bg-gray-800 transition w-full"
        >
          Chỉnh sửa thông tin
        </button>

        <button
          onClick={logout}
          className="mt-3 w-full border border-red-500 text-red-500 px-3 py-2 rounded hover:bg-red-500 hover:text-white transition"
        >
          Logout
        </button>
      </div>

      {/* Phần Thông tin chi tiết */}
      <div className="flex-1">
        <h3 className="text-lg font-semibold border-b pb-2 mb-4">Thông tin chi tiết</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Số điện thoại</p>
            <p className="font-medium text-lg">{profile.phone || 'Chưa cập nhật'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Giới tính</p>
            <p className="font-medium text-lg">
              {profile.gender?.toLowerCase() === 'male' ? 'Nam' : profile.gender?.toLowerCase() === 'female' ? 'Nữ' : profile.gender?.toLowerCase() === 'other' ? 'Khác' : 'Chưa cập nhật'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Ngày sinh</p>
            <p className="font-medium text-lg">{profile.dateOfBirth || 'Chưa cập nhật'}</p>
          </div>
          <div className="col-span-1 md:col-span-2">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Địa chỉ</p>
            <p className="font-medium text-lg">{profile.address || 'Chưa cập nhật'}</p>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
