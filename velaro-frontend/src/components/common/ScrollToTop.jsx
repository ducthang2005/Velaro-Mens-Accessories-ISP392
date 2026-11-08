import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
    const { pathname } = useLocation();
    const prevPathRef = useRef(pathname);

    useEffect(() => {
        const prev = prevPathRef.current || "";
        const isInternalManagerNav = prev.startsWith("/manager") && pathname.startsWith("/manager");
        const isInternalStaffNav = prev.startsWith("/staff") && pathname.startsWith("/staff");

        prevPathRef.current = pathname;

        // Giữ nguyên vị trí cuộn khi chuyển đổi qua lại giữa các menu nội bộ trong Dashboard Manager / Staff
        if (isInternalManagerNav || isInternalStaffNav) {
            return;
        }

        window.scrollTo(0, 0);
    }, [pathname]);

    return null;
}
