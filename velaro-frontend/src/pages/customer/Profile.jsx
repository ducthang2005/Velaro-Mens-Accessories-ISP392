import { useState, useEffect } from 'react';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEditForm from '../../components/profile/ProfileEditForm';
import profileService from '../../services/profileService';
import ChangePasswordForm from '../../components/auth/ChangePasswordForm';
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const { updateUser, logout } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await profileService.getProfile();
        setProfile(data);
      } catch (error) {
        console.error(error);
        toast.error("Phiên đăng nhập đã hết hạn hoặc có lỗi xảy ra. Vui lòng đăng nhập lại.");
        localStorage.clear();
        window.location.href = "/login";
      }
    };

    fetchProfile();
  }, []);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await profileService.uploadAvatar(formData);

      setProfile((prev) => ({
        ...prev,
        avatarUrl: res.avatarUrl,
      }));

      updateUser({
        avatarUrl: res.avatarUrl,
      });

      toast.success("Tải ảnh đại diện thành công!");
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi tải ảnh lên");
    }
  };

  if (!profile) {
    return <div className="text-center mt-20">Đang tải...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-24 mb-20 p-8 pt-20 bg-primary rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-borderColor relative min-h-[400px]">
      
      {/* Avatar Section */}
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full overflow-hidden bg-secondary border-4 border-primary shadow-md">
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
                  onChange={handleAvatarUpload}
              />
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
          </label>
        </div>
      </div>

      {/* Logout button top right */}
      <button onClick={logout} className="absolute top-6 right-6 text-red-500 hover:text-red-700 flex items-center gap-2 text-sm font-medium transition">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          <span className="hidden md:inline">Đăng xuất</span>
      </button>

      <div className="text-center mt-2 mb-8 border-b border-borderColor pb-6">
        <h2 className="text-2xl font-bold uppercase tracking-widest text-textPrimary">
          Hồ sơ của tôi
        </h2>
        <p className="text-textSecondary text-sm mt-1">{profile.email}</p>
      </div>

      <div className="w-full px-0 md:px-8">
        {isEditing ? (
          <ProfileEditForm
            profile={profile}
            setProfile={setProfile}
            onCancel={() => setIsEditing(false)}
          />
        ) : isChangingPassword ? (
          <ChangePasswordForm
            onSuccess={() => setIsChangingPassword(false)}
            onCancel={() => setIsChangingPassword(false)}
          />
        ) : (
          <ProfileView 
             profile={profile} 
             onEditClick={() => {
                setIsEditing(true);
                setIsChangingPassword(false);
             }}
             onChangePasswordClick={() => {
                setIsChangingPassword(true);
                setIsEditing(false);
             }}
          />
        )}
      </div>
    </div>
  );
}