import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const brandService = {

    getAll: async () => {
        const { data } = await api.get(API_ENDPOINTS.BRANDS);
        return data;
    },

    uploadLogo: async (formData) => {
        const { data } = await api.post(
            API_ENDPOINTS.BRAND_UPLOAD_LOGO,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return data;
    },

    create: async (brandData) => {
        const { data } = await api.post(
            API_ENDPOINTS.BRANDS,
            brandData
        );
        return data;
    },

    update: async (id, brandData) => {
        const { data } = await api.put(
            `${API_ENDPOINTS.BRANDS}/${id}`,
            brandData
        );
        return data;
    },

    deleteBrand: async (id) => {
        const { data } = await api.delete(
            `${API_ENDPOINTS.BRANDS}/${id}`
        );
        return data;
    }
};

export default brandService;