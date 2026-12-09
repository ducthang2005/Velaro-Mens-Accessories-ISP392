import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Bell, CheckCheck, ExternalLink, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";
import { useAuth } from "../../context/AuthContext";

const CATEGORY_TABS = [
    { key: "ALL", label: "Tất cả" },
    { key: "ORDER", label: "Đơn hàng" },
    { key: "PAYMENT", label: "Thanh toán" },
    { key: "SHIPPING", label: "Vận chuyển" },
    { key: "PROMOTION", label: "Ưu đãi" },
    { key: "SUPPORT", label: "Hỗ trợ" },
];

const CATEGORY_LABELS = {
    ORDER: "Đơn hàng",
    PAYMENT: "Thanh toán",
    SHIPPING: "Vận chuyển",
    RETURN: "Đổi trả",
    SUPPORT: "Hỗ trợ",
    PROMOTION: "Ưu đãi",
    SYSTEM: "Hệ thống",
};

const inferCategory = (n) => {
    const rawCat = (n?.category || "").toUpperCase();
    if (rawCat && rawCat !== "SYSTEM") {
        return rawCat;
    }
    const type = (n?.type || "").toUpperCase();
    if (type.includes("SUPPORT")) return "SUPPORT";
    if (type.includes("PAYMENT")) return "PAYMENT";
    if (type.includes("SHIPPING") || type.includes("DELIVERY") || type === "DELIVERED") return "SHIPPING";
    if (type.includes("RETURN")) return "RETURN";
    if (type.includes("PROMO") || type.includes("VOUCHER") || type.includes("CAMPAIGN")) return "PROMOTION";
    if (type.includes("ORDER")) return "ORDER";

    const text = `${n?.title || ""} ${n?.message || ""}`.toLowerCase();
    if (text.includes("phản hồi") || text.includes("hỗ trợ") || text.includes("ticket")) return "SUPPORT";
    if (text.includes("vlr-") || text.includes("đơn hàng")) return "ORDER";
    return rawCat || "SYSTEM";
};

