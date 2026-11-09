// src/services/shipmentService.js
import api from './api';
import {
    buildMergedProvinces,
    findMergedProvinceByOldName,
    formatTwoTierAddress
} from '../constants/vnAdminMergerMap';

const BASE = '/shipment';

// Bộ nhớ cache trong phiên làm việc
let cachedProvinces = null;
let cachedMergedProvinces = null;
const wardsByMergedProvinceCache = new Map();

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

    // Địa chỉ truyền thống 3 cấp (GHN gốc)
    getProvinces: async () => {
        if (cachedProvinces) return cachedProvinces;
        const { data } = await api.get(`${BASE}/provinces`);
        let provinces = data?.data || [];
        // Lọc bỏ các dữ liệu rác/test từ server dev của GHN
        cachedProvinces = provinces.filter(p => 
            !p.ProvinceName.toLowerCase().includes('test') && 
            p.ProvinceName !== 'Hà Nội 02'
        );
        return cachedProvinces;
    },

    getDistricts: async (provinceId) => {
        const { data } = await api.get(`${BASE}/districts/${provinceId}`);
        return data?.data || [];
    },

    getWards: async (districtId) => {
        const { data } = await api.get(`${BASE}/wards/${districtId}`);
        return data?.data || [];
    },

    // =========================================================================
    // ĐỊA CHỈ 2 CẤP MỚI (TỈNH/THÀNH MỚI -> PHƯỜNG/XÃ TRỰC THUỘC)
    // =========================================================================
    getMergedProvinces: async () => {
        if (cachedMergedProvinces) return cachedMergedProvinces;
        const ghnProvinces = await shipmentService.getProvinces();
        cachedMergedProvinces = buildMergedProvinces(ghnProvinces);
        return cachedMergedProvinces;
    },

    /**
     * Lấy toàn bộ danh sách Phường/Xã thuộc một Tỉnh/Thành phố mới (gom từ các Quận/Huyện cũ)
     * @param {Object} mergedProvince Đối tượng tỉnh mới (chứa ghnProvinces / ghnProvinceIds)
     */
    getWardsByMergedProvince: async (mergedProvince) => {
        if (!mergedProvince) return [];
        const cacheKey = mergedProvince.id || mergedProvince.name;
        if (wardsByMergedProvinceCache.has(cacheKey)) {
            return wardsByMergedProvinceCache.get(cacheKey);
        }

        // Đảm bảo có ghnProvinces
        let ghnProvs = mergedProvince.ghnProvinces;
        if (!ghnProvs || ghnProvs.length === 0) {
            const allMerged = await shipmentService.getMergedProvinces();
            const found = allMerged.find(m => m.id === mergedProvince.id || m.name === mergedProvince.name);
            ghnProvs = found?.ghnProvinces || [];
        }

        const allWards = [];

        // Duyệt qua từng tỉnh cũ thuộc tỉnh sáp nhập này
        for (const prov of ghnProvs) {
            try {
                const districts = await shipmentService.getDistricts(prov.ProvinceID);
                // Tải song song danh sách phường của các quận trong tỉnh này
                const districtWardsPromises = districts.map(async (dist) => {
                    try {
                        const wards = await shipmentService.getWards(dist.DistrictID);
                        return wards.map((w) => ({
                            ...w,
                            WardCode: String(w.WardCode),
                            WardName: w.WardName,
                            DistrictID: dist.DistrictID,
                            DistrictName: dist.DistrictName,
                            ProvinceID: prov.ProvinceID,
                            ProvinceName: prov.ProvinceName,
                            mergedProvinceId: mergedProvince.id,
                            mergedProvinceName: mergedProvince.name,
                            label: `${w.WardName} (${dist.DistrictName}, ${prov.ProvinceName} cũ)`,
                            shortLabel: w.WardName,
                            value: `${dist.DistrictID}_${w.WardCode}`,
                        }));
                    } catch (e) {
                        return [];
                    }
                });

                const districtWardsResults = await Promise.all(districtWardsPromises);
                districtWardsResults.forEach((arr) => allWards.push(...arr));
            } catch (err) {
                console.warn(`Lỗi tải quận của tỉnh ${prov.ProvinceName}:`, err);
            }
        }

        // Sắp xếp Phường/Xã theo tên A-Z
        allWards.sort((a, b) => a.WardName.localeCompare(b.WardName, 'vi'));

        wardsByMergedProvinceCache.set(cacheKey, allWards);
        return allWards;
    },

    // Helper tiện ích
    findMergedProvinceByOldName,
    formatTwoTierAddress,

    // Giả lập webhook gọi vào hệ thống (cho môi trường dev)
    mockWebhook: async (orderCode, status) => {
        const { data } = await api.post(`${BASE}/webhook`, {
            OrderCode: orderCode,
            Status: status
        });
        return data;
    }
};
