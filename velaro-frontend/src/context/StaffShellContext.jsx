import { createContext, useCallback, useContext, useState } from "react";
import orderService from "../services/orderService";
import returnService from "../services/returnService";
import supportService from "../services/supportService";
import {
    isOrderReadyToConfirm,
    isOrderReadyToPushGhn,
} from "../utils/staffDashboardHelpers";

const StaffShellContext = createContext({
    badgeCounts: {
        ordersTodo: 0,
        openTickets: 0,
        pendingReturns: 0,
    },
    setBadgeCounts: () => {},
    refreshShellBadges: async () => {},
});

export function StaffShellProvider({ children }) {
    const [badgeCounts, setBadgeCountsState] = useState({
        ordersTodo: 0,
        openTickets: 0,
        pendingReturns: 0,
    });

    const setBadgeCounts = useCallback((nextCounts) => {
        setBadgeCountsState((prev) => ({
            ...prev,
            ...nextCounts,
        }));
    }, []);

    const refreshShellBadges = useCallback(async () => {
        const [ordersRes, ticketsRes, returnsRes] = await Promise.allSettled([
            orderService.getAllManager(),
            supportService.getAllTickets(),
            returnService.getStaffReturns("all"),
        ]);

        setBadgeCountsState((prev) => {
            const next = { ...prev };
            if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)) {
                next.ordersTodo = ordersRes.value.filter(
                    (o) => isOrderReadyToConfirm(o) || isOrderReadyToPushGhn(o)
                ).length;
            }
            if (ticketsRes.status === "fulfilled" && Array.isArray(ticketsRes.value)) {
                next.openTickets = ticketsRes.value.filter((t) => t?.status === "OPEN").length;
            }
            if (returnsRes.status === "fulfilled" && Array.isArray(returnsRes.value)) {
                next.pendingReturns = returnsRes.value.filter(
                    (r) => String(r?.returnStatus || "").toLowerCase() === "pending"
                ).length;
            }
            return next;
        });
    }, []);

    return (
        <StaffShellContext.Provider
            value={{ badgeCounts, setBadgeCounts, refreshShellBadges }}
        >
            {children}
        </StaffShellContext.Provider>
    );
}

export function useStaffShell() {
    return useContext(StaffShellContext);
}
