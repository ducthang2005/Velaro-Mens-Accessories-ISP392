import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import StaffSidebar from "../components/staff/StaffSidebar";
import StaffTopbar from "../components/staff/StaffTopbar";
import StaffBottomNav from "../components/staff/StaffBottomNav";
import { StaffShellProvider, useStaffShell } from "../context/StaffShellContext";

const COLLAPSE_STORAGE_KEY = "velaro_staff_sidebar_collapsed";

function StaffLayoutInner({ children }) {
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
    const { badgeCounts, refreshShellBadges } = useStaffShell();

    useEffect(() => {
        if (hasRequestedBadgesRef.current) return;
        hasRequestedBadgesRef.current = true;
        // StaffDashboard tự fetch và đồng bộ badge khi mount; chỉ fallback nếu mount view khác
        if (location.pathname.toLowerCase().startsWith("/staff")) return;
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
            <StaffSidebar
                collapsed={collapsed}
                onToggleCollapse={handleToggleCollapse}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
                badgeCounts={badgeCounts}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <StaffTopbar onOpenMobileMenu={() => setMobileOpen(true)} />
                <main className="flex-1 w-full max-w-[1600px] mx-auto px-3.5 py-4 pb-24 sm:px-6 lg:px-8 lg:py-6 lg:pb-8">
                    {children || <Outlet />}
                </main>
            </div>

            <StaffBottomNav badgeCounts={badgeCounts} />
        </div>
    );
}

export default function StaffLayout({ children }) {
    return (
        <StaffShellProvider>
            <StaffLayoutInner>{children}</StaffLayoutInner>
        </StaffShellProvider>
    );
}
