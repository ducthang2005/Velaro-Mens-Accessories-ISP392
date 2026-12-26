import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const adminService = {
    getInternalAccounts: async () => {
        const { data } = await api.get(API_ENDPOINTS.ADMIN_ACCOUNTS);
        return Array.isArray(data) ? data : [];
    },

    getCustomerAccounts: async () => {
        const { data } = await api.get(API_ENDPOINTS.ADMIN_CUSTOMERS);
        return Array.isArray(data) ? data : [];
    },

    createInternalAccount: async (accountData) => {
        const { data } = await api.post(API_ENDPOINTS.ADMIN_ACCOUNTS, accountData);
        return data;
    },

    toggleAccountStatus: async (accountId) => {
        const { data } = await api.patch(API_ENDPOINTS.ADMIN_ACCOUNT_STATUS(accountId));
        return data;
    },

    updateInternalAccount: async (accountId, accountData) => {
        const { data } = await api.put(API_ENDPOINTS.ADMIN_ACCOUNT_DETAIL(accountId), accountData);
        return data;
    },

    resetAccountPassword: async (accountId) => {
        const { data } = await api.post(API_ENDPOINTS.ADMIN_ACCOUNT_RESET_PASSWORD(accountId));
        return data;
    },

    deleteInternalAccount: async (accountId) => {
        const { data } = await api.delete(API_ENDPOINTS.ADMIN_ACCOUNT_DETAIL(accountId));
        return data;
    },

    getSecurityLogs: async () => {
        const { data } = await api.get(API_ENDPOINTS.ADMIN_SECURITY_LOGS);
        return Array.isArray(data) ? data : [];
    },

    getSystemOverview: async ({ probe = false } = {}) => {
        const params = probe ? { probe: true } : undefined;
        const { data } = await api.get(API_ENDPOINTS.ADMIN_SYSTEM_OVERVIEW, { params });
        return data;
    },

    getEmailDeliveries: async (status = "ALL") => {
        const params = status && status !== "ALL" ? { status } : undefined;
        const { data } = await api.get(API_ENDPOINTS.ADMIN_EMAIL_DELIVERIES, { params });
        return Array.isArray(data) ? data : [];
    },

    retryEmailDelivery: async (id) => {
        const { data } = await api.post(API_ENDPOINTS.ADMIN_EMAIL_RETRY(id));
        return data;
    },

    getSystemSettings: async () => {
        const { data } = await api.get(API_ENDPOINTS.ADMIN_SETTINGS);
        return data;
    },

    updateSystemSettings: async (payload) => {
        const { data } = await api.put(API_ENDPOINTS.ADMIN_SETTINGS, payload);
        return data;
    },

    getPublicSettings: async () => {
        const { data } = await api.get(API_ENDPOINTS.PUBLIC_SETTINGS);
        return data;
    },
};

export default adminService;
