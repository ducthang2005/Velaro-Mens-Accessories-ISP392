import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";

export default function Sidebar({
    profile,
    onEditClick,
    onViewClick,
    isEditing,
    onChangePasswordClick,
    onAvatarUpload }) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate(ROUTES.LOGIN);
    };
    return (
        <div className="flex flex-col items-center">
            <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-secondary border-2 border-borderColor">
                    {profile.avatarUrl ? (
                        <img
                            src={profile?.avatarUrl}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="w-full h-full flex items-center justify-center text-5xl font-bold uppercase text-textSecondary">
                            {profile?.email?.[0] || "U"}
                        </span>
                    )}
                </div>

                <label className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary bg-textPrimary text-primary shadow-lg cursor-pointer transition hover:scale-110 hover:bg-textSecondary hover:text-white">
                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={onAvatarUpload}
                    />
                    ✎
                </label>
            </div>
            <h3 className="text-xl font-bold mt-4 text-textPrimary">{profile.fullName || 'Chưa cập nhật'}</h3>
            <p className="text-textSecondary text-sm mb-6">{profile.email}</p>

            {isEditing ? (
                <button onClick={onViewClick} className="w-full py-2 bg-secondary text-textPrimary rounded hover:bg-tertiary transition">
                    Xem hồ sơ
                </button>
            ) : (
                <button onClick={onEditClick} className="w-full py-2 bg-textPrimary text-primary rounded hover:bg-textSecondary hover:text-white transition">
                    Chỉnh sửa thông tin
                </button>
            )}

            <button onClick={onChangePasswordClick} className="w-full mt-3 py-2 bg-textPrimary text-primary rounded hover:bg-textSecondary hover:text-white transition">
                Đổi mật khẩu
            </button>

            <button onClick={handleLogout} className="w-full mt-3 py-2 border border-red-200 text-red-500 rounded hover:bg-red-500 hover:text-white transition">
                Đăng xuất
            </button>
        </div>
    );
}