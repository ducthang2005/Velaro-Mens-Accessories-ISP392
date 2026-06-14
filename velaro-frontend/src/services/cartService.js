import api from "./api";

const cartService = {
    getCart: () => api.get("/cart"),
    addItem: (variantId, quantity = 1) => api.post("/cart/items", { variantId, quantity }),
    updateItem: (cartItemId, quantity) => api.put(`/cart/items/${cartItemId}`, { quantity }),
    removeItem: (cartItemId) => api.delete(`/cart/items/${cartItemId}`),
};

export default cartService;