import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const cartService = {
    getCart: async () => {
        const { data } = await api.get(API_ENDPOINTS.CART);
        return data;
    },

    addItem: async (variantId, quantity = 1) => {
        const { data } = await api.post(
            API_ENDPOINTS.CART_ITEMS,
            { variantId, quantity }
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