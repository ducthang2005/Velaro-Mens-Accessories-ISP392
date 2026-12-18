export const PENDING_CONFIRM_STATUSES = ["pending", "paid"];
export const READY_TO_SHIP_STATUSES = ["confirmed", "processing"];
export const TERMINAL_ORDER_STATUSES = ["delivered", "completed", "cancelled", "returned"];

export const STAFF_ORDER_STATUS_TABS = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ xác nhận" },
    { key: "paid", label: "Đã thanh toán" },
    { key: "ready_ghn", label: "Chờ giao GHN" },
    { key: "shipping", label: "Đang giao" },
    { key: "delivered", label: "Hoàn thành" },
    { key: "cancelled", label: "Đã hủy" },
];

export const STAFF_PAYMENT_FILTERS = [
    { key: "all", label: "Tất cả phương thức" },
    { key: "vnpay", label: "VNPAY" },
    { key: "cod", label: "COD" },
    { key: "sepay", label: "Chuyển khoản SePay" },
];

export const STAFF_DATE_PRESETS = [
    { id: "all", label: "Tất cả" },
    { id: "today", label: "Hôm nay" },
    { id: "yesterday", label: "Hôm qua" },
    { id: "last7days", label: "7 ngày qua" },
    { id: "thismonth", label: "Tháng này" },
    { id: "custom", label: "Tùy chọn" },
];

export const STAFF_TICKET_FILTERS = [
    { key: "all", label: "Tất cả" },
    { key: "OPEN", label: "Đang mở" },
    { key: "IN_PROGRESS", label: "Đang xử lý" },
    { key: "guest", label: "Khách vãng lai" },
    { key: "CLOSED", label: "Đã đóng" },
];

export const STAFF_RETURN_STATUS_TABS = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "approved", label: "Đã duyệt" },
    { key: "rejected", label: "Đã từ chối" },
    { key: "returning", label: "Đang hoàn trả" },
    { key: "received", label: "Đã nhận hàng" },
    { key: "refunded", label: "Hoàn trả thành công" },
];

