export const API_ENDPOINTS = {
<<<<<<< Updated upstream

    // AuthController
    AUTH_LOGIN: "/auth/login",
    AUTH_REGISTER: "/auth/register",

    // AccountController 
    ACCOUNT_PROFILE: "/accounts/profile",
    ACCOUNT_UPLOAD_AVATAR: "/accounts/profile/avatar",
    ACCOUNT_CHANGE_PASSWORD: "/accounts/profile/password",

    // ProductController
    PRODUCTS: "/products",
    PRODUCT_DETAIL: (id) => `/products/${id}`,

    // CartController
    CART: "/cart",
    CART_ADD: "/cart/add",
    CART_UPDATE: "/cart/update",
    CART_REMOVE: "/cart/remove",
    CART_CLEAR: "/cart/clear",

    // Orders
    ORDERS: "/orders",
    ORDER_DETAIL: (id) => `/orders/${id}`,
    ORDER_CREATE: "/orders/create",
    ORDER_CANCEL: (id) => `/orders/${id}/cancel`,

    // Checkout
    CHECKOUT: "/checkout",

    // Payment
    PAYMENT_CREATE: "/payments/create",
    PAYMENT_VERIFY: "/payments/verify",
    PAYMENT_SUCCESS: "/payments/success",
    PAYMENT_FAILED: "/payments/failed",

    // Voucher
    VOUCHER_VALIDATE: "/vouchers/validate",

    // Admin
    ADMIN_USERS: "/admin/users",
    ADMIN_ORDERS: "/admin/orders",
    ADMIN_PRODUCTS: "/admin/products",
};
=======
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    USERS: "/users",
    // Dashboard summary (thêm sau khi có API)
    // DASHBOARD_SUMMARY: "/dashboard/summary",
    PRODUCTS: "/products",
    PRODUCT_VARIANTS: "/products/variants",
    //   // Orders (thêm sau khi có API)
// ORDERS: "/orders",
};

>>>>>>> Stashed changes
