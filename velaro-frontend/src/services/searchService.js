import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const EMPTY_AUTOCOMPLETE = { suggestions: [], products: [], relatedProducts: [] };

const searchService = {
  getAutocomplete: async (keyword, limit = 4) => {
    if (!keyword || !keyword.trim()) {
      return EMPTY_AUTOCOMPLETE;
    }
    const { data } = await api.get(API_ENDPOINTS.PRODUCT_AUTOCOMPLETE, {
      params: {
        q: keyword.trim(),
        limit,
      },
    });
    return {
      suggestions: data?.suggestions || [],
      products: data?.products || [],
      relatedProducts: data?.relatedProducts || [],
    };
  },

  getRecommendations: async ({ productId, q, excludeIds = [], limit = 4 } = {}) => {
    const params = { limit };
    if (productId != null && productId !== "") {
      params.productId = productId;
    }
    if (q && q.trim()) {
      params.q = q.trim();
    }
    if (Array.isArray(excludeIds) && excludeIds.length > 0) {
      params.excludeIds = excludeIds.join(",");
    }
    const { data } = await api.get(API_ENDPOINTS.PRODUCT_RECOMMENDATIONS, { params });
    return Array.isArray(data) ? data : [];
  },
};

export default searchService;
