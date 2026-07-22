import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

// Helper for local guest cart
const getLocalCart = () => {
    const cartStr = localStorage.getItem("guest_cart");
    return cartStr ? JSON.parse(cartStr) : [];
};

const saveLocalCart = (items) => {
    localStorage.setItem("guest_cart", JSON.stringify(items));
};

const buildLocalCartResponse = (items) => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    return {
        cartId: "guest",
        items,
        totalQuantity,
        totalAmount
    };
};

const cartService = {
    getCart: async () => {
        const isLoggedIn = !!localStorage.getItem("token");
        if (!isLoggedIn) {
            return buildLocalCartResponse(getLocalCart());
        }
        const { data } = await api.get(API_ENDPOINTS.CART);
        return data;
    },

    addItem: async (payload, quantity = 1, displayInfo = null) => {
        const isLoggedIn = !!localStorage.getItem("token");
        const requestBody = typeof payload === 'object' ? payload : { variantId: payload, quantity };
        
        if (!isLoggedIn) {
            const items = getLocalCart();
            // Try to find if item already exists
            const existingIndex = items.findIndex(item => {
                if (requestBody.comboId) {
                    return item.comboId === requestBody.comboId && item.comboSelections === requestBody.comboSelections;
                }
                return item.variantId === requestBody.variantId;
            });

            if (existingIndex > -1) {
                items[existingIndex].quantity += requestBody.quantity;
                items[existingIndex].subtotal = items[existingIndex].price * items[existingIndex].quantity;
            } else {
                // Add new item
                items.push({
                    cartItemId: Date.now() + Math.random(), // fake id for local operations
                    quantity: requestBody.quantity,
                    variantId: requestBody.variantId || null,
                    comboId: requestBody.comboId || null,
                    comboSelections: requestBody.comboSelections || null,
                    comboVariantIds: requestBody.comboVariantIds || null,
                    ...displayInfo,
                    subtotal: displayInfo ? displayInfo.price * requestBody.quantity : 0
                });
            }
            saveLocalCart(items);
            return buildLocalCartResponse(items);
        }

        const { data } = await api.post(API_ENDPOINTS.CART_ITEMS, requestBody);
        return data;
    },

    updateItem: async (cartItemId, quantity) => {
        const isLoggedIn = !!localStorage.getItem("token");
        if (!isLoggedIn) {
            let items = getLocalCart();
            const index = items.findIndex(i => i.cartItemId === cartItemId);
            if (index > -1) {
                if (quantity <= 0) {
                    items.splice(index, 1);
                } else {
                    items[index].quantity = quantity;
                    items[index].subtotal = items[index].price * quantity;
                }
                saveLocalCart(items);
            }
            return buildLocalCartResponse(items);
        }

        const { data } = await api.put(`${API_ENDPOINTS.CART_ITEMS}/${cartItemId}`, { quantity });
        return data;
    },

    removeItem: async (cartItemId) => {
        const isLoggedIn = !!localStorage.getItem("token");
        if (!isLoggedIn) {
            let items = getLocalCart();
            items = items.filter(i => i.cartItemId !== cartItemId);
            saveLocalCart(items);
            return buildLocalCartResponse(items);
        }

        const { data } = await api.delete(`${API_ENDPOINTS.CART_ITEMS}/${cartItemId}`);
        return data;
    },

    syncGuestCart: async () => {
        const items = getLocalCart();
        if (items.length > 0) {
            // Chuẩn bị payload chuẩn (chỉ lấy requestBody cần thiết)
            const syncPayload = items.map(item => {
                if (item.comboId) {
                    return {
                        comboId: item.comboId,
                        comboSelections: item.comboSelections,
                        comboVariantIds: Array.isArray(item.comboVariantIds) ? item.comboVariantIds : (item.comboVariantIds ? item.comboVariantIds.split(',').map(Number) : []),
                        quantity: item.quantity
                    };
                } else {
                    return {
                        variantId: item.variantId,
                        quantity: item.quantity
                    };
                }
            });

            // Gửi lên backend
            await api.post(`${API_ENDPOINTS.CART}/sync`, syncPayload);
            localStorage.removeItem("guest_cart");
        }
    }
};

export default cartService;