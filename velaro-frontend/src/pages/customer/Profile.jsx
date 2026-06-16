import { useState, useEffect } from 'react';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEditForm from '../../components/profile/ProfileEditForm';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');

  // 1. Fetch dữ liệu profile khi vào trang
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get(API_ENDPOINTS.ACCOUNT_PROFILE);
        setProfile(response.data);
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
    <div className="max-w-4xl mx-auto mt-10 mb-20 p-8 bg-white text-gray-900 rounded-lg shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold mb-8 text-center uppercase tracking-widest">Hồ Sơ Khách Hàng</h2>

      {message && <div className="mb-8 text-center text-green-700 font-medium bg-green-50 p-4 rounded border border-green-200">{message}</div>}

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
  );
}
