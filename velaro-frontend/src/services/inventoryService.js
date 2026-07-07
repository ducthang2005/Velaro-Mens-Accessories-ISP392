import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const inventoryService = {
  getAllInventories: async () => {
    const { data } = await api.get(API_ENDPOINTS.INVENTORY);
    return data;
  },

  adjustStock: async (variantId, quantityChange, reason) => {
    const { data } = await api.put(API_ENDPOINTS.INVENTORY_ADJUST(variantId), {
      quantityChange,
      reason
    });
    return data;
  }
};

export default inventoryService;
