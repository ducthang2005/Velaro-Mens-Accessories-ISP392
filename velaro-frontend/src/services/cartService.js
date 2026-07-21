import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const cartService = {
    getCart: async () => {
        const { data } = await api.get(API_ENDPOINTS.CART);
        return data;
    },

    addItem: async (payload, quantity = 1) => {
        // If payload is a number/string, it's a variantId. If it's an object, it's the full request.
        const requestBody = typeof payload === 'object' ? payload : { variantId: payload, quantity };
        const { data } = await api.post(
            API_ENDPOINTS.CART_ITEMS,
            requestBody
        );
        return data;
    },

    updateItem: async (cartItemId, quantity) => {
        const { data } = await api.put(
            `${API_ENDPOINTS.CART_ITEMS}/${cartItemId}`,
            { quantity }
        );
        return data;
    },

    removeItem: async (cartItemId) => {
        const { data } = await api.delete(
            `${API_ENDPOINTS.CART_ITEMS}/${cartItemId}`
        );
        return data;
    },
};

export default cartService;