// src/services/shipmentService.js
import api from './api';
import {
    buildMergedProvinces,
    normalizeVN
} from '../constants/vnAdminMergerMap';

const BASE = '/shipment';

// Bộ nhớ cache trong phiên làm việc
let cachedProvinces = null;
let cachedAdmin2025 = null;
let cachedMergedProvinces = null;
const wardsByMergedProvinceCache = new Map();

/**
 * Tải bộ dữ liệu chuẩn 34 Tỉnh/Thành & 3.321 Phường/Xã/Đặc khu mới (Nghị quyết 2025)
 * đã được ánh xạ sẵn với DistrictID & WardCode của GHN.
 */
async function loadAdmin2025Dataset() {
    if (cachedAdmin2025) return cachedAdmin2025;
    try {
        const res = await fetch('/data/vn-admin-2025.json');
        if (res.ok) {
            cachedAdmin2025 = await res.json();
            return cachedAdmin2025;
        }
    } catch (err) {
        console.error('Lỗi tải dữ liệu hành chính 2025:', err);
    }
    return null;
}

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
    // ĐỊA CHỈ 2 CẤP MỚI (34 TỈNH/THÀNH MỚI -> 3.321 PHƯỜNG/XÃ/ĐẶC KHU MỚI)
    // =========================================================================
    getMergedProvinces: async () => {
        if (cachedMergedProvinces) return cachedMergedProvinces;

        const dataset = await loadAdmin2025Dataset();
        if (dataset && Array.isArray(dataset)) {
            cachedMergedProvinces = dataset.map(p => ({
                id: p.id,
                code: p.code,
                name: p.name,
                shortName: p.shortName,
                oldProvinces: p.oldProvinces || []
            }));
            return cachedMergedProvinces;
        }

        const ghnProvinces = await shipmentService.getProvinces();
        cachedMergedProvinces = buildMergedProvinces(ghnProvinces);
        return cachedMergedProvinces;
    },

    /**
     * Lấy danh sách Phường/Xã MỚI thuộc một Tỉnh/Thành phố mới (chuẩn 3.321 xã/phường sau sáp nhập)
     * Kèm thông tin các phường/xã cũ đã gộp & mã DistrictID/WardCode GHN để tính phí ship.
     */
    getWardsByMergedProvince: async (mergedProvince) => {
        if (!mergedProvince) return [];
        const cacheKey = mergedProvince.id || mergedProvince.code || mergedProvince.name;
        if (wardsByMergedProvinceCache.has(cacheKey)) {
            return wardsByMergedProvinceCache.get(cacheKey);
        }

        const dataset = await loadAdmin2025Dataset();
        if (dataset && Array.isArray(dataset)) {
            const normTargetId = normalizeVN(mergedProvince.id || mergedProvince.code || '');
            const normTargetName = normalizeVN(mergedProvince.name || mergedProvince.shortName || '');

            const matchedProv = dataset.find(p => {
                if (normTargetId && (normalizeVN(p.id) === normTargetId || normalizeVN(p.code) === normTargetId)) {
                    return true;
                }
                const pName = normalizeVN(p.name);
                const pShort = normalizeVN(p.shortName);
                if (normTargetName && (pName === normTargetName || pShort === normTargetName || pName.includes(normTargetName) || normTargetName.includes(pShort))) {
                    return true;
                }
                return (p.oldProvinces || []).some(op => {
                    const nOp = normalizeVN(op);
                    return nOp && normTargetName && (nOp === normTargetName || normTargetName.includes(nOp));
                });
            });

            if (matchedProv && Array.isArray(matchedProv.wards)) {
                const formattedWards = matchedProv.wards.map(w => {
                    const oldContext = [w.DistrictName, w.ProvinceName ? `${w.ProvinceName} cũ` : ''].filter(Boolean).join(', ');
                    const mergerNote = w.mergerDetails ? `Gộp: ${w.mergerDetails}` : '';
                    const fullLabel = [
                        w.name,
                        oldContext ? `(${oldContext})` : '',
                        mergerNote ? `— ${mergerNote}` : ''
                    ].filter(Boolean).join(' ');

                    return {
                        value: `${w.code}_${w.DistrictID}_${w.WardCode}`,
                        code: w.code,
                        WardCode: String(w.WardCode),
                        WardName: w.name,
                        OldWardName: w.OldWardName || w.name,
                        oldUnits: w.oldUnits || [],
                        mergerDetails: w.mergerDetails || '',
                        DistrictID: w.DistrictID,
                        DistrictName: w.DistrictName || '',
                        ProvinceID: w.ProvinceID,
                        ProvinceName: w.ProvinceName || '',
                        mergedProvinceId: matchedProv.id,
                        mergedProvinceName: matchedProv.name,
                        shortLabel: w.name,
                        oldContext,
                        label: fullLabel,
                        searchText: `${w.name} ${oldContext} ${w.mergerDetails || ''}`
                    };
                });

                wardsByMergedProvinceCache.set(cacheKey, formattedWards);
                return formattedWards;
            }
        }

        return [];
    },

    /**
     * Tìm Phường/Xã mới tương ứng từ dữ liệu địa chỉ cũ (phục vụ tự động nâng cấp sổ địa chỉ)
     */
    findNewWardFromLegacy: async ({ oldWardCode, oldWardName, oldDistrictId, oldDistrictName, oldProvinceName }) => {
        const dataset = await loadAdmin2025Dataset();
        if (!dataset) return null;

        const normProv = normalizeVN(oldProvinceName || '');
        const normDist = normalizeVN(oldDistrictName || '');
        const normWard = normalizeVN(oldWardName || '');

        for (const prov of dataset) {
            const provMatch = !normProv ||
                normalizeVN(prov.name).includes(normProv) ||
                (prov.oldProvinces || []).some(op => normalizeVN(op).includes(normProv) || normProv.includes(normalizeVN(op)));

            if (!provMatch) continue;

            // 1. Tìm theo WardCode hoặc tên phường nằm trong oldUnits
            const found = prov.wards.find(w => {
                if (oldWardCode && String(w.WardCode) === String(oldWardCode)) return true;
                if (normWard) {
                    const inOldUnits = (w.oldUnits || []).some(u => normalizeVN(u).includes(normWard) || normWard.includes(normalizeVN(u)));
                    const sameDist = !oldDistrictId || w.DistrictID === Number(oldDistrictId) || (!normDist || normalizeVN(w.DistrictName).includes(normDist));
                    if (inOldUnits && sameDist) return true;
                    if (normalizeVN(w.name) === normWard && sameDist) return true;
                }
                return false;
            });

            if (found) {
                const wardsList = await shipmentService.getWardsByMergedProvince(prov);
                const mappedWard = wardsList.find(item => item.code === found.code);
                return {
                    mergedProvince: {
                        id: prov.id,
                        code: prov.code,
                        name: prov.name,
                        shortName: prov.shortName,
                        oldProvinces: prov.oldProvinces
                    },
                    ward: mappedWard || found
                };
            }
        }
        return null;
    },

    // Giả lập Webhook để test đổi trạng thái
    mockWebhook: async (orderCode, status) => {
        const { data } = await api.post('/webhooks/ghn', {
            OrderCode: orderCode,
            Status: status,
            Type: 'switch_status',
            Time: new Date().toISOString()
        });
        return data;
    }
};
