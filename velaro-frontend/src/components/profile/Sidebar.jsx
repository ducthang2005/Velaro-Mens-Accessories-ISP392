import { useAuth } from "../../context/AuthContext";

export default function Sidebar({
    profile,
    onEditClick,
    onViewClick,
    isEditing,
    onChangePasswordClick,
    onAvatarUpload }) {
    const { logout } = useAuth();
    return (
        <div className="flex flex-col items-center">
            <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 border-2 border-gray-300">
                    {profile.avatarUrl ? (
                        <img
                            src={profile?.avatarUrl}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="w-full h-full flex items-center justify-center text-5xl font-bold uppercase text-gray-500">
                            {profile?.email?.[0] || "U"}
                        </span>
                    )}
                </div>

                <label className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#151b2b] text-white shadow-lg cursor-pointer transition hover:scale-110 hover:bg-[#0f131f]">
                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={onAvatarUpload}
                    />
                    ✎
                </label>
            </div>
            <h3 className="text-xl font-bold mt-4 text-gray-800">{profile.fullName || 'Chưa cập nhật'}</h3>
            <p className="text-gray-500 text-sm mb-6">{profile.email}</p>

            {isEditing ? (
                <button onClick={onViewClick} className="w-full py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-400 transition">
                    Xem hồ sơ
                </button>
            ) : (
                <button onClick={onEditClick} className="w-full py-2 bg-black text-white rounded hover:bg-gray-800 transition">
                    Chỉnh sửa thông tin
                </button>
            )}

            <button onClick={onChangePasswordClick} className="w-full mt-3 py-2 bg-black text-white rounded hover:bg-gray-800 transition">
                Đổi mật khẩu
            </button>

            <button onClick={logout} className="w-full mt-3 py-2 border border-red-200 text-red-500 rounded hover:bg-red-500 hover:text-white transition">
                Đăng xuất
            </button>
        </div>
    );
}