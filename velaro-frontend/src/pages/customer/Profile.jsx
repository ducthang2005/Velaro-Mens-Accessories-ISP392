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
import { User, MapPin, Bell, Camera, LogOut, Loader2 } from "lucide-react";
import VelaroLoader from '../../components/common/VelaroLoader';

const NAV_TABS = [
  { id: "info", label: "Thông tin cá\u00A0nhân", shortLabel: "Cá nhân", subLabel: "Hồ sơ & bảo mật", Icon: User },
  { id: "address", label: "Sổ địa\u00A0chỉ", shortLabel: "Địa chỉ", subLabel: "Địa chỉ giao hàng", Icon: MapPin },
  { id: "notifications", label: "Thông\u00A0báo", shortLabel: "Thông báo", subLabel: "Chuông & Email", Icon: Bell },
];

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [currentTab, setCurrentTab] = useState("info"); // "info" | "address" | "notifications"
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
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
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || uploadingAvatar) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploadingAvatar(true);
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
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleTabSelect = (tabId) => {
    setCurrentTab(tabId);
    setIsEditing(false);
    setIsChangingPassword(false);
  };

  if (!profile) {
    return <VelaroLoader label="Đang tải hồ sơ của bạn..." />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 transition-colors duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

        {/* Left Sidebar: Identity + Navigation + Logout */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-borderColor bg-primary shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgb(0,0,0,0.35)] overflow-hidden">

            {/* Identity Header */}
            <div className="relative px-6 pt-7 pb-6 bg-gradient-to-b from-secondary/75 via-secondary/35 to-transparent border-b border-borderColor/80 text-center flex flex-col items-center">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accentGold/80 to-transparent" />

              <div className="relative mb-4">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-secondary ring-2 ring-accentGold/40 ring-offset-4 ring-offset-primary shadow-md">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.fullName || "Ảnh đại diện"}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center font-luxury text-3xl font-semibold uppercase text-accentGold">
                      {profile?.fullName?.[0] || profile?.email?.[0] || "U"}
                    </span>
                  )}
                </div>

                <label
                  title="Đổi ảnh đại diện"
                  aria-label="Đổi ảnh đại diện"
                  className={`absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-accentGold text-black shadow-md transition ${
                    uploadingAvatar
                      ? "opacity-75 cursor-wait"
                      : "cursor-pointer hover:scale-105 hover:bg-accentHover hover:text-white"
                  }`}
                >
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    disabled={uploadingAvatar}
                    onChange={handleAvatarUpload}
                  />
                  {uploadingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5" />
                  )}
                </label>
              </div>

              <span className="inline-flex items-center rounded-full border border-accentGold/30 bg-accentGold/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accentGold whitespace-nowrap mb-2">
                Thành viên Velaro
              </span>

              <h1 className="font-luxury text-xl sm:text-2xl font-bold text-textPrimary leading-snug text-balance">
                {profile.fullName || "Khách hàng Velaro"}
              </h1>
              <p className="text-xs sm:text-sm text-textSecondary mt-1 max-w-full truncate">
                {profile.email}
              </p>
            </div>

            {/* Navigation Tabs */}
            <nav aria-label="Điều hướng hồ sơ" className="p-3">
              <div className="grid grid-cols-3 lg:grid-cols-1 gap-1.5">
                {NAV_TABS.map(({ id, label, shortLabel, subLabel, Icon }) => {
                  const isActive = currentTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleTabSelect(id)}
                      className={`flex flex-col lg:flex-row items-center lg:items-center justify-center lg:justify-start gap-1.5 lg:gap-3 rounded-xl border px-2 py-2.5 lg:px-3.5 lg:py-3 text-center lg:text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-accentGold/12 border-accentGold/35 text-accentGold shadow-xs"
                          : "border-transparent text-textSecondary hover:bg-secondary/70 hover:text-textPrimary"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                          isActive
                            ? "bg-accentGold/18 text-accentGold"
                            : "bg-secondary/80 text-textSecondary"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] sm:text-xs lg:text-sm font-semibold whitespace-nowrap lg:hidden">
                          {shortLabel}
                        </span>
                        <span className="hidden lg:block text-sm font-semibold whitespace-nowrap">
                          {label}
                        </span>
                        <span className="hidden lg:block text-[11px] text-textMuted font-normal truncate">
                          {subLabel}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Logout Footer */}
            <div className="px-3 pb-3 pt-2 border-t border-borderColor/70">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center lg:justify-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 transition cursor-pointer whitespace-nowrap"
                aria-label="Đăng xuất"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Main Content */}
        <section className="lg:col-span-8 rounded-2xl border border-borderColor bg-primary p-5 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgb(0,0,0,0.35)] min-h-[460px]">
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
        </section>
      </div>
    </div>
  );
}
