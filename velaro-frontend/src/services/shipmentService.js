// src/services/shipmentService.js
import api from './api';

const BASE = '/shipment';

export const shipmentService = {
    // Tính phí vận chuyển (GHN)
    calculateFee: async ({ toDistrictId, toWardCode, weight, insuranceValue }) => {
        const { data } = await api.post(`${BASE}/calculate-fee`, {
            service_type_id: 2,
            from_district_id: 1442, // Fix cứng kho lấy hàng ở Quận 1, HCM
            to_district_id: toDistrictId,
            to_ward_code: toWardCode,
            weight: weight || 500,
            insurance_value: insuranceValue || 0
        });
        return data;
    },

    // Tạo đơn hàng
    createOrder: async (payload) => {
        const { data } = await api.post(`${BASE}/create-order`, payload);
        return data;
    },

    // Tracking
    trackOrder: async (orderNumber) => {
        const { data } = await api.get(`${BASE}/tracking/${orderNumber}`);
        return data;
    },

    // Hủy đơn
    cancelOrder: async (orderNumber, note = 'Hủy đơn hàng') => {
        const { data } = await api.post(`${BASE}/cancel/${orderNumber}?note=${encodeURIComponent(note)}`);
        return data;
    },

    // Địa chỉ
    getProvinces: async () => {
        const { data } = await api.get(`${BASE}/provinces`);
        let provinces = data?.data || [];
        // Lọc bỏ các dữ liệu rác/test từ server dev của GHN
        return provinces.filter(p => 
            !p.ProvinceName.toLowerCase().includes('test') && 
            p.ProvinceName !== 'Hà Nội 02'
        );
    },

    getDistricts: async (provinceId) => {
        const { data } = await api.get(`${BASE}/districts/${provinceId}`);
        return data?.data || [];
    },

    getWards: async (districtId) => {
        const { data } = await api.get(`${BASE}/wards/${districtId}`);
        return data?.data || [];
    },

    // Giả lập webhook gọi vào hệ thống (cho môi trường dev)
    mockWebhook: async (orderCode, status) => {
        const { data } = await api.post(`${BASE}/webhook`, {
            OrderCode: orderCode,
            Status: status
        });
        return data;
    }
};