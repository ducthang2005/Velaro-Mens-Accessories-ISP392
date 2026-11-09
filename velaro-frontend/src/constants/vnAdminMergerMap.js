// src/constants/vnAdminMergerMap.js
/**
 * Hệ thống quy đổi & định dạng Địa chỉ 2 Cấp chuẩn Nghị quyết sáp nhập 2025
 * (34 Tỉnh/Thành phố -> 3.321 Phường/Xã/Đặc khu mới)
 * Kết hợp đối chiếu Quận/Huyện, Phường/Xã cũ để tương thích 100% với GHN API.
 */

export const normalizeVN = (str = "") =>
    String(str)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

/**
 * Filter hỗ trợ tìm kiếm Tiếng Việt có dấu & không dấu cho React-Select
 */
export const vnSelectFilterOption = (option, rawInput) => {
    if (!rawInput) return true;
    const query = normalizeVN(rawInput);
    if (!query) return true;
    const target = normalizeVN(
        `${option.label || ""} ${option.data?.searchText || ""} ${option.data?.shortLabel || ""}`
    );
    return target.includes(query);
};

export const MERGED_PROVINCES = [
    { id: "79", name: "Thành phố Hồ Chí Minh", oldNames: ["Hồ Chí Minh", "TP Hồ Chí Minh", "TP. Hồ Chí Minh", "Bà Rịa - Vũng Tàu", "Bà Rịa Vũng Tàu", "Bình Dương"] },
    { id: "01", name: "Thành phố Hà Nội", oldNames: ["Hà Nội", "TP Hà Nội", "TP. Hà Nội"] },
    { id: "31", name: "Thành phố Hải Phòng", oldNames: ["Hải Phòng", "Hải Dương"] },
    { id: "48", name: "Thành phố Đà Nẵng", oldNames: ["Đà Nẵng", "Quảng Nam"] },
    { id: "92", name: "Thành phố Cần Thơ", oldNames: ["Cần Thơ", "Hậu Giang", "Sóc Trăng"] },
    { id: "46", name: "Thành phố Huế", oldNames: ["Thừa Thiên Huế", "Huế"] },
    { id: "75", name: "Tỉnh Đồng Nai", oldNames: ["Đồng Nai", "Bình Phước"] },
    { id: "80", name: "Tỉnh Tây Ninh", oldNames: ["Tây Ninh", "Long An"] },
    { id: "68", name: "Tỉnh Lâm Đồng", oldNames: ["Lâm Đồng", "Bình Thuận", "Đắk Nông", "Đắc Nông"] },
    { id: "66", name: "Tỉnh Đắk Lắk", oldNames: ["Đắk Lắk", "Đắc Lắc", "Phú Yên"] },
    { id: "64", name: "Tỉnh Gia Lai", oldNames: ["Gia Lai", "Bình Định"] },
    { id: "56", name: "Tỉnh Khánh Hòa", oldNames: ["Khánh Hòa", "Ninh Thuận"] },
    { id: "51", name: "Tỉnh Quảng Ngãi", oldNames: ["Quảng Ngãi", "Kon Tum"] },
    { id: "44", name: "Tỉnh Quảng Trị", oldNames: ["Quảng Trị", "Quảng Bình"] },
    { id: "40", name: "Tỉnh Nghệ An", oldNames: ["Nghệ An"] },
    { id: "42", name: "Tỉnh Hà Tĩnh", oldNames: ["Hà Tĩnh"] },
    { id: "38", name: "Tỉnh Thanh Hóa", oldNames: ["Thanh Hóa"] },
    { id: "37", name: "Tỉnh Ninh Bình", oldNames: ["Ninh Bình", "Nam Định", "Hà Nam"] },
    { id: "33", name: "Tỉnh Hưng Yên", oldNames: ["Hưng Yên", "Thái Bình"] },
    { id: "24", name: "Tỉnh Bắc Ninh", oldNames: ["Bắc Ninh", "Bắc Giang"] },
    { id: "22", name: "Tỉnh Quảng Ninh", oldNames: ["Quảng Ninh"] },
    { id: "25", name: "Tỉnh Phú Thọ", oldNames: ["Phú Thọ", "Vĩnh Phúc", "Hòa Bình"] },
    { id: "19", name: "Tỉnh Thái Nguyên", oldNames: ["Thái Nguyên", "Bắc Kạn"] },
    { id: "08", name: "Tỉnh Tuyên Quang", oldNames: ["Tuyên Quang", "Hà Giang"] },
    { id: "15", name: "Tỉnh Lào Cai", oldNames: ["Lào Cai", "Yên Bái"] },
    { id: "11", name: "Tỉnh Điện Biên", oldNames: ["Điện Biên"] },
    { id: "12", name: "Tỉnh Lai Châu", oldNames: ["Lai Châu"] },
    { id: "14", name: "Tỉnh Sơn La", oldNames: ["Sơn La"] },
    { id: "20", name: "Tỉnh Lạng Sơn", oldNames: ["Lạng Sơn"] },
    { id: "04", name: "Tỉnh Cao Bằng", oldNames: ["Cao Bằng"] },
    { id: "82", name: "Tỉnh Đồng Tháp", oldNames: ["Đồng Tháp", "Tiền Giang"] },
    { id: "86", name: "Tỉnh Vĩnh Long", oldNames: ["Vĩnh Long", "Bến Tre", "Trà Vinh"] },
    { id: "91", name: "Tỉnh An Giang", oldNames: ["An Giang", "Kiên Giang"] },
    { id: "96", name: "Tỉnh Cà Mau", oldNames: ["Cà Mau", "Bạc Liêu"] }
];

