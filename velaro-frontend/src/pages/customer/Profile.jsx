import { useState, useEffect } from 'react';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEditForm from '../../components/profile/ProfileEditForm';
import profileService from '../../services/profileService';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');

  // 1. Fetch dữ liệu profile khi vào trang
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await profileService.getProfile();
        setProfile(profile);
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    fetchProfile();
  }, []);

  const handleSuccess = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 5000);
  };

  if (!profile) return <div className="text-center mt-20 text-gray-500">Đang tải hồ sơ...</div>;

  return (
    <div className="min-h-screen bg-[#f8f9fa] pt-12 pb-20 px-4">
      <div className="max-w-3xl mx-auto">
        {message && <div className="mb-6 text-center text-green-700 font-medium bg-green-50 p-4 rounded-lg border border-green-200 shadow-sm">{message}</div>}

        {isEditing ? (
          <ProfileEditForm
            profile={profile}
            setProfile={setProfile}
            onCancel={() => setIsEditing(false)}
            onSuccess={handleSuccess}
          />
        ) : (
          <ProfileView
            profile={profile}
            onEditClick={() => setIsEditing(true)}
          />
        )}
      </div>
    </div>
  );
}
