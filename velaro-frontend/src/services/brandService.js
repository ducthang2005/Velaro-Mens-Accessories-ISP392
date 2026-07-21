import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const brandService = {

    getAll: async () => {
        const { data } = await api.get(API_ENDPOINTS.BRANDS);
        return data;
    },

    uploadLogo: async (formData) => {
        const token = localStorage.getItem("token");
        const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
        const response = await fetch(baseUrl + API_ENDPOINTS.BRAND_UPLOAD_LOGO, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            let errorMsg = "Upload failed with status " + response.status;
            try {
                const errData = await response.json();
                errorMsg = errData.error || errData.message || errorMsg;
            } catch (e) {}
            throw new Error(errorMsg);
        }
        return await response.json();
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