/**
 * Tìm Tỉnh/Thành mới theo tên hoặc ID tỉnh cũ/mới
 */
export const findMergedProvinceByOldName = (oldName = "") => {
    if (!oldName) return null;
    const norm = normalizeVN(oldName);
    return (
        MERGED_PROVINCES.find(
            (mp) =>
                normalizeVN(mp.id) === norm ||
                normalizeVN(mp.name) === norm ||
                mp.oldNames.some((name) => {
                    const n = normalizeVN(name);
                    return n === norm || norm.includes(n) || n.includes(norm);
                })
        ) || null
    );
};

export const buildMergedProvinces = (ghnProvinces = []) => {
    return MERGED_PROVINCES.map((mp) => {
        const matchedGhnProvinces = ghnProvinces.filter((gp) => {
            const gName = normalizeVN(gp.ProvinceName);
            return mp.oldNames.some((oldName) => {
                const oName = normalizeVN(oldName);
                return gName === oName || gName.includes(oName) || oName.includes(gName);
            });
        });

        return {
            id: mp.id,
            code: mp.id,
            name: mp.name,
            ghnProvinces: matchedGhnProvinces,
            ghnProvinceIds: matchedGhnProvinces.map((p) => p.ProvinceID),
        };
    });
};

/**
 * Tạo 2 dòng địa chỉ (Địa chỉ 2 cấp mới và dòng [Cũ] 3 cấp)
 * @param {Object} params
 * @param {string} params.detailAddress Số nhà, tên đường
 * @param {Object} params.ward Thông tin Phường/Xã mới (kèm thông tin sáp nhập & quận/huyện cũ)
 * @param {Object} params.mergedProvince Thông tin Tỉnh/Thành mới
 * @returns {{ newAddress: string, oldAddress: string }}
 */
export const formatTwoTierAddress = ({ detailAddress = "", ward, mergedProvince }) => {
    const detail = (detailAddress || "").trim();
    const wardName = ward?.WardName || ward?.name || "";
    const newProvName =
        mergedProvince?.name ||
        ward?.mergedProvinceName ||
        ward?.newProvinceName ||
        "";

    const oldDistrict = ward?.DistrictName || ward?.districtName || "";
    const oldProv = ward?.ProvinceName || ward?.provinceName || "";
    const mergerDetails = ward?.mergerDetails || "";
    const oldWardName = ward?.OldWardName || wardName;

    // 1. Địa chỉ 2 cấp mới (VD: "454 – 456 đường 30/4, Phường Bình Long, Tỉnh Đồng Nai, Việt Nam")
    const newParts = [detail, wardName, newProvName, "Việt Nam"].filter(Boolean);
    const newAddress = newParts.join(", ");

    // 2. Địa chỉ 3 cấp cũ
    // Nếu Phường/Xã mới được sáp nhập từ nhiều phường/xã cũ, hiển thị rõ Quận/Huyện cũ, Tỉnh cũ kèm các phường/xã cũ đã gộp
    let oldAddress = "";
    if (mergerDetails) {
        const baseOldParts = [detail, oldDistrict, oldProv].filter(Boolean);
        oldAddress = `${baseOldParts.join(", ")} (Gộp từ: ${mergerDetails})`;
    } else {
        const oldParts = [detail, oldWardName, oldDistrict, oldProv].filter(Boolean);
        oldAddress = oldParts.join(", ");
    }

    return {
        newAddress,
        oldAddress,
    };
};
