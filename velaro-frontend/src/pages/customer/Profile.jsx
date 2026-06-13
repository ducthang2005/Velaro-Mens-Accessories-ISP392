import { useState, useEffect } from 'react';
import axios from 'axios';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEditForm from '../../components/profile/ProfileEditForm';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');

  // 1. Fetch dữ liệu profile khi vào trang
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:8080/api/accounts/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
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
    <div className="max-w-4xl mx-auto mt-10 mb-20 p-8 bg-white rounded-lg shadow-sm border border-gray-100">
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
