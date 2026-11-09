/**
 * Tiện ích tạo và giải mã URL chuẩn SEO (Slug-Friendly URL) cho Velaro
 */

export function slugify(str = "") {
    if (!str) return "";
    return String(str)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Xóa dấu tiếng Việt
        .replace(/đ/g, "d")
        .replace(/Đ/g, "d")
        .replace(/[^a-z0-9\s-]/g, "") // Xóa ký tự đặc biệt
        .trim()
        .replace(/\s+/g, "-") // Thay khoảng trắng bằng gạch ngang
        .replace(/-+/g, "-"); // Tránh lặp nhiều dấu gạch ngang
}

/**
 * Trả về URL chi tiết sản phẩm chuẩn SEO (kèm slug và ID)
 * @param {Object|number|string} productOrId Đối tượng sản phẩm hoặc ID
 * @param {string} [name] Tên sản phẩm (nếu truyền ID ở tham số 1)
 * @returns {string} Ví dụ: "/products/that-lung-velaro-a1-autolock-72"
 */
export function getProductDetailUrl(productOrId, name = "") {
    if (!productOrId) return "/products";

    let id = "";
    let prodName = name;

    if (typeof productOrId === "object") {
        id = productOrId.productId || productOrId.id || "";
        prodName = productOrId.productName || productOrId.name || name;
    } else {
        id = productOrId;
    }

    const slug = slugify(prodName);
    return slug && id ? `/products/${slug}-${id}` : `/products/${id}`;
}

/**
 * Trả về URL chi tiết combo chuẩn SEO (kèm slug và ID)
 * @param {Object|number|string} comboOrId Đối tượng combo hoặc ID
 * @param {string} [name] Tên combo
 * @returns {string} Ví dụ: "/combo/combo-velaro-nang-dong-tre-trung-1"
 */
export function getComboDetailUrl(comboOrId, name = "") {
    if (!comboOrId) return "/combos";

    let id = "";
    let comboName = name;

    if (typeof comboOrId === "object") {
        id = comboOrId.comboId || comboOrId.id || "";
        comboName = comboOrId.comboName || comboOrId.name || name;
    } else {
        id = comboOrId;
    }

    const slug = slugify(comboName);
    return slug && id ? `/combo/${slug}-${id}` : `/combo/${id}`;
}

/**
 * Trả về URL danh mục sản phẩm chuẩn Query Param
 * @param {string} categoryName Tên danh mục (VD: "Thắt lưng")
 * @returns {string} Ví dụ: "/products?category=that-lung"
 */
export function getCategoryUrl(categoryName = "") {
    if (!categoryName) return "/products";
    const slug = slugify(categoryName);
    return slug ? `/products?category=${slug}` : "/products";
}

/**
 * Tách lấy ID số từ chuỗi slug URL hoặc ID thuần
 * Ví dụ:
 * - "that-lung-velaro-a1-autolock-72" -> "72"
 * - "combo-velaro-nang-dong-tre-trung-1" -> "1"
 * - "72" -> "72"
 */
export function extractIdFromSlug(slugOrId = "") {
    if (!slugOrId) return null;
    const str = String(slugOrId).trim();
    const match = str.match(/-(\d+)$/);
    if (match) return match[1];
    if (/^\d+$/.test(str)) return str;
    return str;
}

