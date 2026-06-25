import { useState, useEffect } from 'react';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEditForm from '../../components/profile/ProfileEditForm';
import Sidebar from '../../components/profile/Sidebar';
import profileService from '../../services/profileService';
import ChangePasswordForm from '../../components/auth/ChangePasswordForm';
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const { updateUser } = useAuth();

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
    <div className="max-w-4xl mx-auto mt-10 p-8 bg-white rounded-lg shadow-sm border border-gray-100 min-h-[500px]">
      <h2 className="text-2xl font-bold mb-8 text-center uppercase tracking-widest text-gray-800">
        Hồ Sơ Khách Hàng
      </h2>

      <div className="flex flex-col md:flex-row gap-8 items-stretch">
        <div className="w-full md:w-1/3 border-r border-gray-100 pr-8">
          <Sidebar
            profile={profile}
            isEditing={isEditing}
            onAvatarUpload={handleAvatarUpload}
            onEditClick={() => {
              setIsEditing(true);
              setIsChangingPassword(false);
            }}
            onViewClick={() => {
              setIsEditing(false);
              setIsChangingPassword(false);
            }}
            onChangePasswordClick={() => {
              setIsEditing(false);
              setIsChangingPassword(true);
            }}
          />
        </div>

        <div className="flex-1">
          {isEditing ? (
            <ProfileEditForm
              profile={profile}
              setProfile={setProfile}
              onCancel={() => setIsEditing(false)}
            />
          ) : isChangingPassword ? (
            <ChangePasswordForm
              onSuccess={() => setIsChangingPassword(false)}
            />
          ) : (
            <ProfileView profile={profile} />
          )}
        </div>
      </div>
    </div>
  );
}