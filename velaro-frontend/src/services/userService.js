import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const userService = {
    getAll: async () => {
        const { data } = await api.get(API_ENDPOINTS.USERS);
        return data;
    },
};

export default userService;