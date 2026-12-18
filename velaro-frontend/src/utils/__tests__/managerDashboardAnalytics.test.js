import { describe, it, expect } from "vitest";
import {
    parseDateValue,
    formatCompactVND,
    computePercentDelta,
    computeDashboardMetrics,
    buildChartSeries,
    buildTopCategories,
    getRecentOrders,
    getLowStockItems,
} from "../managerDashboardAnalytics";

describe("managerDashboardAnalytics", () => {
    it("parses ISO strings and Spring Boot LocalDateTime arrays safely", () => {
        const fromArray = parseDateValue([2026, 12, 16, 14, 30, 0]);
        expect(fromArray).toBeInstanceOf(Date);
        expect(fromArray.getFullYear()).toBe(2026);
        expect(fromArray.getMonth()).toBe(11);
        expect(fromArray.getDate()).toBe(16);

        const fromIso = parseDateValue("2026-12-10T09:15:00");
        expect(fromIso.getFullYear()).toBe(2026);
        expect(fromIso.getMonth()).toBe(11);
        expect(parseDateValue(null)).toBeNull();
    });

    it("formats compact VND labels cleanly for chart axes", () => {
        expect(formatCompactVND(0)).toBe("0");
        expect(formatCompactVND(850000)).toBe("850k");
        expect(formatCompactVND(8000000)).toBe("8 tr");
        expect(formatCompactVND(18500000)).toBe("18.5 tr");
        expect(formatCompactVND(1500000000)).toBe("1.5 tỷ");
    });

    it("computes positive, negative, and zero deltas accurately", () => {
        expect(computePercentDelta(120, 100)).toEqual({
            value: 20,
            text: "+20.0%",
            direction: "up",
        });
        expect(computePercentDelta(80, 100)).toEqual({
            value: -20,
            text: "-20.0%",
            direction: "down",
        });
        expect(computePercentDelta(0, 0)).toEqual({
            value: 0,
            text: "0%",
            direction: "flat",
        });
    });

    it("computes KPI metrics including AOV, backlog counts, and monthly chart series", () => {
        const now = new Date(2026, 11, 16, 12, 0, 0);
        const orders = [
            { orderId: 1, orderCode: "VLR-101", orderStatus: "completed", totalAmount: 2000000, createdAt: [2026, 12, 15, 10, 0, 0] },
            { orderId: 2, orderCode: "VLR-102", orderStatus: "paid", totalAmount: 1000000, createdAt: "2026-12-16T08:00:00" },
            { orderId: 3, orderCode: "VLR-103", orderStatus: "pending", totalAmount: 500000, createdAt: "2026-12-16T09:00:00" },
            { orderId: 4, orderCode: "VLR-104", orderStatus: "cancelled", totalAmount: 900000, createdAt: "2026-12-14T09:00:00" },
            { orderId: 5, orderCode: "VLR-099", orderStatus: "completed", totalAmount: 6000000, createdAt: "2026-11-20T09:00:00" },
            { orderId: 6, orderCode: "VLR-050", orderStatus: "completed", totalAmount: 4000000, createdAt: "2025-12-10T09:00:00" },
        ];
        const returns = [
            { returnId: 1, returnStatus: "pending" },
            { returnId: 2, returnStatus: "refunded" },
        ];
        const inventories = [
            { inventoryId: 1, productName: "Đồng hồ A", quantity: 0 },
            { inventoryId: 2, productName: "Ví da B", quantity: 3 },
            { inventoryId: 3, productName: "Thắt lưng C", quantity: 18 },
        ];
        const users = [{ userId: 1 }, { userId: 2 }, { userId: 3 }];

        const metrics = computeDashboardMetrics({ orders, users, returns, inventories, range: "year", now });
        expect(metrics.totalRevenue).toBe(9000000);
        expect(metrics.validOrders).toBe(3);
        expect(metrics.aov).toBe(3000000);
        expect(metrics.revenueDelta.direction).toBe("down");
        expect(metrics.revenueDelta.text).toBe("-50.0%");
        expect(metrics.pendingOrdersBacklog).toBe(2);
        expect(metrics.pendingReturnsCount).toBe(1);
        expect(metrics.lowStockCount).toBe(2);

        const series = buildChartSeries(orders, "year", now);
        expect(series).toHaveLength(12);
        expect(series[10].revenue).toBe(6000000);
        expect(series[11].revenue).toBe(3000000);
        expect(series[11].ordersCount).toBe(2);
        expect(series[11].previous).toBe(4000000);
    });

    it("builds Top 5 categories + Other summary and sorts recent orders & low stock", () => {
        const products = [
            ...Array.from({ length: 5 }, (_, i) => ({ productId: i + 1, categoryName: "Đồng hồ" })),
            ...Array.from({ length: 4 }, (_, i) => ({ productId: i + 10, categoryName: "Ví da" })),
            ...Array.from({ length: 3 }, (_, i) => ({ productId: i + 20, categoryName: "Thắt lưng" })),
            { productId: 30, categoryName: "Kính mắt" },
            { productId: 31, categoryName: "Nhẫn" },
            { productId: 32, categoryName: "Cà vạt" },
            { productId: 33, categoryName: "Nước hoa" },
        ];

        const cats = buildTopCategories(products, 5);
        expect(cats.totalProducts).toBe(16);
        expect(cats.totalCategories).toBe(7);
        expect(cats.items).toHaveLength(6);
        expect(cats.items[0].name).toBe("Đồng hồ");
        expect(cats.items[5].name).toBe("Danh mục khác (2)");
        expect(cats.items[5].count).toBe(2);

        const low = getLowStockItems([
            { inventoryId: 1, quantity: 4 },
            { inventoryId: 2, quantity: 0 },
            { inventoryId: 3, quantity: 10 },
            { inventoryId: 4, quantity: 2 },
        ]);
        expect(low.map((i) => i.quantity)).toEqual([0, 2, 4]);

        const recent = getRecentOrders([
            { orderId: 1, createdAt: "2026-12-01T10:00:00" },
            { orderId: 2, createdAt: "2026-12-16T10:00:00" },
            { orderId: 3, createdAt: "2026-12-10T10:00:00" },
        ], 2);
        expect(recent.map((o) => o.orderId)).toEqual([2, 3]);
    });
});
