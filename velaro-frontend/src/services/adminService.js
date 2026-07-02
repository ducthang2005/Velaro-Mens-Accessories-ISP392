import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const adminService = {
  getInternalAccounts: async () => {
    const { data } = await api.get(API_ENDPOINTS.ADMIN_ACCOUNTS);
    return data;
  },

  createInternalAccount: async (accountData) => {
    const { data } = await api.post(
      API_ENDPOINTS.ADMIN_ACCOUNTS,
      accountData
    );
    return data;
  },

  toggleAccountStatus: async (accountId) => {
    const { data } = await api.patch(
      `${API_ENDPOINTS.ADMIN_ACCOUNTS}/${accountId}/status`
    );
    return data;
  },

  updateInternalAccount: async (accountId, accountData) => {
    const { data } = await api.put(
      `${API_ENDPOINTS.ADMIN_ACCOUNTS}/${accountId}`,
      accountData
    );
    return data;
  },

  deleteInternalAccount: async (accountId) => {
    const { data } = await api.delete(
      `${API_ENDPOINTS.ADMIN_ACCOUNTS}/${accountId}`
    );
    return data;
  },

  getSecurityLogs: async () => {
    const { data } = await api.get(API_ENDPOINTS.ADMIN_SECURITY_LOGS);
    return data;
  },

  getBackups: async () => {
    const { data } = await api.get(API_ENDPOINTS.ADMIN_BACKUPS);
    return data;
  },

  createBackup: async () => {
    const { data } = await api.post(API_ENDPOINTS.ADMIN_BACKUPS);
    return data;
  },

  restoreBackup: async (fileName) => {
    const { data } = await api.post(
      API_ENDPOINTS.ADMIN_RESTORE_BACKUP(fileName)
    );
    return data;
  },

  deleteBackup: async (fileName) => {
    const { data } = await api.delete(
      API_ENDPOINTS.ADMIN_DELETE_BACKUP(fileName)
    );
    return data;
  },
};

export default adminService;