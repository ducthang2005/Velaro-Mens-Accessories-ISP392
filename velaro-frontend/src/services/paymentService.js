import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const paymentService = {
    createPayment: async (paymentData) => {
        const { data } = await api.post(
            API_ENDPOINTS.PAYMENT_CREATE,
            paymentData,
            { timeout: 10000 }
        );
        return data;
    },

    createCodPayment: async (paymentData) => {
        const { data } = await api.post(
            '/payments/cod/create',
            paymentData
        );
        return data;
    },

    createSepayPayment: async (paymentData) => {
        const { data } = await api.post(
            '/payments/sepay/create',
            paymentData
        );
        return data;
    },

    retryPayment: async (paymentData) => {
        const { data } = await api.post(
            API_ENDPOINTS.PAYMENT_RETRY,
            paymentData
        );
        return data;
    },

    verifyPayment: async (paymentData) => {
        const { data } = await api.post(
            API_ENDPOINTS.PAYMENT_VERIFY,
            paymentData
        );
        return data;
    },

    syncMomoIpn: async (paymentData) => {
        const { data } = await api.post(
            API_ENDPOINTS.PAYMENT_IPN,
            paymentData
        );
        return data;
    },
};

export default paymentService;