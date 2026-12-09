import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const notificationService = {
    getUnreadCount: async () => {
        const { data } = await api.get(API_ENDPOINTS.NOTIFICATION_UNREAD_COUNT);
        return data;
    },

    getNotifications: async (page = 0, size = 15, category = "") => {
        const params = new URLSearchParams({ page: String(page), size: String(size) });
        if (category && category !== "ALL") {
            params.set("category", category);
        }
        const { data } = await api.get(`${API_ENDPOINTS.NOTIFICATIONS}?${params.toString()}`);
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

    deleteNotification: async (notificationId) => {
        const { data } = await api.delete(
            API_ENDPOINTS.NOTIFICATION_DELETE(notificationId)
        );
        return data;
    },

    deleteReadNotifications: async () => {
        const { data } = await api.delete(API_ENDPOINTS.NOTIFICATION_DELETE_READ);
        return data;
    },

    getPreferences: async () => {
        const { data } = await api.get(API_ENDPOINTS.NOTIFICATION_PREFERENCES);
        return data;
    },

    updatePreferences: async (preferences) => {
        const { data } = await api.put(API_ENDPOINTS.NOTIFICATION_PREFERENCES, preferences);
        return data;
    },

    createStreamTicket: async () => {
        const { data } = await api.post(API_ENDPOINTS.NOTIFICATION_STREAM_TICKET);
        return data;
    },

    getCampaigns: async (page = 0, size = 10) => {
        const { data } = await api.get(
            `${API_ENDPOINTS.ADMIN_NOTIFICATION_CAMPAIGNS}?page=${page}&size=${size}`
        );
        return data;
    },

    createCampaign: async (payload) => {
        const { data } = await api.post(API_ENDPOINTS.ADMIN_NOTIFICATION_CAMPAIGNS, payload);
        return data;
    },

    cancelCampaign: async (campaignId) => {
        const { data } = await api.put(API_ENDPOINTS.ADMIN_NOTIFICATION_CAMPAIGN_CANCEL(campaignId));
        return data;
    },
};

export default notificationService;
