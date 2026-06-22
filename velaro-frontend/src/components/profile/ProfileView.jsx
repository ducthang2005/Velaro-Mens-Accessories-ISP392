import { useAuth } from "../../context/AuthContext";

export default function ProfileView({ profile, onEditClick }) {
  const { logout } = useAuth();
  return (
    <div className="w-full p-8 md:p-12 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 text-black">
      <h2 className="text-2xl font-bold mb-8 text-center uppercase tracking-widest text-black">Hồ Sơ Khách Hàng</h2>
      <div className="flex flex-col md:flex-row gap-12">
        {/* Thông tin chi tiết */}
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
