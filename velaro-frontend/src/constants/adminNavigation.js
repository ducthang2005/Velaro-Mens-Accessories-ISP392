import {
    LayoutDashboard,
    MailCheck,
    Settings,
    ShieldCheck,
    Users,
} from "lucide-react";
import { ROUTES } from "./routes";

export const ADMIN_NAV_GROUPS = [
    {
        id: "monitoring",
        title: "Giám sát hệ thống",
        items: [
            {
                id: "dashboard",
                label: "Tổng quan hệ thống",
                shortLabel: "Tổng quan",
                breadcrumb: "Tổng quan hệ thống",
                icon: LayoutDashboard,
                path: ROUTES.ADMIN_DASHBOARD,
            },
            {
                id: "system-jobs",
                label: "Quản lý Email",
                shortLabel: "Email",
                breadcrumb: "Quản lý Email hệ thống",
                icon: MailCheck,
                path: ROUTES.ADMIN_SYSTEM_JOBS,
                badgeKey: "emailIssues",
                badgeTone: "rose",
            },
        ],
    },
    {
        id: "governance",
        title: "Quản trị & Cấu hình",
        items: [
            {
                id: "accounts",
                label: "Quản lý Tài khoản",
                shortLabel: "Tài khoản",
                breadcrumb: "Quản lý Tài khoản",
                icon: Users,
                path: ROUTES.ADMIN_ACCOUNTS,
                badgeKey: "totalAccounts",
                badgeTone: "amber",
            },
            {
                id: "security-logs",
                label: "Nhật ký bảo mật",
                shortLabel: "Nhật ký",
                breadcrumb: "Nhật ký bảo mật",
                icon: ShieldCheck,
                path: ROUTES.ADMIN_SECURITY_LOGS,
                badgeKey: "failedLogins",
                badgeTone: "rose",
            },
            {
                id: "settings",
                label: "Cấu hình nền tảng",
                shortLabel: "Cấu hình",
                breadcrumb: "Cấu hình nền tảng",
                icon: Settings,
                path: ROUTES.ADMIN_SETTINGS,
            },
        ],
    },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

export const ADMIN_BOTTOM_NAV_ITEMS = ADMIN_NAV_ITEMS.filter((item) =>
    ["dashboard", "accounts", "security-logs", "settings"].includes(item.id)
);

export function getAdminNavByPath(pathname = "") {
    const normalized = pathname.toLowerCase();
    const matched = ADMIN_NAV_ITEMS.find((item) =>
        normalized.startsWith(item.path.toLowerCase())
    );
    return matched || ADMIN_NAV_ITEMS[0];
}
