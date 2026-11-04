import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const paymentService = {
    // VNPay Payment
    createVnPayPayment: async (paymentData) => {
        const { data } = await api.post(
            API_ENDPOINTS.PAYMENT_CREATE,
            paymentData,
            { timeout: 10000 }
        );
        return data;
    },

    retryVnPayPayment: async (paymentData) => {
        const { data } = await api.post(
            API_ENDPOINTS.PAYMENT_RETRY,
            paymentData
        );
        return data;
    },

    verifyVnPayPayment: async (paymentData) => {
        const { data } = await api.post(
            API_ENDPOINTS.PAYMENT_VERIFY,
            paymentData,
            { timeout: 7000 }
        );
        return data;
    },

    // COD Payment
    createCodPayment: async (paymentData) => {
        const { data } = await api.post(
            '/payments/cod/create',
            paymentData
        );
        return data;
    },

    // SePay (VietQR) Payment
    createSepayPayment: async (paymentData) => {
        const { data } = await api.post(
            '/payments/sepay/create',
            paymentData
        );
        return data;
    },

    // Backward compatibility aliases
    createPayment: async (paymentData) => {
        return paymentService.createVnPayPayment(paymentData);
    },

    retryPayment: async (paymentData) => {
        return paymentService.retryVnPayPayment(paymentData);
    },

    verifyPayment: async (paymentData) => {
        return paymentService.verifyVnPayPayment(paymentData);
    },

    syncMomoIpn: async (paymentData) => {
        return paymentService.verifyVnPayPayment(paymentData);
    },
};

export default paymentService;
