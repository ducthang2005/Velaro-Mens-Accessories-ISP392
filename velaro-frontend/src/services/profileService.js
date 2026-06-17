import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const profileService = {
    getProfile: () => api.get(API_ENDPOINTS.ACCOUNT_PROFILE),

    updateProfile: (data) =>
        api.put(API_ENDPOINTS.ACCOUNT_PROFILE, data),

    uploadAvatar: (formData) =>
        api.post(API_ENDPOINTS.ACCOUNT_UPLOAD_AVATAR, formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }),

    changePassword: (data) =>
        api.put(API_ENDPOINTS.ACCOUNT_CHANGE_PASSWORD, data),
};

export default profileService;