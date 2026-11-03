export const ROUTES = {
    // Public
    HOME: "/",
    CART: "/cart",

    // Product
    PRODUCTS: "/products",
    PRODUCT_DETAIL: "/products/:id",
    COMBOS: "/combos",

    // Auth
    LOGIN: "/login",
    REGISTER: "/register",

    // Customer
    CUSTOMER_PROFILE: "/customer/profile",
    CHECKOUT: "/customer/checkout",
    ORDERS: "/customer/orders",
    ORDER_DETAIL: "/customer/orders/:id",
    PAYMENT_RETURN: "/customer/payments/return",
    MOMO_CHECKOUT: "/customer/payments/momo-checkout/:orderCode",

    // Admin
    ADMIN: "/admin/*",
    ADMIN_DASHBOARD: "dashboard",
    ADMIN_ACCOUNTS: "accounts",
    ADMIN_SECURITY_LOGS: "security-logs",

    // Manager
    MANAGER_DASHBOARD: "/manager/dashboard",
    MANAGER_PRODUCTS: "/manager/products",
    MANAGER_BRANDS: "/manager/brands",
    MANAGER_CUSTOMERS: "/manager/customers",
    MANAGER_CATEGORIES: "/manager/categories",
    MANAGER_ORDERS: "/manager/orders",
    MANAGER_VOUCHERS: "/manager/vouchers",

    // Staff
    STAFF_DASHBOARD: "/staff/dashboard",
};