export function parseStaffDate(dt) {
    if (!dt) return null;
    if (dt instanceof Date) {
        return Number.isNaN(dt.getTime()) ? null : dt;
    }
    if (Array.isArray(dt)) {
        const [year, month = 1, day = 1, hour = 0, minute = 0, second = 0] = dt;
        const parsed = new Date(year, month - 1, day, hour, minute, second);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    const parsed = new Date(dt);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatVND(price) {
    if (price === null || price === undefined || price === "") return "0 ₫";
    const num = Number(price);
    if (Number.isNaN(num)) return "0 ₫";
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(num);
}

export function formatDateTime(dt) {
    const parsed = parseStaffDate(dt);
    if (!parsed) return "—";
    return parsed.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function getOrderStatusMeta(status) {
    if (!status) {
        return {
            label: "Không xác định",
            color: "border-borderColor bg-tertiary text-textSecondary",
        };
    }
    const s = String(status).toLowerCase();
    switch (s) {
        case "pending":
            return {
                label: "Chờ xác nhận",
                color: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
            };
        case "processing":
            return {
                label: "Đang xử lý",
                color: "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300",
            };
        case "paid":
            return {
                label: "Đã thanh toán",
                color: "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300",
            };
        case "confirmed":
            return {
                label: "Đã xác nhận",
                color: "border-cyan-300 bg-cyan-50 text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-300",
            };
        case "shipping":
            return {
                label: "Đang giao hàng",
                color: "border-purple-300 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/10 dark:text-purple-300",
            };
        case "delivered":
        case "completed":
            return {
                label: "Hoàn thành",
                color: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
            };
        case "cancelled":
            return {
                label: "Đã hủy",
                color: "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
            };
        case "returning":
            return {
                label: "Đang hoàn trả",
                color: "border-purple-300 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/10 dark:text-purple-300",
            };
        case "returned":
            return {
                label: "Hoàn trả thành công",
                color: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
            };
        default:
            return {
                label: status,
                color: "border-borderColor bg-tertiary text-textSecondary",
            };
    }
}

export function getTicketStatusMeta(status) {
    switch (status) {
        case "OPEN":
            return {
                label: "Đang mở",
                dotClass: "bg-rose-500",
                color: "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
            };
        case "IN_PROGRESS":
            return {
                label: "Đang xử lý",
                dotClass: "bg-amber-500",
                color: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
            };
        case "CLOSED":
            return {
                label: "Đã đóng",
                dotClass: "bg-zinc-400",
                color: "border-borderColor bg-tertiary text-textSecondary",
            };
        default:
            return {
                label: status || "—",
                dotClass: "bg-zinc-400",
                color: "border-borderColor bg-tertiary text-textSecondary",
            };
    }
}

export function getReturnStatusMeta(status) {
    switch (String(status || "").toLowerCase()) {
        case "pending":
            return {
                label: "Chờ duyệt",
                color: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
            };
        case "approved":
            return {
                label: "Đã duyệt",
                color: "border-cyan-300 bg-cyan-50 text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-300",
            };
        case "rejected":
            return {
                label: "Đã từ chối",
                color: "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
            };
        case "returning":
            return {
                label: "Đang hoàn trả",
                color: "border-purple-300 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/10 dark:text-purple-300",
            };
        case "received":
            return {
                label: "Đã nhận hàng",
                color: "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300",
            };
        case "refunded":
            return {
                label: "Hoàn trả thành công",
                color: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
            };
        default:
            return {
                label: status || "—",
                color: "border-borderColor bg-tertiary text-textSecondary",
            };
    }
}

export function isOrderReadyToConfirm(order) {
    const status = String(order?.orderStatus || "").toLowerCase();
    return PENDING_CONFIRM_STATUSES.includes(status);
}

export function isOrderReadyToPushGhn(order) {
    const status = String(order?.orderStatus || "").toLowerCase();
    return READY_TO_SHIP_STATUSES.includes(status) && !order?.trackingCode;
}

export function getOrderPrimaryQuickAction(order) {
    if (isOrderReadyToConfirm(order)) {
        return { type: "confirm", label: "Xác nhận", targetStatus: "confirmed" };
    }
    if (isOrderReadyToPushGhn(order)) {
        return { type: "ghn", label: "Đẩy GHN" };
    }
    return null;
}

export function computeOrderTabCounts(orders = []) {
    const list = Array.isArray(orders) ? orders : [];
    const counts = {
        all: list.length,
        pending: 0,
        paid: 0,
        ready_ghn: 0,
        shipping: 0,
        delivered: 0,
        cancelled: 0,
    };

    for (const order of list) {
        const status = String(order?.orderStatus || "").toLowerCase();
        if (status === "pending") counts.pending += 1;
        if (status === "paid") counts.paid += 1;
        if (isOrderReadyToPushGhn(order)) counts.ready_ghn += 1;
        if (status === "shipping") counts.shipping += 1;
        if (status === "delivered" || status === "completed") counts.delivered += 1;
        if (status === "cancelled") counts.cancelled += 1;
    }

    return counts;
}

export function computeStaffShiftMetrics({ orders = [], tickets = [], returns = [] }) {
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeTickets = Array.isArray(tickets) ? tickets : [];
    const safeReturns = Array.isArray(returns) ? returns : [];

    const pendingConfirmOrders = safeOrders.filter(isOrderReadyToConfirm);
    const readyForGhnOrders = safeOrders.filter(isOrderReadyToPushGhn);
    const shippingOrders = safeOrders.filter(
        (o) => String(o?.orderStatus || "").toLowerCase() === "shipping"
    );

    const openTickets = safeTickets.filter((t) => t?.status === "OPEN");
    const unassignedTickets = safeTickets.filter(
        (t) => t?.status !== "CLOSED" && !t?.lastStaffName
    );
    const pendingReturns = safeReturns.filter(
        (r) => String(r?.returnStatus || "").toLowerCase() === "pending"
    );

    const urgentOrders = [...pendingConfirmOrders, ...readyForGhnOrders]
        .sort((a, b) => (parseStaffDate(b?.createdAt)?.getTime() || 0) - (parseStaffDate(a?.createdAt)?.getTime() || 0))
        .slice(0, 6);

    return {
        totalOrders: safeOrders.length,
        pendingConfirmCount: pendingConfirmOrders.length,
        readyForGhnCount: readyForGhnOrders.length,
        shippingCount: shippingOrders.length,
        openTicketsCount: openTickets.length,
        pendingReturnsCount: pendingReturns.length,
        ordersTodoCount: pendingConfirmOrders.length + readyForGhnOrders.length,
        urgentOrders,
        unassignedTickets: unassignedTickets.slice(0, 4),
        pendingReturnItems: pendingReturns.slice(0, 4),
    };
}

export function filterStaffOrders(orders = [], filters = {}, now = new Date()) {
    const {
        statusFilter = "all",
        paymentFilter = "all",
        searchQuery = "",
        datePreset = "all",
        startDate = "",
        endDate = "",
        sortBy = "newest",
    } = filters;

    const list = Array.isArray(orders) ? orders : [];
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const getMidnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
    const getEndOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
    const todayStart = getMidnight(now);
    const todayEnd = getEndOfDay(now);

    return list
        .filter((order) => {
            const orderStatus = String(order?.orderStatus || "").toLowerCase();
            if (statusFilter === "ready_ghn") {
                if (!isOrderReadyToPushGhn(order)) return false;
            } else if (statusFilter === "pending_confirm") {
                if (!isOrderReadyToConfirm(order)) return false;
            } else if (statusFilter === "delivered") {
                if (orderStatus !== "delivered" && orderStatus !== "completed") return false;
            } else if (statusFilter === "need_action") {
                if (!isOrderReadyToConfirm(order) && !isOrderReadyToPushGhn(order)) return false;
            } else if (statusFilter !== "all" && orderStatus !== statusFilter.toLowerCase()) {
                return false;
            }

            if (
                paymentFilter !== "all" &&
                String(order?.paymentMethod || "").toLowerCase() !== paymentFilter.toLowerCase()
            ) {
                return false;
            }

            if (normalizedQuery) {
                const matchCode = String(order?.orderCode || "").toLowerCase().includes(normalizedQuery);
                const matchTracking = String(order?.trackingCode || "").toLowerCase().includes(normalizedQuery);
                const matchCustomer =
                    String(order?.customerName || "").toLowerCase().includes(normalizedQuery) ||
                    String(order?.customerPhone || "").toLowerCase().includes(normalizedQuery);
                const matchItems = Array.isArray(order?.items)
                    ? order.items.some((it) =>
                          String(it?.productName || "").toLowerCase().includes(normalizedQuery)
                      )
                    : false;
                if (!matchCode && !matchTracking && !matchCustomer && !matchItems) {
                    return false;
                }
            }

            if (datePreset !== "all") {
                const orderDate = parseStaffDate(order?.createdAt);
                if (!orderDate) return false;

                if (datePreset === "today") {
                    if (orderDate < todayStart || orderDate > todayEnd) return false;
                } else if (datePreset === "yesterday") {
                    const yesterday = new Date(now);
                    yesterday.setDate(now.getDate() - 1);
                    if (orderDate < getMidnight(yesterday) || orderDate > getEndOfDay(yesterday)) {
                        return false;
                    }
                } else if (datePreset === "last7days") {
                    const sevenDaysAgo = new Date(now);
                    sevenDaysAgo.setDate(now.getDate() - 7);
                    if (orderDate < getMidnight(sevenDaysAgo) || orderDate > todayEnd) return false;
                } else if (datePreset === "thismonth") {
                    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
                    if (orderDate < startOfMonth || orderDate > todayEnd) return false;
                } else if (datePreset === "custom") {
                    if (startDate) {
                        const start = new Date(`${startDate}T00:00:00`);
                        if (orderDate < start) return false;
                    }
                    if (endDate) {
                        const end = new Date(`${endDate}T23:59:59.999`);
                        if (orderDate > end) return false;
                    }
                }
            }

            return true;
        })
        .sort((a, b) => {
            if (sortBy === "oldest") {
                return (parseStaffDate(a?.createdAt)?.getTime() || 0) - (parseStaffDate(b?.createdAt)?.getTime() || 0);
            }
            if (sortBy === "amount_desc") {
                return (Number(b?.totalAmount) || 0) - (Number(a?.totalAmount) || 0);
            }
            if (sortBy === "amount_asc") {
                return (Number(a?.totalAmount) || 0) - (Number(b?.totalAmount) || 0);
            }
            return (parseStaffDate(b?.createdAt)?.getTime() || 0) - (parseStaffDate(a?.createdAt)?.getTime() || 0);
        });
}

export function filterStaffTickets(tickets = [], { filter = "all", searchQuery = "" } = {}) {
    const list = Array.isArray(tickets) ? tickets : [];
    const q = searchQuery.trim().toLowerCase();

    return list.filter((ticket) => {
        if (filter === "guest") {
            if (!ticket?.guestTicket) return false;
        } else if (filter !== "all" && ticket?.status !== filter) {
            return false;
        }

        if (q) {
            const matchTitle = String(ticket?.title || "").toLowerCase().includes(q);
            const matchCustomer = String(ticket?.customerName || "").toLowerCase().includes(q);
            const matchOrder = String(ticket?.orderCode || "").toLowerCase().includes(q);
            const matchPreview = String(ticket?.lastMessagePreview || "").toLowerCase().includes(q);
            if (!matchTitle && !matchCustomer && !matchOrder && !matchPreview) {
                return false;
            }
        }

        return true;
    });
}

export function filterStaffReturns(returns = [], { statusFilter = "all", searchQuery = "" } = {}) {
    const list = Array.isArray(returns) ? returns : [];
    const q = searchQuery.trim().toLowerCase();

    return list.filter((item) => {
        if (
            statusFilter !== "all" &&
            String(item?.returnStatus || "").toLowerCase() !== statusFilter.toLowerCase()
        ) {
            return false;
        }

        if (q) {
            const matchOrder = String(item?.orderCode || "").toLowerCase().includes(q);
            const matchReason = String(item?.reason || "").toLowerCase().includes(q);
            const matchId = String(item?.returnId || "").toLowerCase().includes(q);
            if (!matchOrder && !matchReason && !matchId) return false;
        }

        return true;
    });
}
