import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const categoryService = {
    getAll: async () => {
        const { data } = await api.get(API_ENDPOINTS.CATEGORIES);
        return data;
    },

        create: async (categoryData) => {
        const { data } = await api.post(
            API_ENDPOINTS.CATEGORIES,
            categoryData
        );
        return data;
    },

    update: async (id, categoryData) => {
        const { data } = await api.put(
            API_ENDPOINTS.CATEGORY_DETAIL(id),
            categoryData
        );
        return data;
    },

    delete: async (id) => {
        const { data } = await api.delete(
            API_ENDPOINTS.CATEGORY_DETAIL(id)
        );
        return data;
    },
    
};

export default categoryService;