import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const profileService = {
    getProfile: async () => {
        const { data } = await api.get(API_ENDPOINTS.ACCOUNT_PROFILE);
        return data;
    },

    updateProfile: async (profileData) => {
        const { data } = await api.put(API_ENDPOINTS.ACCOUNT_PROFILE, profileData);
        return data;
    },

    uploadAvatar: async (formData) => {
        const { data } = await api.post(API_ENDPOINTS.ACCOUNT_UPLOAD_AVATAR, formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });
        return data;
    },

    changePassword: async (passwordData) => {
        const { data } = await api.put(
            API_ENDPOINTS.ACCOUNT_CHANGE_PASSWORD,
            passwordData
        );
        return data;
    },

    initChangePassword: async (passwordData) => {
        const { data } = await api.post(
            API_ENDPOINTS.ACCOUNT_INIT_CHANGE_PASSWORD,
            passwordData
        );
        return data;
    },
};

export default profileService;