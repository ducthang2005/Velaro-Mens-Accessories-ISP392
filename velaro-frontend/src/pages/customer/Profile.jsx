import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEditForm from '../../components/profile/ProfileEditForm';
import AddressBook from '../../components/profile/AddressBook';
import NotificationPreferencesPanel from '../../components/profile/NotificationPreferencesPanel';
import profileService from '../../services/profileService';
import ChangePasswordForm from '../../components/auth/ChangePasswordForm';
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../constants/routes";
import { User, MapPin, Bell } from "lucide-react";
import VelaroLoader from '../../components/common/VelaroLoader';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [currentTab, setCurrentTab] = useState("info"); // "info" | "address"
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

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
    return <VelaroLoader label="Đang tải hồ sơ của bạn..." />;
  }

  return (
    <div className="max-w-3xl mx-4 sm:mx-auto mt-20 sm:mt-28 mb-12 sm:mb-20 px-4 sm:px-10 pb-8 pt-20 sm:pt-24 bg-primary rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-borderColor relative min-h-[440px] transition-colors duration-300">
      
      {/* Avatar Section */}
      <div className="absolute -top-12 sm:-top-16 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="relative group">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-secondary border-4 border-primary shadow-md">
            {profile.avatarUrl ? (
                <img
                    src={profile?.avatarUrl}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                />
            ) : (
                <span className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl font-bold uppercase text-textSecondary">
                    {profile?.email?.[0] || "U"}
                </span>
            )}
          </div>
          <label className="absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-primary bg-textPrimary text-primary shadow-lg cursor-pointer transition hover:scale-110 hover:bg-textSecondary hover:text-white">
              <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleAvatarUpload}
              />
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
          </label>
        </div>
      </div>

      {/* Logout button top right */}
      <button onClick={handleLogout} className="absolute top-4 right-4 sm:top-6 sm:right-6 text-red-500 hover:text-red-700 flex items-center gap-2 text-sm font-medium transition cursor-pointer" aria-label="Đăng xuất">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          <span className="hidden md:inline">Đăng xuất</span>
      </button>

      {/* Header Profile Title */}
      <div className="text-center mt-3 mb-6 border-b border-borderColor pb-5">
        <h2 className="text-2xl font-bold uppercase tracking-widest text-textPrimary">
          Hồ sơ của tôi
        </h2>
        <p className="text-textSecondary text-xs sm:text-sm mt-1">{profile.email}</p>
      </div>

      {/* 3 Tab: Thông tin cá nhân, Sổ địa chỉ & Thông báo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={() => {
            setCurrentTab("info");
            setIsEditing(false);
            setIsChangingPassword(false);
          }}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
            currentTab === "info"
              ? "bg-accentGold/10 border-accentGold text-accentGold shadow-xs ring-1 ring-accentGold/30"
              : "bg-secondary/60 border-borderColor text-textSecondary hover:text-textPrimary hover:bg-tertiary"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Thông tin cá nhân</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCurrentTab("address");
            setIsEditing(false);
            setIsChangingPassword(false);
          }}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
            currentTab === "address"
              ? "bg-accentGold/10 border-accentGold text-accentGold shadow-xs ring-1 ring-accentGold/30"
              : "bg-secondary/60 border-borderColor text-textSecondary hover:text-textPrimary hover:bg-tertiary"
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Sổ địa chỉ</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCurrentTab("notifications");
            setIsEditing(false);
            setIsChangingPassword(false);
          }}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
            currentTab === "notifications"
              ? "bg-accentGold/10 border-accentGold text-accentGold shadow-xs ring-1 ring-accentGold/30"
              : "bg-secondary/60 border-borderColor text-textSecondary hover:text-textPrimary hover:bg-tertiary"
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Thông báo</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="w-full px-0 md:px-4">
        {currentTab === "address" ? (
          <AddressBook user={user} profile={profile} />
        ) : currentTab === "notifications" ? (
          <NotificationPreferencesPanel />
        ) : isEditing ? (
          <ProfileEditForm
            profile={profile}
            setProfile={(nextProfile) => {
              setProfile(nextProfile);
              if (nextProfile?.fullName) {
                updateUser({ fullName: nextProfile.fullName });
              }
            }}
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
