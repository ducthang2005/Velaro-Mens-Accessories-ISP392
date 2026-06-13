import api from './api';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

const adminService = {
  // Lấy danh sách tài khoản nội bộ
  getInternalAccounts: async () => {
    try {
      const response = await api.get(API_ENDPOINTS.ADMIN_ACCOUNTS);
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Không thể lấy danh sách tài khoản';
    }
  },

  // Tạo tài khoản nội bộ mới
  createInternalAccount: async (accountData) => {
    try {
      const response = await api.post(API_ENDPOINTS.ADMIN_ACCOUNTS, accountData);
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Lỗi khi tạo tài khoản';
    }
  },

  // Thay đổi trạng thái tài khoản
  toggleAccountStatus: async (accountId) => {
    try {
      const response = await api.patch(`${API_ENDPOINTS.ADMIN_ACCOUNTS}/${accountId}/status`);
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Lỗi khi thay đổi trạng thái';
    }
  },

  // Lấy nhật ký bảo mật
  getSecurityLogs: async () => {
    try {
      const response = await api.get('/admin/security-logs');
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Không thể tải nhật ký bảo mật';
    }
  },

  // Khôi phục & Sao lưu
  getBackups: async () => {
    try {
      const response = await api.get('/admin/backups');
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Không thể tải danh sách sao lưu';
    }
  },
  
  createBackup: async () => {
    try {
      const response = await api.post('/admin/backups');
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Không thể tạo sao lưu mới';
    }
  },

  restoreBackup: async (fileName) => {
    try {
      const response = await api.post(`/admin/backups/restore/${fileName}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Không thể khôi phục sao lưu';
    }
  },

  deleteBackup: async (fileName) => {
    try {
      const response = await api.delete(`/admin/backups/${fileName}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Không thể xóa bản sao lưu';
    }
  }
};

export default adminService;
