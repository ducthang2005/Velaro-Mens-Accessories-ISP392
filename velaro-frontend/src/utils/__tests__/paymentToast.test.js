import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    getPaymentToastId,
    markRecentPaymentToast,
    shouldSuppressSsePaymentToast,
} from "../paymentToast";

describe("paymentToast", () => {
    beforeEach(() => {
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("suppresses SSE payment toast while on payment return or bank transfer page", () => {
        const notif = {
            category: "PAYMENT",
            type: "PAYMENT_SUCCESS",
            referenceId: "VLR-261211-1234",
        };

        expect(shouldSuppressSsePaymentToast(notif, "/customer/payments/return")).toBe(true);
        expect(shouldSuppressSsePaymentToast(notif, "/customer/checkout/bank_transfer/VLR-261211-DB6A")).toBe(true);
        expect(shouldSuppressSsePaymentToast(notif, "/customer/checkout/bank-transfer/VLR-261211-1234")).toBe(true);
    });

    it("suppresses duplicate payment toast right after redirecting to orders", () => {
        const notif = {
            category: "PAYMENT",
            type: "PAYMENT_SUCCESS",
            referenceId: "VLR-261211-1234",
        };

        expect(shouldSuppressSsePaymentToast(notif, "/customer/orders")).toBe(false);
        markRecentPaymentToast("VLR-261211-1234");
        expect(shouldSuppressSsePaymentToast(notif, "/customer/orders")).toBe(true);
        expect(getPaymentToastId("VLR-261211-1234")).toBe("payment-result-VLR-261211-1234");
    });

    it("never suppresses non-payment notifications", () => {
        markRecentPaymentToast("VLR-261211-1234");
        const orderNotif = {
            category: "SHIPPING",
            type: "SHIPPING_UPDATE",
            referenceId: "VLR-261211-1234",
        };

        expect(shouldSuppressSsePaymentToast(orderNotif, "/customer/payments/return")).toBe(false);
    });
});
