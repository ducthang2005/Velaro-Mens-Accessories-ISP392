// src/services/authService.js
import api from './api';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Hàm đăng nhập
 * @param {string} email 
 * @param {string} password 
 */

export const login = async (email, password) => {
  // Không cần try-catch ở đây nếu bạn muốn xử lý lỗi tập trung tại Page (Login.jsx)
  // api đã có baseURL là localhost:8080/api nên endpoint chỉ cần '/auth/login'
  const response = await api.post(API_ENDPOINTS.AUTH_LOGIN, {
    email,
    password,
  });
  return response.data;
};

export const loginWithGoogle = async (credential) => {
  const response = await api.post(API_ENDPOINTS.AUTH_GOOGLE_LOGIN, {
    credential,
  });
  return response.data;
};

/**
 * Hàm đăng ký
 * @param {Object} formData 
 */
export const register = async (formData) => {
  const response = await api.post(API_ENDPOINTS.AUTH_REGISTER, formData);
  return response.data;
}; export const verifyRegisterOtp = async (email, otp) => {
  const response = await api.post(API_ENDPOINTS.AUTH_VERIFY_REGISTER_OTP, {
    email,
    otp,
  });
  return response.data;
};

export const resendRegisterOtp = async (email) => {
  const response = await api.post(API_ENDPOINTS.AUTH_RESEND_REGISTER_OTP, {
    email,
  });
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await api.post(API_ENDPOINTS.AUTH_FORGOT_PASSWORD, { email });
  return response.data;
};

export const verifyResetOtp = async (email, otp) => {
  const response = await api.post(API_ENDPOINTS.AUTH_VERIFY_RESET_OTP, { email, otp });
  return response.data;
};

export const resetPassword = async (resetToken, newPassword) => {
  const response = await api.post(API_ENDPOINTS.AUTH_RESET_PASSWORD, { resetToken, newPassword });
  return response.data;
};