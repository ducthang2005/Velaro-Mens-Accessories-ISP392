import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const productService = {
  getAll: async () => {
    const { data } = await api.get(API_ENDPOINTS.PRODUCTS);
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`${API_ENDPOINTS.PRODUCTS}/${id}`);
    return data;
  },

  create: async (productData) => {
    const { data } = await api.post(API_ENDPOINTS.PRODUCTS, productData);
    return data;
  },

  update: async (id, productData) => {
    const { data } = await api.put(
      `${API_ENDPOINTS.PRODUCTS}/${id}`,
      productData
    );
    return data;
  },
  deleteImage: async (imageId) => {
    const { data } = await api.delete(
      `${API_ENDPOINTS.PRODUCTS}/images/${imageId}`
    );
    return data;
  },
  delete: async (id) => {
    const { data } = await api.delete(`${API_ENDPOINTS.PRODUCTS}/${id}`);
    return data;
  },

  getImages: async (productId) => {
    const { data } = await api.get(
      API_ENDPOINTS.PRODUCT_IMAGES(productId)
    );
    return data;
  },

  uploadImage: async (productId, formData) => {
    const token = localStorage.getItem("token");
    const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
    const response = await fetch(baseUrl + API_ENDPOINTS.PRODUCT_UPLOAD_IMAGE(productId), {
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

  // Variants
  getVariants: async (productId) => {
    const { data } = await api.get(
      `${API_ENDPOINTS.PRODUCTS}/${productId}/variants`
    );
    return data;
  },

  createVariant: async (variantData) => {
    const { data } = await api.post(
      API_ENDPOINTS.PRODUCT_VARIANT,
      variantData
    );
    return data;
  },

  updateVariant: async (variantId, variantData) => {
    const { data } = await api.put(
      `${API_ENDPOINTS.PRODUCT_VARIANT}/${variantId}`,
      variantData
    );
    return data;
  },

  deleteVariant: async (variantId) => {
    const { data } = await api.delete(
      `${API_ENDPOINTS.PRODUCT_VARIANT}/${variantId}`
    );
    return data;
  },
};

export default productService;