import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import { extractUploadErrorMessage, prepareImageFormData } from "../utils/imageOptimizer";

const supportService = {
    uploadImage: async (fileOrFormData) => {
        try {
            const optimizedFormData = await prepareImageFormData(fileOrFormData, {
                maxWidth: 1600,
                maxHeight: 1600,
                quality: 0.82,
            });
            const { data } = await api.post(API_ENDPOINTS.SUPPORT_UPLOAD, optimizedFormData);
            return data;
        } catch (error) {
            throw new Error(extractUploadErrorMessage(error, "Tải ảnh lên thất bại"), { cause: error });
        }
    },
};

export default supportService;
