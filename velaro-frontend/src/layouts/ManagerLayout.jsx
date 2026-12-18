import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ManagerSidebar from "../components/manager/ManagerSidebar";
import ManagerTopbar from "../components/manager/ManagerTopbar";
import { ManagerShellProvider, useManagerShell } from "../context/ManagerShellContext";

const COLLAPSE_STORAGE_KEY = "velaro_manager_sidebar_collapsed";

function ManagerLayoutInner({ children }) {
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem(COLLAPSE_STORAGE_KEY) === "true";
        } catch {
            return false;
        }
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const hasRequestedBadgesRef = useRef(false);
    const { badgeCounts, refreshShellBadges } = useManagerShell();

    useEffect(() => {
        if (hasRequestedBadgesRef.current) return;
        hasRequestedBadgesRef.current = true;

        const path = location.pathname.toLowerCase().replace(/\/+$/, "");
        if (path === "/manager" || path === "/manager/dashboard") {
            return;
        }
        void refreshShellBadges();
    }, [location.pathname, refreshShellBadges]);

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
            <ManagerSidebar
                collapsed={collapsed}
                onToggleCollapse={handleToggleCollapse}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
                badgeCounts={badgeCounts}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <ManagerTopbar onOpenMobileMenu={() => setMobileOpen(true)} />
                <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
                    {children || <Outlet />}
                </main>
            </div>
        </div>
    );
}

export default function ManagerLayout({ children }) {
    return (
        <ManagerShellProvider>
            <ManagerLayoutInner>{children}</ManagerLayoutInner>
        </ManagerShellProvider>
    );
}
