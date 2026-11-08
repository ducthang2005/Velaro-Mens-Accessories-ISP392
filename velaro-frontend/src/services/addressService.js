// src/services/addressService.js
import profileService from "./profileService";

const STORAGE_PREFIX = "velaro_address_book_";

export const addressService = {
    getKey: (email) => `${STORAGE_PREFIX}${email || "guest"}`,

    getAddresses: (email) => {
        try {
            const raw = localStorage.getItem(addressService.getKey(email));
            if (!raw) return [];
            return JSON.parse(raw);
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
        const formattedAddress = {
            ...addressData,
            id: newId,
            isDefault: willBeDefault,
            updatedAt: new Date().toISOString(),
        };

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
                    address: formattedAddress.fullAddressText || formattedAddress.address,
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
                    address: defaultAddr.fullAddressText || defaultAddr.address,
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

