// src/services/shipmentService.js
import axios from 'axios';

const BASE = '/api/shipment';

export const shipmentService = {
    // Tính phí vận chuyển (GHN)
    calculateFee: async ({ toDistrictId, toWardCode, weight, insuranceValue }) => {
        const { data } = await axios.post(`${BASE}/calculate-fee`, {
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
        let provinces = data?.data || [];
        // Lọc bỏ các dữ liệu rác/test từ server dev của GHN
        return provinces.filter(p => 
            !p.ProvinceName.toLowerCase().includes('test') && 
            p.ProvinceName !== 'Hà Nội 02'
        );
    },

    getDistricts: async (provinceId) => {
        const { data } = await axios.get(`${BASE}/districts/${provinceId}`);
        return data?.data || [];
    },

    getWards: async (districtId) => {
        const { data } = await axios.get(`${BASE}/wards/${districtId}`);
        return data?.data || [];
    },

    // Giả lập webhook gọi vào hệ thống (cho môi trường dev)
    mockWebhook: async (orderCode, status) => {
        const { data } = await axios.post(`${BASE}/webhook`, {
            OrderCode: orderCode,
            Status: status
        });
        return data;
    }
};