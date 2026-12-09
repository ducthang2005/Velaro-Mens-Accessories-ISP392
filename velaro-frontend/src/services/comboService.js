import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import { extractUploadErrorMessage, prepareImageFormData } from "../utils/imageOptimizer";

const comboService = {
    getAll: async () => {
        try {
            const response = await api.get(API_ENDPOINTS.COMBOS);
            return response.data;
        } catch (error) {
            console.error("Error fetching combos:", error);
            throw error;
        }
    },
    getById: async (id) => {
        try {
            const response = await api.get(API_ENDPOINTS.COMBO_DETAIL(id));
            return response.data;
        } catch (error) {
            console.error(`Error fetching combo ${id}:`, error);
            throw error;
        }
    },
    create: async (comboData) => {
        const { data } = await api.post(API_ENDPOINTS.COMBOS, comboData);
        return data;
    },
    update: async (id, comboData) => {
        const { data } = await api.put(API_ENDPOINTS.COMBO_DETAIL(id), comboData);
        return data;
    },
    delete: async (id) => {
        const { data } = await api.delete(API_ENDPOINTS.COMBO_DETAIL(id));
        return data;
    },
    getGalleryImages: async (comboId) => {
        const { data } = await api.get(API_ENDPOINTS.COMBO_GALLERY(comboId));
        return data;
    },
    uploadGalleryImage: async (comboId, fileOrFormData) => {
        try {
            const optimizedFormData = await prepareImageFormData(fileOrFormData, {
                maxWidth: 1600,
                maxHeight: 1600,
                quality: 0.82,
            });
            const { data } = await api.post(API_ENDPOINTS.COMBO_GALLERY(comboId), optimizedFormData);
            return data;
        } catch (error) {
            throw new Error(extractUploadErrorMessage(error, "Lỗi khi upload ảnh gallery combo"), { cause: error });
        }
    },
    deleteGalleryImage: async (imageId) => {
        const { data } = await api.delete(API_ENDPOINTS.COMBO_GALLERY_IMAGE(imageId));
        return data;
    },
    uploadThumbnail: async (fileOrFormData) => {
        try {
            const optimizedFormData = await prepareImageFormData(fileOrFormData, {
                maxWidth: 1600,
                maxHeight: 1600,
                quality: 0.82,
            });
            const { data } = await api.post(API_ENDPOINTS.COMBO_UPLOAD_THUMBNAIL, optimizedFormData);
            return data;
        } catch (error) {
            throw new Error(extractUploadErrorMessage(error, "Lỗi khi upload ảnh thumbnail combo"), { cause: error });
        }
    },
    getComboItems: async (comboId) => {
        const { data } = await api.get(API_ENDPOINTS.COMBO_ITEMS(comboId));
        return data;
    },
    updateComboItems: async (comboId, items) => {
        const { data } = await api.post(API_ENDPOINTS.COMBO_ITEMS(comboId), items);
        return data;
    },
};

export default comboService;
