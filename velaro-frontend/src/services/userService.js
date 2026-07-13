import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const userService = {
    getAll: async () => {
        const { data } = await api.get(API_ENDPOINTS.USERS);
        return data;
    },
    create: async (customerData) => {
        const { data } = await api.post(API_ENDPOINTS.USERS, customerData);
        return data;
    },
    update: async (id, customerData) => {
        const { data } = await api.put(`${API_ENDPOINTS.USERS}/${id}`, customerData);
        return data;
    },
    delete: async (id) => {
        const { data } = await api.delete(`${API_ENDPOINTS.USERS}/${id}`);
        return data;
    },
};

export default userService;