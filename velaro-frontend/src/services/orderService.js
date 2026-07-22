import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const orderService = {
    getAll: async () => {
        const { data } = await api.get(API_ENDPOINTS.ORDERS);
        return data;
    },

    getAllManager: async () => {
        const { data } = await api.get(API_ENDPOINTS.MANAGER_ORDERS);
        return data;
    },

    getById: async (id) => {
        const { data } = await api.get(API_ENDPOINTS.ORDER_DETAIL(id));
        return data;
    },

    cancelOrder: async (id) => {
        await api.delete(`/orders/${id}/cancel`);
    },

};

export default orderService;