export default function NotificationBell() {
    const {
        notifications,
        unreadCount,
        loading,
        activeCategory,
        sseConnected,
        fetchNotifications,
        changeCategory,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        deleteReadNotifications,
    } = useNotifications();
    const { user } = useAuth();

    const [open, setOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleDropdown = async () => {
        const next = !open;
        setOpen(next);
        if (next) {
            await fetchNotifications(activeCategory, 0, 15);
        }
    };

    const extractOrderCode = (n) => {
        if (n?.referenceType === "ORDER" && n?.referenceId) return n.referenceId;
        const match = (n?.message || "").match(/VLR-[A-Z0-9-]+/);
        return match ? match[0] : null;
    };

    const resolveTargetAction = (n) => {
        if (!n) return null;
        const role = (user?.role || "").toLowerCase();
        const isStaffSide = role === "staff" || role === "manager" || role === "admin";
        const type = (n.type || "").toUpperCase();
        const category = inferCategory(n);
        const orderCode = extractOrderCode(n);

        // 1. Support tickets (cũ & mới) -> mở thẳng đoạn chat ticket
        if (category === "SUPPORT" || type.includes("SUPPORT")) {
            const params = new URLSearchParams();
            if (n.referenceType === "TICKET" && n.referenceId) {
                params.set("ticketId", n.referenceId);
            } else {
                const titleMatch = (n.message || "").match(/"([^"]+)"/);
                if (titleMatch && titleMatch[1]) {
                    params.set("ticketTitle", titleMatch[1]);
                }
            }
            const qs = params.toString() ? `?${params.toString()}` : "";
            const baseSupportPath = isStaffSide ? "/staff/support" : "/customer/support";
            const url = n.actionUrl
                ? (isStaffSide && n.actionUrl.startsWith("/customer/support") ? `/staff/support${qs}` : n.actionUrl)
                : `${baseSupportPath}${qs}`;

            return { url, label: "Xem đoạn chat hỗ trợ" };
        }

        // 2. Return / Refund
        if (category === "RETURN" || type.includes("RETURN")) {
            if (role === "manager" || role === "admin") {
                return { url: "/manager/returns", label: "Xem yêu cầu trả hàng" };
            }
            if (role === "staff") {
                return { url: "/staff/returns", label: "Xem yêu cầu trả hàng" };
            }
            return {
                url: n.actionUrl || (orderCode ? `/customer/orders/${orderCode}` : "/customer/orders"),
                label: "Xem chi tiết hoàn tiền",
            };
        }

        // 3. Promotion / Birthday Voucher / Campaign
        if (category === "PROMOTION" || type === "PROMOTION" || type === "BIRTHDAY_VOUCHER" || type === "CAMPAIGN_BROADCAST") {
            const defaultPromoUrl = type === "BIRTHDAY_VOUCHER" ? "/customer/vouchers" : "/products";
            return {
                url: n.actionUrl || defaultPromoUrl,
                label: type === "BIRTHDAY_VOUCHER" ? "Xem kho voucher" : "Khám phá ưu đãi",
            };
        }

        // 4. Orders / Payments / Shipping
        if (category === "ORDER" || category === "PAYMENT" || category === "SHIPPING" || orderCode) {
            if (role === "manager" || role === "admin") {
                return { url: "/manager/orders", label: "Xem quản lý đơn hàng" };
            }
            if (role === "staff") {
                return { url: "/staff/orders", label: "Xem đơn hàng" };
            }
            return {
                url: n.actionUrl || (orderCode ? `/customer/orders/${orderCode}` : "/customer/orders"),
                label: "Xem chi tiết đơn hàng",
            };
        }

        // 5. Fallback for any explicit actionUrl
        if (n.actionUrl) {
            return { url: n.actionUrl, label: "Xem trang liên quan" };
        }

        return null;
    };

    const extractReferenceCode = (n) => {
        if (n?.referenceId) return n.referenceId;
        if (n?.message) {
            const match = n.message.match(/VLR-[A-Z0-9-]+/);
            if (match) return match[0];
        }
        return null;
    };

    const handleNotificationClick = (n) => {
        setOpen(false);
        setSelectedNotification({ ...n, isRead: true });

        if (!n.isRead) {
            markAsRead(n.notificationId);
        }
    };

    const handleNavigateFromModal = () => {
        if (!selectedNotification) return;
        const action = resolveTargetAction(selectedNotification);
        setSelectedNotification(null);
        if (action?.url) {
            navigate(action.url);
        }
    };

    const handleDeleteFromModal = async () => {
        if (!selectedNotification) return;
        const id = selectedNotification.notificationId;
        setSelectedNotification(null);
        await deleteNotification(id);
    };

    const formatTime = (value) => {
        if (!value) return "";
        try {
            return new Date(value).toLocaleString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
        } catch {
            return "";
        }
    };

    const selectedAction = selectedNotification ? resolveTargetAction(selectedNotification) : null;
    const selectedRefCode = selectedNotification ? extractReferenceCode(selectedNotification) : null;
    const selectedCategory = selectedNotification ? inferCategory(selectedNotification) : "SYSTEM";

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={toggleDropdown}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#33373a] hover:text-[#9b7541] hover:bg-[#efe9df]/60 dark:text-[#e8e3da] dark:hover:text-[#cca43b] dark:hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Thông báo"
                title={sseConnected ? "Thông báo (Kết nối trực tiếp)" : "Thông báo"}
            >
                <Bell className="h-[19px] w-[19px] stroke-[1.7]" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center shadow-xs">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-11 w-[340px] sm:w-[400px] rounded-xl border border-[#ded8ce] bg-[#fbf9f5] shadow-2xl dark:border-white/10 dark:bg-[#201e1b] z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#ded8ce] dark:border-white/10">
                        <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-[#25282b] dark:text-[#f5f0e8]">Thông báo</h3>
                            <span
                                className={`inline-block w-2 h-2 rounded-full ${sseConnected ? "bg-emerald-500" : "bg-amber-400"}`}
                                title={sseConnected ? "Real-time SSE đang bật" : "Đang dùng đồng bộ định kỳ"}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={markAllAsRead}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9b7541] hover:underline dark:text-[#cca43b] cursor-pointer"
                                >
                                    <CheckCheck className="w-3.5 h-3.5" />
                                    Đọc tất cả
                                </button>
                            )}
                            {notifications.some((n) => n.isRead) && (
                                <button
                                    type="button"
                                    onClick={deleteReadNotifications}
                                    className="inline-flex items-center gap-1 text-[11px] text-textSecondary hover:text-red-500 cursor-pointer"
                                    title="Xóa thông báo đã đọc"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 border-b border-[#ded8ce]/70 dark:border-white/10">
                        {CATEGORY_TABS.map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => changeCategory(tab.key)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                    activeCategory === tab.key
                                        ? "bg-[#a77d45] text-white dark:bg-[#cca43b] dark:text-[#171614]"
                                        : "bg-[#efe9df]/70 text-[#555] hover:bg-[#e4dccf] dark:bg-white/5 dark:text-[#bbb] dark:hover:bg-white/10"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="max-h-96 overflow-y-auto divide-y divide-[#ded8ce]/60 dark:divide-white/10">
                        {loading ? (
                            <div className="py-8 text-center text-xs text-textSecondary">
                                Đang tải thông báo...
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="py-10 text-center text-xs text-textSecondary">
                                Không có thông báo nào.
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.notificationId}
                                    onClick={() => handleNotificationClick(n)}
                                    className={`group flex items-start justify-between gap-2 px-4 py-3 cursor-pointer transition-colors ${
                                        n.isRead
                                            ? "hover:bg-[#f0ebe2]/60 dark:hover:bg-white/5"
                                            : "bg-[#a77d45]/10 hover:bg-[#a77d45]/15 dark:bg-[#cca43b]/10 dark:hover:bg-[#cca43b]/15"
                                    }`}
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            {!n.isRead && (
                                                <span className="w-2 h-2 rounded-full bg-[#a77d45] dark:bg-[#cca43b] shrink-0" />
                                            )}
                                            <p className="text-xs font-semibold text-[#25282b] dark:text-[#f5f0e8] truncate">
                                                {n.title}
                                            </p>
                                        </div>
                                        <p className="mt-1 text-xs text-textSecondary line-clamp-2 leading-relaxed">
                                            {n.message}
                                        </p>
                                        <p className="mt-1 text-[10px] text-textMuted">
                                            {formatTime(n.createdAt)}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteNotification(n.notificationId);
                                        }}
                                        aria-label="Xóa thông báo"
                                        className="opacity-0 group-hover:opacity-100 p-1 rounded text-textSecondary hover:text-red-500 transition-opacity cursor-pointer"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {selectedNotification && createPortal(
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
                    onClick={() => setSelectedNotification(null)}
                >
                    <div
                        className="w-full max-w-lg rounded-2xl border border-[#ded8ce] bg-[#fbf9f5] p-6 shadow-2xl dark:border-white/15 dark:bg-[#1e1c19] text-[#25282b] dark:text-[#f5f0e8]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-[#ded8ce] pb-4 dark:border-white/10">
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-[#a77d45]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9b7541] dark:bg-[#cca43b]/15 dark:text-[#cca43b]">
                                        {CATEGORY_LABELS[selectedCategory] || selectedCategory}
                                    </span>
                                    <span className="text-[11px] text-textMuted">
                                        {formatTime(selectedNotification.createdAt)}
                                    </span>
                                </div>
                                <h3 className="text-base font-bold leading-snug">
                                    {selectedNotification.title}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedNotification(null)}
                                aria-label="Đóng chi tiết thông báo"
                                className="rounded-full p-1.5 text-textSecondary hover:bg-[#efe9df] dark:hover:bg-white/10 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="py-5 space-y-3">
                            <p className="text-sm leading-relaxed text-textSecondary whitespace-pre-wrap">
                                {selectedNotification.message}
                            </p>
                            {selectedRefCode && (
                                <div className="inline-flex items-center gap-2 rounded-lg border border-[#ded8ce] bg-[#f4efe7] px-3 py-1.5 text-xs dark:border-white/10 dark:bg-white/5">
                                    <span className="text-textSecondary">Mã tham chiếu:</span>
                                    <span className="font-bold text-[#9b7541] dark:text-[#cca43b]">{selectedRefCode}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ded8ce] pt-4 dark:border-white/10">
                            <button
                                type="button"
                                onClick={handleDeleteFromModal}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                Xóa thông báo
                            </button>

                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setSelectedNotification(null)}
                                    className="rounded-xl border border-[#ded8ce] px-4 py-2 text-xs font-semibold hover:bg-[#efe9df] dark:border-white/15 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    Đóng
                                </button>
                                {selectedAction?.url && (
                                    <button
                                        type="button"
                                        onClick={handleNavigateFromModal}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#a77d45] px-4 py-2 text-xs font-bold text-white hover:opacity-90 dark:bg-[#cca43b] dark:text-[#171614] transition-opacity cursor-pointer"
                                    >
                                        <span>{selectedAction.label}</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
