export const ROUTES = {
    // Public
    HOME: "/",
    CART: "/cart",

    // Policy & Discovery
    RETURN_POLICY: "/policy/returns",
    SHOPPING_GUIDE: "/policy/guide",
    TERMS_OF_SERVICE: "/policy/terms",

    // Product
    PRODUCTS: "/products",
    PRODUCT_DETAIL: "/products/:id",
    COMBOS: "/combos",

    // Auth
    LOGIN: "/login",
    REGISTER: "/register",

    // Customer
    CUSTOMER_PROFILE: "/customer/profile",
    CUSTOMER_VOUCHERS: "/customer/vouchers",
    CHECKOUT: "/customer/checkout",
    ORDERS: "/customer/orders",
    ORDER_DETAIL: "/customer/orders/:id",
    PAYMENT_RETURN: "/customer/payments/return",
    CUSTOMER_SUPPORT: "/customer/support",

    // Admin
    ADMIN: "/admin/*",
    ADMIN_DASHBOARD: "/admin/dashboard",
    ADMIN_ACCOUNTS: "/admin/accounts",
    ADMIN_SECURITY_LOGS: "/admin/security-logs",
    ADMIN_SYSTEM_JOBS: "/admin/system-jobs",
    ADMIN_SETTINGS: "/admin/settings",

    // Manager
    MANAGER_DASHBOARD: "/manager/dashboard",
    MANAGER_PRODUCTS: "/manager/products",
    MANAGER_BRANDS: "/manager/brands",
    MANAGER_CUSTOMERS: "/manager/customers",
    MANAGER_CATEGORIES: "/manager/categories",
    MANAGER_COMBOS: "/manager/combos",
    MANAGER_ORDERS: "/manager/orders",
    MANAGER_RETURNS: "/manager/returns",
    MANAGER_SHIPMENTS: "/manager/shipments",
    MANAGER_VOUCHERS: "/manager/vouchers",
    MANAGER_INVENTORY: "/manager/inventory",
    MANAGER_CAMPAIGNS: "/manager/campaigns",

    // Staff
    STAFF_DASHBOARD: "/staff/dashboard",
    STAFF_ORDERS: "/staff/orders",
    STAFF_SUPPORT: "/staff/support",
    STAFF_RETURNS: "/staff/returns",
};
