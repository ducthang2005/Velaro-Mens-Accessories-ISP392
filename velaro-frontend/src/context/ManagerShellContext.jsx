import { createContext, useCallback, useContext, useState } from "react";
import orderService from "../services/orderService";
import inventoryService from "../services/inventoryService";
import returnService from "../services/returnService";
import { PENDING_ORDER_STATUSES } from "../utils/managerDashboardAnalytics";

const ManagerShellContext = createContext({
    badgeCounts: {
        pendingOrders: 0,
        pendingReturns: 0,
        lowStockCount: 0,
    },
    setBadgeCounts: () => {},
    refreshShellBadges: async () => {},
});

export function ManagerShellProvider({ children }) {
    const [badgeCounts, setBadgeCountsState] = useState({
        pendingOrders: 0,
        pendingReturns: 0,
        lowStockCount: 0,
    });

    const setBadgeCounts = useCallback((nextCounts) => {
        setBadgeCountsState((prev) => ({
            ...prev,
            ...nextCounts,
        }));
    }, []);

    const refreshShellBadges = useCallback(async () => {
        const [ordersRes, returnsRes, inventoriesRes] = await Promise.allSettled([
            orderService.getAllManager(),
            returnService.getAllStaffReturns(),
            inventoryService.getAllInventories(),
        ]);

        setBadgeCountsState((prev) => {
            const next = { ...prev };
            if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)) {
                next.pendingOrders = ordersRes.value.filter((o) =>
                    PENDING_ORDER_STATUSES.includes(String(o?.orderStatus || "").toLowerCase())
                ).length;
            }
            if (returnsRes.status === "fulfilled" && Array.isArray(returnsRes.value)) {
                next.pendingReturns = returnsRes.value.filter((r) =>
                    ["pending", "approved", "received"].includes(String(r?.returnStatus || "").toLowerCase())
                ).length;
            }
            if (inventoriesRes.status === "fulfilled" && Array.isArray(inventoriesRes.value)) {
                next.lowStockCount = inventoriesRes.value.filter(
                    (inv) => Number(inv?.quantity ?? 0) <= 5
                ).length;
            }
            return next;
        });
    }, []);

    return (
        <ManagerShellContext.Provider value={{ badgeCounts, setBadgeCounts, refreshShellBadges }}>
            {children}
        </ManagerShellContext.Provider>
    );
}

export function useManagerShell() {
    return useContext(ManagerShellContext);
}
