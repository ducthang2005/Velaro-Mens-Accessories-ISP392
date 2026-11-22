export const API_ENDPOINTS = {
    // AuthController
    AUTH_LOGIN: "/auth/login",
    AUTH_GOOGLE_LOGIN: "/auth/google",
    AUTH_REGISTER: "/auth/register",
    AUTH_FORGOT_PASSWORD: "/auth/forgot-password",
    AUTH_VERIFY_RESET_OTP: "/auth/verify-reset-otp",
    AUTH_RESET_PASSWORD: "/auth/reset-password",
    AUTH_VERIFY_REGISTER_OTP: "/auth/verify-register-otp",
    AUTH_RESEND_REGISTER_OTP: "/auth/resend-register-otp",
    // AccountController 
    ACCOUNT_PROFILE: "/accounts/profile",
    ACCOUNT_UPLOAD_AVATAR: "/accounts/profile/avatar",
    ACCOUNT_CHANGE_PASSWORD: "/accounts/profile/password",
    ACCOUNT_INIT_CHANGE_PASSWORD: "/accounts/profile/password/init-otp",
    USERS: "/users",

    // ProductController
    PRODUCTS: "/products",
    PRODUCT_AUTOCOMPLETE: "/products/autocomplete",
    PRODUCT_DETAIL: (id) => `/products/${id}`,
    PRODUCT_IMAGES: (productId) => `/products/${productId}/images/detail`,
    PRODUCT_UPLOAD_IMAGE: (productId) => `/products/${productId}/images`,

    PRODUCT_VARIANTS: (productId) => `/products/${productId}/variants`,
    PRODUCT_VARIANT: "/products/variants",
    PRODUCT_VARIANT_DETAIL: (variantId) => `/products/variants/${variantId}`,

    // CartController
    CART: "/cart",
    CART_ITEMS: "/cart/items",
    CART_ADD: "/cart/add",
    CART_UPDATE: "/cart/update",
    CART_REMOVE: "/cart/remove",
    CART_CLEAR: "/cart/clear",

    // CategoryController
    CATEGORIES: "/categories",
    CATEGORY_DETAIL: (id) => `/categories/${id}`,

    // BrandController
    BRANDS: "/brands",
    BRAND_DETAIL: (id) => `/brands/${id}`,
    BRAND_UPLOAD_LOGO: "/brands/upload-logo",

    // Orders
    ORDERS: "/orders",
    ORDER_DETAIL: (id) => `/orders/${id}`,
    ORDER_CREATE: "/orders/create",
    ORDER_CANCEL: (id) => `/orders/${id}/cancel`,

    // Checkout
    CHECKOUT: "/checkout",

    // Payment
    PAYMENT_CREATE: "/payments/vnpay/create",
    PAYMENT_RETRY: "/payments/vnpay/retry",
    PAYMENT_VERIFY: "/payments/vnpay/verify",
    PAYMENT_SUCCESS: "/payments/success",
    PAYMENT_FAILED: "/payments/failed",
    PAYMENT_IPN: "/payments/vnpay/verify",

    // Voucher
    VOUCHER_VALIDATE: "/vouchers/validate",

    // Admin
    ADMIN_USERS: "/admin/users",
    ADMIN_ACCOUNTS: "/admin/accounts",
    ADMIN_ORDERS: "/admin/orders",
    ADMIN_PRODUCTS: "/admin/products",
    ADMIN_SECURITY_LOGS: "/admin/security-logs",
    ADMIN_BACKUPS: "/admin/backups",
    ADMIN_RESTORE_BACKUP: (fileName) => `/admin/backups/restore/${fileName}`,
    ADMIN_DELETE_BACKUP: (fileName) => `/admin/backups/${fileName}`,

    // Inventory
    INVENTORY: "/inventory",
    INVENTORY_ADJUST: (variantId) => `/inventory/${variantId}/adjust`,

    // Manager
    MANAGER_ORDERS: "/orders/manager/all",

    // AI
    AI_RECOMMEND: "/ai/chat",

    // NotificationController
    NOTIFICATIONS: "/notifications",
    NOTIFICATION_UNREAD_COUNT: "/notifications/unread-count",
    NOTIFICATION_MARK_READ: (id) => `/notifications/${id}/read`,
    NOTIFICATION_MARK_ALL_READ: "/notifications/read-all",

    // ReviewController
    REVIEWS: "/reviews",
    REVIEW_CREATE: "/reviews",
    REVIEW_UPDATE: (id) => `/reviews/${id}`,
    REVIEW_DELETE: (id) => `/reviews/${id}`,
    REVIEW_PRODUCT_LIST: (productId) => `/reviews/product/${productId}`,
    REVIEW_MY_PRODUCT: (productId) => `/reviews/product/${productId}/mine`,

    // ShipmentController
    SHIPMENT_SUGGEST_ADDRESS: "/shipment/suggest-address",
    SHIPMENT_VERIFY_ADDRESS: "/shipment/verify-address",
};
