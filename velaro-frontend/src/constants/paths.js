import { getProductDetailUrl, getComboDetailUrl, getCategoryUrl } from "../utils/slugify";

export const PATHS = {
    PRODUCTS: "/products",
    PRODUCT_DETAIL: (productOrId, name) => getProductDetailUrl(productOrId, name),
    COMBO_DETAIL: (comboOrId, name) => getComboDetailUrl(comboOrId, name),
    CATEGORY: (categoryName) => getCategoryUrl(categoryName),
    ORDER_DETAIL: (id) => `/customer/orders/${id}`,
};
