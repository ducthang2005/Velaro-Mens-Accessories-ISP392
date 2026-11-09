// src/services/addressService.js
import profileService from "./profileService";
import { findMergedProvinceByOldName, formatTwoTierAddress } from "../constants/vnAdminMergerMap";

const STORAGE_PREFIX = "velaro_address_book_";

/**
 * Tự động nâng cấp bản ghi địa chỉ cũ (3 cấp) sang cấu trúc 2 cấp kèm dòng [Cũ]
 */
export const upgradeAddressRecord = (addr) => {
    if (!addr) return null;

    // Nếu đã có đủ newAddressText và oldAddressText thì trả về
    if (addr.newAddressText && addr.oldAddressText && addr.mergedProvince) {
        return addr;
    }

    const detail = addr.detailAddress || addr.address || "";
    const oldProvName = addr.province?.ProvinceName || addr.provinceName || "";
    const oldDistName = addr.district?.DistrictName || addr.districtName || "";
    const wardName = addr.ward?.WardName || addr.wardName || "";

    const mergedProvince = addr.mergedProvince || findMergedProvinceByOldName(oldProvName) || {
        id: `p_${addr.province?.ProvinceID || "custom"}`,
        name: oldProvName.startsWith("Tỉnh") || oldProvName.startsWith("Thành phố") ? oldProvName : `Tỉnh ${oldProvName}`
    };

    const wardObj = {
        ...(addr.ward || {}),
        WardCode: addr.ward?.WardCode || addr.wardCode || "",
        WardName: wardName,
        DistrictID: addr.ward?.DistrictID || addr.district?.DistrictID || addr.districtId || null,
        DistrictName: oldDistName,
        ProvinceID: addr.province?.ProvinceID || addr.provinceId || null,
        ProvinceName: oldProvName,
        mergedProvinceName: mergedProvince.name,
    };

    const twoTier = formatTwoTierAddress({
        detailAddress: detail,
        ward: wardObj,
        mergedProvince
    });

    return {
        ...addr,
        mergedProvince,
        ward: wardObj,
        detailAddress: detail,
        address: detail,
        newAddressText: twoTier.newAddress,
        oldAddressText: twoTier.oldAddress,
        fullAddressText: twoTier.newAddress,
    };
};

export const addressService = {
    getKey: (email) => `${STORAGE_PREFIX}${email || "guest"}`,

    getAddresses: (email) => {
        try {
            const raw = localStorage.getItem(addressService.getKey(email));
            if (!raw) return [];
            const list = JSON.parse(raw);
            if (!Array.isArray(list)) return [];

            // Tự động nâng cấp toàn bộ các địa chỉ cũ sang chuẩn 2 cấp
            let hasChanges = false;
            const upgradedList = list.map((item) => {
                const upgraded = upgradeAddressRecord(item);
                if (upgraded !== item) hasChanges = true;
                return upgraded;
            });

            if (hasChanges) {
                localStorage.setItem(addressService.getKey(email), JSON.stringify(upgradedList));
            }

            return upgradedList;
        } catch (e) {
            console.error("Lỗi đọc sổ địa chỉ:", e);
            return [];
        }
    },

    getDefaultAddress: (email) => {
        const addresses = addressService.getAddresses(email);
        return addresses.find((a) => a.isDefault) || addresses[0] || null;
    },

    saveAddress: async (email, addressData, syncProfile = true) => {
        const addresses = addressService.getAddresses(email);
        const newId = addressData.id || `addr_${Date.now()}`;
        
        const isFirst = addresses.length === 0;
        const willBeDefault = isFirst || Boolean(addressData.isDefault);

        let updatedList = addresses.map((a) => ({
            ...a,
            isDefault: willBeDefault ? false : a.isDefault,
        }));

        const existingIndex = updatedList.findIndex((a) => a.id === newId);
        
        // Chuẩn hóa và tạo địa chỉ 2 cấp + cũ
        const baseFormatted = {
            ...addressData,
            id: newId,
            isDefault: willBeDefault,
            updatedAt: new Date().toISOString(),
        };

        const formattedAddress = upgradeAddressRecord(baseFormatted);

        if (existingIndex >= 0) {
            updatedList[existingIndex] = formattedAddress;
        } else {
            updatedList.push(formattedAddress);
        }

        localStorage.setItem(addressService.getKey(email), JSON.stringify(updatedList));

        // Đồng bộ địa chỉ mặc định về backend profile
        if (willBeDefault && syncProfile) {
            try {
                await profileService.updateProfile({
                    address: formattedAddress.newAddressText || formattedAddress.fullAddressText || formattedAddress.address,
                    phone: formattedAddress.phone,
                    fullName: formattedAddress.fullName,
                });
            } catch (err) {
                console.warn("Không thể đồng bộ địa chỉ mặc định về backend profile:", err);
            }
        }

        return formattedAddress;
    },

    deleteAddress: (email, id) => {
        const addresses = addressService.getAddresses(email);
        const target = addresses.find((a) => a.id === id);
        const filtered = addresses.filter((a) => a.id !== id);

        // Nếu xóa địa chỉ mặc định thì gán địa chỉ đầu tiên còn lại làm mặc định
        if (target?.isDefault && filtered.length > 0) {
            filtered[0].isDefault = true;
        }

        localStorage.setItem(addressService.getKey(email), JSON.stringify(filtered));
        return filtered;
    },

    setDefaultAddress: async (email, id) => {
        const addresses = addressService.getAddresses(email);
        let defaultAddr = null;

        const updated = addresses.map((a) => {
            const isMatch = a.id === id;
            if (isMatch) defaultAddr = a;
            return { ...a, isDefault: isMatch };
        });

        localStorage.setItem(addressService.getKey(email), JSON.stringify(updated));

        if (defaultAddr) {
            try {
                await profileService.updateProfile({
                    address: defaultAddr.newAddressText || defaultAddr.fullAddressText || defaultAddr.address,
                    phone: defaultAddr.phone,
                    fullName: defaultAddr.fullName,
                });
            } catch (err) {
                console.warn("Lỗi đồng bộ địa chỉ mặc định:", err);
            }
        }

        return updated;
    },
};

export default addressService;
