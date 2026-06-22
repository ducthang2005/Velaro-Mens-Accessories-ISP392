import { useState, useEffect } from 'react';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEditForm from '../../components/profile/ProfileEditForm';
import Sidebar from '../../components/profile/Sidebar';
import profileService from '../../services/profileService';
import ChangePasswordForm from '../../components/auth/ChangePasswordForm';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await profileService.getProfile();
        setProfile(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
  }, []);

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