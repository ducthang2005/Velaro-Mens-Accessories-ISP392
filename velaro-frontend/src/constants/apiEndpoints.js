export const API_ENDPOINTS = {
    // AuthController
    AUTH_LOGIN: "/auth/login",
    AUTH_REGISTER: "/auth/register",
    AUTH_VERIFY_REGISTER_OTP: "/auth/verify-register-otp",
    AUTH_RESEND_REGISTER_OTP: "/auth/resend-register-otp",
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

    //Brand
    BRANDS: "/brands",

    // Checkout
    CHECKOUT: "/checkout",

    // Payment
    PAYMENT_CREATE: "/payments/momo/create",
    PAYMENT_RETRY: "/payments/momo/retry",
    PAYMENT_VERIFY: "/payments/momo/verify",
    PAYMENT_SUCCESS: "/payments/success",
    PAYMENT_FAILED: "/payments/failed",



    // Voucher
    VOUCHER_VALIDATE: "/vouchers/validate",

    // Admin
    ADMIN_USERS: "/admin/users",
    ADMIN_ACCOUNTS: "/admin/accounts",
    ADMIN_ORDERS: "/admin/orders",
    ADMIN_PRODUCTS: "/admin/products",
    // Merged from stash
    USERS: "/users",
    PRODUCT_VARIANTS: "/products/variants",


    // AI
    AI_RECOMMEND: "/api/ai/chat",
};
