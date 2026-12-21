import {
    Headset,
    LayoutDashboard,
    RotateCcw,
    ShoppingCart,
} from "lucide-react";
import { ROUTES } from "./routes";

export const STAFF_NAV_ITEMS = [
    {
        id: "dashboard",
        label: "Tổng quan ca làm",
        shortLabel: "Tổng quan",
        breadcrumb: "Tổng quan ca làm",
        icon: LayoutDashboard,
        path: ROUTES.STAFF_DASHBOARD,
    },
    {
        id: "orders",
        label: "Đơn hàng",
        shortLabel: "Đơn hàng",
        breadcrumb: "Xử lý Đơn hàng",
        icon: ShoppingCart,
        path: ROUTES.STAFF_ORDERS,
        badgeKey: "ordersTodo",
        badgeTone: "amber",
    },
    {
        id: "support",
        label: "Hỗ trợ khách hàng",
        shortLabel: "Hỗ trợ",
        breadcrumb: "Hỗ trợ Khách hàng",
        icon: Headset,
        path: ROUTES.STAFF_SUPPORT,
        badgeKey: "openTickets",
        badgeTone: "rose",
    },
    {
        id: "returns",
        label: "Đổi / Trả hàng",
        shortLabel: "Trả hàng",
        breadcrumb: "Đổi & Trả hàng",
        icon: RotateCcw,
        path: ROUTES.STAFF_RETURNS,
        badgeKey: "pendingReturns",
        badgeTone: "rose",
    },
];

export function getStaffNavByPath(pathname = "") {
    const normalized = pathname.toLowerCase();
    const matched = STAFF_NAV_ITEMS.find((item) =>
        normalized.startsWith(item.path.toLowerCase())
    );
    return matched || STAFF_NAV_ITEMS[0];
}
