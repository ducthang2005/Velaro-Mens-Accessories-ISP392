import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import { extractUploadErrorMessage, prepareImageFormData } from "../utils/imageOptimizer";

const profileService = {
    getProfile: async () => {
        const { data } = await api.get(API_ENDPOINTS.ACCOUNT_PROFILE);
        return data;
    },

    updateProfile: async (profileData) => {
        const { data } = await api.put(API_ENDPOINTS.ACCOUNT_PROFILE, profileData);
        return data;
    },

    uploadAvatar: async (fileOrFormData) => {
        try {
            const optimizedFormData = await prepareImageFormData(fileOrFormData, {
                maxWidth: 512,
                maxHeight: 512,
                quality: 0.82,
            });
            const { data } = await api.post(API_ENDPOINTS.ACCOUNT_UPLOAD_AVATAR, optimizedFormData);
            return data;
        } catch (error) {
            throw new Error(extractUploadErrorMessage(error, "Lỗi khi tải ảnh đại diện lên"), { cause: error });
        }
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