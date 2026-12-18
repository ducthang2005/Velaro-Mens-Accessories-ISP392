// src/services/shipmentService.js
import api from './api';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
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
            const stripProv = (s) => normalizeVN(s).replace(/^(thanh pho|tinh|tp)\s+/, '').trim();
            const normTargetId = normalizeVN(mergedProvince.id || mergedProvince.code || '');
            const normTargetName = normalizeVN(mergedProvince.name || mergedProvince.shortName || '');
            const strippedTargetName = stripProv(mergedProvince.name || mergedProvince.shortName || '');

            const matchedProv = dataset.find(p => {
                if (normTargetId && normTargetId !== 'p custom' && (normalizeVN(p.id) === normTargetId || normalizeVN(p.code) === normTargetId)) {
                    return true;
                }
                if (!strippedTargetName || strippedTargetName.length < 2) return false;
                const pName = normalizeVN(p.name);
                const pShort = normalizeVN(p.shortName);
                if (pName === normTargetName || pShort === strippedTargetName || pShort.includes(strippedTargetName) || strippedTargetName.includes(pShort)) {
                    return true;
                }
                return (p.oldProvinces || []).some(op => {
                    const nOp = stripProv(op);
                    return nOp && (nOp === strippedTargetName || strippedTargetName.includes(nOp));
                });
            });

            if (matchedProv && Array.isArray(matchedProv.wards)) {
                const formattedWards = matchedProv.wards.map(w => {
                    const oldContext = [w.DistrictName, w.ProvinceName ? `${w.ProvinceName} cũ` : ''].filter(Boolean).join(', ');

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
                        label: w.name,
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

    /**
     * Phân tách chuỗi địa chỉ đầy đủ (VD: "Chùa Lam Sơn Tịnh Độ, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam")
     * thành { mergedProvince, ward, detailAddress } chuẩn 2 cấp dựa trên vn-admin-2025.json.
     */
    parseAddressString: async (rawAddress) => {
        if (!rawAddress || typeof rawAddress !== 'string') return null;
        const dataset = await loadAdmin2025Dataset();
        if (!dataset || !Array.isArray(dataset)) return null;

        const stripProv = (s) => normalizeVN(s).replace(/^(thanh pho|tinh|tp)\s+/, '').trim();
        const stripWard = (s) => normalizeVN(s).replace(/^(phuong|xa|thi tran|dac khu)\s+/, '').trim();

        const parts = rawAddress.split(',').map(p => p.trim()).filter(Boolean);
        // Loại bỏ rác ở cuối như "Việt Nam", "VNM", "Tỉnh", "Thành phố"
        while (parts.length > 0) {
            const normLast = normalizeVN(parts[parts.length - 1]);
            if (!normLast || normLast === 'viet nam' || normLast === 'vnm' || normLast === 'tinh' || normLast === 'thanh pho') {
                parts.pop();
            } else {
                break;
            }
        }
        if (parts.length === 0) return null;

        // 1. Tìm Tỉnh/Thành từ cuối chuỗi (có thể lặp lại "Việt Nam" ở giữa nên quét lùi)
        let matchedProv = null;
        let provIndex = -1;
        for (let i = parts.length - 1; i >= 0; i--) {
            const normPart = normalizeVN(parts[i]);
            const strippedPart = stripProv(parts[i]);
            if (!strippedPart || strippedPart.length < 2) continue;

            const found = dataset.find(p => {
                const pNorm = normalizeVN(p.name);
                const pShort = normalizeVN(p.shortName);
                if (pNorm === normPart || pShort === strippedPart) return true;
                return (p.oldProvinces || []).some(op => stripProv(op) === strippedPart);
            });
            if (found) {
                matchedProv = found;
                provIndex = i;
                break;
            }
        }
        if (!matchedProv) return null;

        // Cắt phần từ provIndex trở đi (bao gồm các đoạn lặp phía sau nếu có)
        parts.splice(provIndex);
        while (parts.length > 0) {
            const normLast = normalizeVN(parts[parts.length - 1]);
            if (!normLast || normLast === 'viet nam' || normLast === 'vnm') {
                parts.pop();
            } else {
                break;
            }
        }

        // 2. Tìm Phường/Xã trong tỉnh vừa khớp
        const mergedProvObj = {
            id: matchedProv.id,
            code: matchedProv.code,
            name: matchedProv.name,
            shortName: matchedProv.shortName,
            oldProvinces: matchedProv.oldProvinces || []
        };
        const formattedWards = await shipmentService.getWardsByMergedProvince(mergedProvObj);

        let matchedWard = null;
        for (let step = 0; step < 2 && parts.length > 0 && !matchedWard; step++) {
            const candidate = parts[parts.length - 1];
            const normCand = normalizeVN(candidate);
            const strippedCand = stripWard(candidate);

            if (normCand.startsWith('quan ') || normCand.startsWith('huyen ') || normCand.startsWith('thi xa ')) {
                parts.pop();
                continue;
            }

            matchedWard = formattedWards.find(w =>
                normalizeVN(w.WardName) === normCand ||
                (strippedCand && stripWard(w.WardName) === strippedCand) ||
                (w.oldUnits || []).some(u => normalizeVN(u) === normCand || (strippedCand && stripWard(u) === strippedCand))
            ) || null;

            if (matchedWard) {
                parts.pop();
                break;
            }
        }

        return {
            mergedProvince: mergedProvObj,
            ward: matchedWard,
            detailAddress: parts.join(', ').trim(),
        };
    },

    // Gợi ý địa chỉ chi tiết theo khu vực Phường/Xã - Tỉnh/TP đã chọn
    suggestAddress: async ({ q, provinceId, provinceName, wardCode, wardName }, signal) => {
        const { data } = await api.get(API_ENDPOINTS.SHIPMENT_SUGGEST_ADDRESS, {
            params: { q, provinceId, provinceName, wardCode, wardName },
            signal,
        });
        return data || [];
    },

    // Kiểm tra trùng khớp địa chỉ chi tiết với Phường/Xã - Tỉnh/TP đã chọn
    verifyAddress: async (payload) => {
        const { data } = await api.post(API_ENDPOINTS.SHIPMENT_VERIFY_ADDRESS, payload);
        return data;
    },

    // Đẩy đơn hàng lên GHN (Staff / Manager)
    pushToGhn: async (orderId) => {
        const { data } = await api.post(API_ENDPOINTS.SHIPMENT_PUSH_GHN(orderId));
        return data;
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
