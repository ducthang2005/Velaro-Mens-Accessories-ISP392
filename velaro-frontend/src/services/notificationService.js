import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const notificationService = {
    getUnreadCount: async () => {
        const { data } = await api.get(API_ENDPOINTS.NOTIFICATION_UNREAD_COUNT);
        return data;
    },

    getNotifications: async (page = 0, size = 10) => {
        const { data } = await api.get(
            `${API_ENDPOINTS.NOTIFICATIONS}?page=${page}&size=${size}`
        );
        return data;
    },

    markAsRead: async (notificationId) => {
        const { data } = await api.put(
            API_ENDPOINTS.NOTIFICATION_MARK_READ(notificationId)
        );
        return data;
    },

    markAllAsRead: async () => {
        const { data } = await api.put(
            API_ENDPOINTS.NOTIFICATION_MARK_ALL_READ
        );
        return data;
    },
};

export default notificationService;