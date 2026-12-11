import { toast } from "react-toastify";

const RECENT_PAYMENT_TOAST_KEY = "velaro_recent_payment_toast";
const SUPPRESS_TTL_MS = 15000;

export const getPaymentToastId = (orderCode) =>
    orderCode ? `payment-result-${String(orderCode).trim()}` : undefined;

export const markRecentPaymentToast = (orderCode) => {
    if (!orderCode) return;
    try {
        sessionStorage.setItem(
            RECENT_PAYMENT_TOAST_KEY,
            JSON.stringify({ orderCode: String(orderCode).trim(), at: Date.now() })
        );
    } catch {
        // Ignore storage errors (e.g. private browsing)
    }
};

const isRecentOrderToast = (orderCode) => {
    if (!orderCode) return false;
    try {
        const raw = sessionStorage.getItem(RECENT_PAYMENT_TOAST_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (!parsed || parsed.orderCode !== String(orderCode).trim()) return false;
        return Date.now() - Number(parsed.at || 0) < SUPPRESS_TTL_MS;
    } catch {
        return false;
    }
};

export const shouldSuppressSsePaymentToast = (notification, pathname = "") => {
    if (!notification) return false;

    const category = String(notification.category || "").toUpperCase();
    const type = String(notification.type || "").toUpperCase();
    const isPaymentNotification =
        category === "PAYMENT" || type === "PAYMENT_SUCCESS" || type === "PAYMENT_FAILED";

    if (!isPaymentNotification) {
        return false;
    }

    if (
        pathname.startsWith("/customer/payments/return")
        || pathname.startsWith("/customer/checkout/bank_transfer")
        || pathname.startsWith("/customer/checkout/bank-transfer")
    ) {
        return true;
    }

    const orderRef = notification.referenceId;
    if (!orderRef) return false;

    const toastId = getPaymentToastId(orderRef);
    if (toastId && toast.isActive(toastId)) {
        return true;
    }

    return isRecentOrderToast(orderRef);
};
