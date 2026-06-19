import api from './api';
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const productService = {
  getAll: () => api.get(API_ENDPOINTS.PRODUCTS),
  getById: (id) => api.get(`${API_ENDPOINTS.PRODUCTS}/${id}`),
  create: (data) => api.post(API_ENDPOINTS.PRODUCTS, data),
  update: (id, data) => api.put(`${API_ENDPOINTS.PRODUCTS}/${id}`, data),
  delete: (id) => api.delete(`${API_ENDPOINTS.PRODUCTS}/${id}`),

  // Variants
  getVariants: (productId) => api.get(`${API_ENDPOINTS.PRODUCTS}/${productId}/variants`),
  createVariant: (data) => api.post(API_ENDPOINTS.PRODUCT_VARIANTS, data),
  updateVariant: (variantId, data) => api.put(`${API_ENDPOINTS.PRODUCT_VARIANTS}/${variantId}`, data),
  deleteVariant: (variantId) => api.delete(`${API_ENDPOINTS.PRODUCT_VARIANTS}/${variantId}`),
};

export default productService;