import { describe, expect, it } from "vitest";
import {
    computeOrderTabCounts,
    computeStaffShiftMetrics,
    filterStaffOrders,
    filterStaffReturns,
    filterStaffTickets,
    getOrderPrimaryQuickAction,
    isOrderReadyToConfirm,
    isOrderReadyToPushGhn,
} from "../staffDashboardHelpers";

describe("staffDashboardHelpers", () => {
    const sampleOrders = [
        {
            orderId: 1,
            orderCode: "VLR-001",
            orderStatus: "pending",
            paymentMethod: "COD",
            customerName: "Nguyen Van A",
            customerPhone: "0901112223",
            totalAmount: 500000,
            createdAt: "2026-12-16T09:00:00",
            items: [{ productName: "Thắt lưng da" }],
        },
        {
            orderId: 2,
            orderCode: "VLR-002",
            orderStatus: "paid",
            paymentMethod: "SePay",
            customerName: "Tran Van B",
            customerPhone: "0909888777",
            totalAmount: 1200000,
            createdAt: "2026-12-16T10:00:00",
            items: [{ productName: "Đồng hồ cơ" }],
        },
        {
            orderId: 3,
            orderCode: "VLR-003",
            orderStatus: "confirmed",
            paymentMethod: "VNPAY",
            customerName: "Le Van C",
            customerPhone: "0912345678",
            trackingCode: null,
            totalAmount: 850000,
            createdAt: "2026-12-15T15:00:00",
            items: [{ productName: "Ví da" }],
        },
        {
            orderId: 4,
            orderCode: "VLR-004",
            orderStatus: "shipping",
            paymentMethod: "VNPAY",
            trackingCode: "GHN999",
            customerName: "Pham D",
            totalAmount: 450000,
            createdAt: "2026-12-10T08:00:00",
            items: [],
        },
    ];

    const sampleTickets = [
        { ticketId: 10, status: "OPEN", title: "Hỏi size nhẫn", customerName: "An", lastStaffName: null, guestTicket: false },
        { ticketId: 11, status: "IN_PROGRESS", title: "Tư vấn ví", customerName: "Binh", lastStaffName: "Thang", guestTicket: true },
        { ticketId: 12, status: "CLOSED", title: "Đã xong", customerName: "Cuong", lastStaffName: "Thang", guestTicket: false },
    ];

    const sampleReturns = [
        { returnId: 100, orderCode: "VLR-004", returnStatus: "pending", reason: "Lỗi khóa" },
        { returnId: 101, orderCode: "VLR-000", returnStatus: "refunded", reason: "Đổi size" },
    ];

    it("detects 1-click quick action eligibility accurately", () => {
        expect(isOrderReadyToConfirm(sampleOrders[0])).toBe(true);
        expect(isOrderReadyToConfirm(sampleOrders[1])).toBe(true);
        expect(isOrderReadyToConfirm(sampleOrders[2])).toBe(false);

        expect(isOrderReadyToPushGhn(sampleOrders[2])).toBe(true);
        expect(isOrderReadyToPushGhn({ orderStatus: "confirmed", trackingCode: "GHN123" })).toBe(false);

        expect(getOrderPrimaryQuickAction(sampleOrders[0])).toEqual({
            type: "confirm",
            label: "Xác nhận",
            targetStatus: "confirmed",
        });
        expect(getOrderPrimaryQuickAction(sampleOrders[2])).toEqual({
            type: "ghn",
            label: "Đẩy GHN",
        });
        expect(getOrderPrimaryQuickAction(sampleOrders[3])).toBeNull();
    });

    it("computes shift metrics and order tab counts accurately", () => {
        const metrics = computeStaffShiftMetrics({
            orders: sampleOrders,
            tickets: sampleTickets,
            returns: sampleReturns,
        });

        expect(metrics.totalOrders).toBe(4);
        expect(metrics.pendingConfirmCount).toBe(2);
        expect(metrics.readyForGhnCount).toBe(1);
        expect(metrics.shippingCount).toBe(1);
        expect(metrics.openTicketsCount).toBe(1);
        expect(metrics.pendingReturnsCount).toBe(1);
        expect(metrics.ordersTodoCount).toBe(3);
        expect(metrics.urgentOrders.map((o) => o.orderId)).toEqual([2, 1, 3]);
        expect(metrics.unassignedTickets.map((t) => t.ticketId)).toEqual([10]);

        const counts = computeOrderTabCounts(sampleOrders);
        expect(counts).toEqual({
            all: 4,
            pending: 1,
            paid: 1,
            ready_ghn: 1,
            shipping: 1,
            delivered: 0,
            cancelled: 0,
        });
    });

    it("filters orders by ready_ghn, pending_confirm, searchQuery, payment, and date preset", () => {
        const now = new Date("2026-12-16T18:00:00");

        expect(filterStaffOrders(sampleOrders, { statusFilter: "ready_ghn" }, now).map((o) => o.orderId)).toEqual([3]);
        expect(filterStaffOrders(sampleOrders, { statusFilter: "pending_confirm" }, now).map((o) => o.orderId)).toEqual([2, 1]);
        expect(filterStaffOrders(sampleOrders, { searchQuery: "0909888777" }, now).map((o) => o.orderId)).toEqual([2]);
        expect(filterStaffOrders(sampleOrders, { paymentFilter: "sepay" }, now).map((o) => o.orderId)).toEqual([2]);
        expect(filterStaffOrders(sampleOrders, { datePreset: "today" }, now).map((o) => o.orderId)).toEqual([2, 1]);
    });

    it("filters tickets and returns cleanly", () => {
        expect(filterStaffTickets(sampleTickets, { filter: "guest" }).map((t) => t.ticketId)).toEqual([11]);
        expect(filterStaffTickets(sampleTickets, { searchQuery: "nhẫn" }).map((t) => t.ticketId)).toEqual([10]);

        expect(filterStaffReturns(sampleReturns, { statusFilter: "pending" }).map((r) => r.returnId)).toEqual([100]);
        expect(filterStaffReturns(sampleReturns, { searchQuery: "khóa" }).map((r) => r.returnId)).toEqual([100]);
    });
});
