import { useEffect, useMemo, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminTopbar from "../components/admin/AdminTopbar";
import AdminBottomNav from "../components/admin/AdminBottomNav";
import { useInternalAccounts } from "../context/InternalAccountsContext";
import { useSecurityLogs } from "../context/SecurityLogsContext";
import adminService from "../services/adminService";

const COLLAPSE_STORAGE_KEY = "velaro_admin_sidebar_collapsed";

export default function AdminLayout({ children }) {
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem(COLLAPSE_STORAGE_KEY) === "true";
        } catch {
            return false;
        }
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const [emailIssues, setEmailIssues] = useState(0);

    const { accounts, fetchAccounts } = useInternalAccounts();
    const { logs, fetchLogs } = useSecurityLogs();
    const hasPrefetchedRef = useRef(false);

    useEffect(() => {
        if (hasPrefetchedRef.current) return;
        hasPrefetchedRef.current = true;
        if (!accounts?.length) {
            void fetchAccounts();
        }
        if (!logs?.length) {
            void fetchLogs();
        }
        void adminService
            .getSystemOverview()
            .then((overview) => {
                const failed = Number(overview?.emailQueue?.failed || 0);
                const dead = Number(overview?.emailQueue?.dead || 0);
                setEmailIssues(failed + dead);
            })
            .catch(() => {
                // Silent shell badge fallback
            });
    }, [accounts?.length, logs?.length, fetchAccounts, fetchLogs]);

    const badgeCounts = useMemo(
        () => ({
            totalAccounts: Array.isArray(accounts) ? accounts.length : 0,
            failedLogins: Array.isArray(logs)
                ? logs.filter((log) => log?.action === "LOGIN_FAILED").length
                : 0,
            emailIssues,
        }),
        [accounts, logs, emailIssues]
    );

    const handleToggleCollapse = () => {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
            } catch {
                // Ignore storage quota errors
            }
            return next;
        });
    };

    return (
        <div className="min-h-screen bg-primary text-textPrimary flex transition-colors duration-300">
            <AdminSidebar
                collapsed={collapsed}
                onToggleCollapse={handleToggleCollapse}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
                badgeCounts={badgeCounts}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <AdminTopbar onOpenMobileMenu={() => setMobileOpen(true)} />
                <main className="flex-1 w-full max-w-[1600px] mx-auto px-3.5 py-4 pb-24 sm:px-6 lg:px-8 lg:py-6 lg:pb-8">
                    {children || <Outlet />}
                </main>
            </div>

            <AdminBottomNav badgeCounts={badgeCounts} />
        </div>
    );
}
