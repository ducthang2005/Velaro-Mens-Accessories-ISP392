import { useAuth } from "../../context/AuthContext";

export default function ProfileView({ profile, onEditClick, onChangePasswordClick }) {
  return (
    <div className="w-full text-textPrimary">
      <h3 className="text-lg font-semibold mb-6">Thông tin cá nhân</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-8">
        <div>
          <p className="text-xs text-textSecondary uppercase tracking-wider mb-1">Tên đầy đủ</p>
          <p className="font-medium text-lg">{profile.fullName || 'Chưa cập nhật'}</p>
        </div>
        <div>
          <p className="text-xs text-textSecondary uppercase tracking-wider mb-1">Số điện thoại</p>
          <p className="font-medium text-lg">{profile.phone || 'Chưa cập nhật'}</p>
        </div>
        <div>
          <p className="text-xs text-textSecondary uppercase tracking-wider mb-1">Giới tính</p>
          <p className="font-medium text-lg">
            {profile.gender?.toLowerCase() === 'male' ? 'Nam' : profile.gender?.toLowerCase() === 'female' ? 'Nữ' : profile.gender?.toLowerCase() === 'other' ? 'Khác' : 'Chưa cập nhật'}
          </p>
        </div>
        <div>
          <p className="text-xs text-textSecondary uppercase tracking-wider mb-1">Ngày sinh</p>
          <p className="font-medium text-lg">{profile.dateOfBirth || 'Chưa cập nhật'}</p>
        </div>
        <div className="col-span-1 md:col-span-2">
          <p className="text-xs text-textSecondary uppercase tracking-wider mb-1">Địa chỉ</p>
          <p className="font-medium text-lg">{profile.address || 'Chưa cập nhật'}</p>
        </div>
      </div>

      <div className="mt-10 flex items-center gap-6">
        <button 
          onClick={onEditClick} 
          className="px-6 py-2.5 bg-textPrimary text-primary font-medium rounded-lg hover:bg-textSecondary hover:text-white transition"
        >
          Chỉnh sửa thông tin
        </button>
        <button 
          onClick={onChangePasswordClick}
          className="text-sm font-medium text-textPrimary hover:text-accentGold underline transition"
        >
          Đổi mật khẩu
        </button>
      </div>
    </div>
  );
}
