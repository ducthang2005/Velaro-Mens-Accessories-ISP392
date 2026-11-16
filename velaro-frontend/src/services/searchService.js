import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const searchService = {
  getAutocomplete: async (keyword, limit = 4) => {
    if (!keyword || !keyword.trim()) {
      return { suggestions: [], products: [] };
    }
    const { data } = await api.get(API_ENDPOINTS.PRODUCT_AUTOCOMPLETE, {
      params: {
        q: keyword.trim(),
        limit,
      },
    });
    return data || { suggestions: [], products: [] };
  },
};

export default searchService;
