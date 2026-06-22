// src/services/shipmentService.js
import axios from 'axios';

const BASE = '/api/shipment';

export const shipmentService = {
    // Tính phí vận chuyển
    calculateFee: async ({ senderProvince, senderDistrict, receiverProvince, receiverDistrict, weight, price }) => {
        const { data } = await axios.post(`${BASE}/calculate-fee`, {
            SENDER_PROVINCE: senderProvince,
            SENDER_DISTRICT: senderDistrict,
            RECEIVER_PROVINCE: receiverProvince,
            RECEIVER_DISTRICT: receiverDistrict,
            PRODUCT_TYPE: 'HH',
            PRODUCT_WEIGHT: weight,
            PRODUCT_PRICE: price,
            MONEY_COLLECTION: 0,
            TYPE: 1,
        });
        return data;
    },

    // Tạo đơn hàng
    createOrder: async (payload) => {
        const token = localStorage.getItem('token');
        const { data } = await axios.post(`${BASE}/create-order`, payload, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data;
    },

    // Tracking
    trackOrder: async (orderNumber) => {
        const { data } = await axios.get(`${BASE}/tracking/${orderNumber}`);
        return data;
    },

    // Hủy đơn
    cancelOrder: async (orderNumber, note = 'Hủy đơn hàng') => {
        const token = localStorage.getItem('token');
        const { data } = await axios.post(`${BASE}/cancel/${orderNumber}?note=${encodeURIComponent(note)}`, null, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data;
    },

    // Địa chỉ
    getProvinces: async () => {
        const { data } = await axios.get(`${BASE}/provinces`);
        return data?.data || [];
    },

    getDistricts: async (provinceId) => {
        const { data } = await axios.get(`${BASE}/districts/${provinceId}`);
        return data?.data || [];
    },

    getWards: async (districtId) => {
        const { data } = await axios.get(`${BASE}/wards/${districtId}`);
        return data?.data || [];
    },
};