export const ACCOUNT_CHANGE_ACTIONS = [
    "CREATE_ACCOUNT",
    "REGISTER_SUCCESS",
    "REGISTER_VERIFIED",
    "GOOGLE_REGISTER",
    "TOGGLE_STATUS",
    "UPDATE_ACCOUNT",
    "DELETE_ACCOUNT",
    "RESET_PASSWORD",
    "RESET_PASSWORD_SUCCESS",
];

export const OPERATION_ACTIONS = [
    "ORDER_STATUS_UPDATE",
    "ORDER_CANCEL",
    "PRODUCT_UPDATE_PRICE",
    "PRODUCT_DELETE",
    "VOUCHER_CREATE",
    "VOUCHER_UPDATE",
    "VOUCHER_DELETE",
];

export const SECURITY_LOG_ACTION_OPTIONS = [
    { key: "ALL", label: "Tất cả hành động" },
    { key: "LOGIN_SUCCESS", label: "Đăng nhập thành công" },
    { key: "LOGIN_FAILED", label: "Đăng nhập thất bại" },
    { key: "LOGIN_BLOCKED", label: "Khóa tạm đăng nhập" },
    { key: "GOOGLE_LOGIN_SUCCESS", label: "Đăng nhập Google" },
    { key: "CREATE_ACCOUNT", label: "Tạo tài khoản nội bộ" },
    { key: "UPDATE_ACCOUNT", label: "Cập nhật tài khoản" },
    { key: "TOGGLE_STATUS", label: "Đổi trạng thái tài khoản" },
    { key: "RESET_PASSWORD", label: "Admin đặt lại mật khẩu" },
    { key: "DELETE_ACCOUNT", label: "Xóa tài khoản" },
    { key: "UPDATE_SETTINGS", label: "Cập nhật cấu hình hệ thống" },
    { key: "RETRY_EMAIL_DELIVERY", label: "Gửi lại Email" },
    { key: "REGISTER_SUCCESS", label: "Đăng ký khách hàng" },
    { key: "ACCOUNT_CHANGES", label: "Nhóm thay đổi tài khoản" },
    { key: "OPERATIONS", label: "Thao tác vận hành" },
    { key: "ORDER_STATUS_UPDATE", label: "Cập nhật đơn hàng" },
    { key: "ORDER_CANCEL", label: "Hủy đơn hàng" },
    { key: "PRODUCT_UPDATE_PRICE", label: "Đổi giá sản phẩm" },
    { key: "PRODUCT_DELETE", label: "Xóa / ẩn sản phẩm" },
    { key: "VOUCHER_CREATE", label: "Tạo voucher" },
    { key: "VOUCHER_UPDATE", label: "Cập nhật voucher" },
    { key: "VOUCHER_DELETE", label: "Xóa voucher" },
];

export function getInitials(name = "", fallback = "AD") {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return fallback;
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAdminRoleMeta(role) {
    const normalized = String(role || "").toLowerCase();
    if (normalized === "manager") {
        return {
            label: "Quản lý (Manager)",
            shortLabel: "MANAGER",
            badgeClass:
                "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-300",
        };
    }
    if (normalized === "customer") {
        return {
            label: "Khách hàng",
            shortLabel: "CUSTOMER",
            badgeClass:
                "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-300",
        };
    }
    return {
        label: "Nhân viên (Staff)",
        shortLabel: normalized ? normalized.toUpperCase() : "STAFF",
        badgeClass:
            "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/12 dark:text-blue-300",
    };
}

export function getSecurityActionMeta(action) {
    switch (action) {
        case "LOGIN_SUCCESS":
        case "GOOGLE_LOGIN_SUCCESS":
            return {
                label: action === "GOOGLE_LOGIN_SUCCESS" ? "Google Login" : "Đăng nhập OK",
                badgeClass:
                    "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-300",
            };
        case "LOGIN_FAILED":
            return {
                label: "Đăng nhập lỗi",
                badgeClass:
                    "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/12 dark:text-rose-300",
            };
        case "LOGIN_BLOCKED":
            return {
                label: "Bị khóa tạm",
                badgeClass:
                    "border-rose-400 bg-rose-100 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-200",
            };
        case "ORDER_STATUS_UPDATE":
            return {
                label: "Cập nhật đơn",
                badgeClass:
                    "border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/12 dark:text-sky-300",
            };
        case "ORDER_CANCEL":
            return {
                label: "Hủy đơn hàng",
                badgeClass:
                    "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/12 dark:text-rose-300",
            };
        case "PRODUCT_UPDATE_PRICE":
            return {
                label: "Đổi giá SP",
                badgeClass:
                    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-300",
            };
        case "PRODUCT_DELETE":
            return {
                label: "Xóa/Ẩn SP",
                badgeClass:
                    "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/12 dark:text-rose-300",
            };
        case "VOUCHER_CREATE":
            return {
                label: "Tạo voucher",
                badgeClass:
                    "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-300",
            };
        case "VOUCHER_UPDATE":
            return {
                label: "Sửa voucher",
                badgeClass:
                    "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/12 dark:text-indigo-300",
            };
        case "VOUCHER_DELETE":
            return {
                label: "Xóa voucher",
                badgeClass:
                    "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/12 dark:text-rose-300",
            };
        case "CREATE_ACCOUNT":
            return {
                label: "Tạo tài khoản",
                badgeClass:
                    "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/12 dark:text-blue-300",
            };
        case "UPDATE_ACCOUNT":
            return {
                label: "Sửa tài khoản",
                badgeClass:
                    "border-cyan-300 bg-cyan-50 text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/12 dark:text-cyan-300",
            };
        case "DELETE_ACCOUNT":
            return {
                label: "Xóa tài khoản",
                badgeClass:
                    "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/12 dark:text-rose-300",
            };
        case "RESET_PASSWORD":
        case "RESET_PASSWORD_SUCCESS":
            return {
                label: "Đặt lại MK",
                badgeClass:
                    "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/12 dark:text-orange-300",
            };
        case "REGISTER_SUCCESS":
        case "REGISTER_VERIFIED":
        case "GOOGLE_REGISTER":
            return {
                label: "Đăng ký",
                badgeClass:
                    "border-purple-300 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/12 dark:text-purple-300",
            };
        case "TOGGLE_STATUS":
            return {
                label: "Đổi trạng thái",
                badgeClass:
                    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-300",
            };
        case "UPDATE_SETTINGS":
            return {
                label: "Đổi cấu hình",
                badgeClass:
                    "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/12 dark:text-indigo-300",
            };
        case "RETRY_EMAIL_DELIVERY":
            return {
                label: "Gửi lại Email",
                badgeClass:
                    "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/12 dark:text-teal-300",
            };
        default:
            return {
                label: action || "—",
                badgeClass:
                    "border-borderColor bg-tertiary text-textSecondary",
            };
    }
}

export function parseAdminDate(ts) {
    if (!ts) return null;
    if (ts instanceof Date) return Number.isNaN(ts.getTime()) ? null : ts;
    const parsed = Array.isArray(ts)
        ? new Date(ts[0], (ts[1] || 1) - 1, ts[2] || 1, ts[3] || 0, ts[4] || 0, ts[5] || 0)
        : new Date(ts);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatLogTimestamp(ts) {
    const parsed = parseAdminDate(ts);
    if (!parsed) return "—";
    return parsed.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
}

export function formatUptime(totalSeconds = 0) {
    const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const days = Math.floor(sec / 86400);
    const hours = Math.floor((sec % 86400) / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    if (days > 0) return `${days}n ${hours}g ${minutes}p`;
    if (hours > 0) return `${hours}g ${minutes}p`;
    return `${minutes} phút`;
}

export function computeAccountMetrics(accounts = []) {
    const list = Array.isArray(accounts) ? accounts : [];
    const managers = list.filter((a) => String(a?.role || "").toLowerCase() === "manager").length;
    const staffs = list.filter((a) => String(a?.role || "").toLowerCase() === "staff").length;
    const active = list.filter((a) => String(a?.status || "").toLowerCase() === "active").length;
    const inactive = list.length - active;

    return {
        total: list.length,
        managers,
        staffs,
        active,
        inactive,
    };
}

export function filterInternalAccounts(
    accounts = [],
    { searchTerm = "", selectedRole = "ALL", selectedStatus = "ALL" } = {}
) {
    const list = Array.isArray(accounts) ? accounts : [];
    const q = searchTerm.trim().toLowerCase();

    return list.filter((acc) => {
        if (q) {
            const matchName = String(acc?.name || acc?.fullName || "").toLowerCase().includes(q);
            const matchEmail = String(acc?.email || "").toLowerCase().includes(q);
            const matchPhone = String(acc?.phone || "").toLowerCase().includes(q);
            if (!matchName && !matchEmail && !matchPhone) return false;
        }

        if (selectedRole !== "ALL" && String(acc?.role || "").toLowerCase() !== selectedRole.toLowerCase()) {
            return false;
        }

        if (selectedStatus !== "ALL" && String(acc?.status || "").toLowerCase() !== selectedStatus.toLowerCase()) {
            return false;
        }

        return true;
    });
}

export function computeSecurityLogMetrics(logs = []) {
    const list = Array.isArray(logs) ? logs : [];
    const loginSuccess = list.filter((l) =>
        ["LOGIN_SUCCESS", "GOOGLE_LOGIN_SUCCESS"].includes(l?.action)
    ).length;
    const loginFailed = list.filter((l) =>
        ["LOGIN_FAILED", "LOGIN_BLOCKED"].includes(l?.action)
    ).length;
    const accountChanges = list.filter((l) => ACCOUNT_CHANGE_ACTIONS.includes(l?.action)).length;

    return {
        total: list.length,
        loginSuccess,
        loginFailed,
        accountChanges,
    };
}

export function filterSecurityLogs(
    logs = [],
    { searchTerm = "", selectedAction = "ALL", startDate = "", endDate = "" } = {}
) {
    const list = Array.isArray(logs) ? logs : [];
    const q = searchTerm.trim().toLowerCase();
    const startBound = startDate ? new Date(`${startDate}T00:00:00`) : null;
    const endBound = endDate ? new Date(`${endDate}T23:59:59.999`) : null;

    return list.filter((log) => {
        if (q) {
            const matchEmail = String(log?.email || "").toLowerCase().includes(q);
            const matchDetails = String(log?.details || "").toLowerCase().includes(q);
            const matchIp = String(log?.ipAddress || "").toLowerCase().includes(q);
            if (!matchEmail && !matchDetails && !matchIp) return false;
        }

        if (selectedAction === "ACCOUNT_CHANGES") {
            if (!ACCOUNT_CHANGE_ACTIONS.includes(log?.action)) return false;
        } else if (selectedAction === "OPERATIONS") {
            if (!OPERATION_ACTIONS.includes(log?.action)) return false;
        } else if (selectedAction !== "ALL" && log?.action !== selectedAction) {
            return false;
        }

        if (startBound || endBound) {
            const logDate = parseAdminDate(log?.timestamp);
            if (!logDate) return false;
            if (startBound && logDate < startBound) return false;
            if (endBound && logDate > endBound) return false;
        }

        return true;
    });
}

function escapeCsvField(value) {
    const str = String(value ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

export function buildSecurityLogsCsv(logs = []) {
    const header = ["LogID", "ThoiGian", "HanhDong", "TaiKhoan", "IP", "ChiTiet"];
    const rows = (Array.isArray(logs) ? logs : []).map((log) => [
        escapeCsvField(log?.logId ?? ""),
        escapeCsvField(formatLogTimestamp(log?.timestamp)),
        escapeCsvField(log?.action ?? ""),
        escapeCsvField(log?.email || "SYSTEM"),
        escapeCsvField(log?.ipAddress || "N/A"),
        escapeCsvField(log?.details || ""),
    ]);
    return "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export function getEmailStatusMeta(status) {
    switch (String(status || "").toUpperCase()) {
        case "SENT":
            return {
                label: "Đã gửi",
                badgeClass:
                    "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-300",
            };
        case "PENDING":
            return {
                label: "Đang chờ",
                badgeClass:
                    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-300",
            };
        case "PROCESSING":
            return {
                label: "Đang gửi",
                badgeClass:
                    "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/12 dark:text-blue-300",
            };
        case "FAILED":
            return {
                label: "Gửi lỗi",
                badgeClass:
                    "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/12 dark:text-orange-300",
            };
        case "DEAD":
            return {
                label: "Không gửi được",
                badgeClass:
                    "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/12 dark:text-rose-300",
            };
        default:
            return {
                label: status || "—",
                badgeClass: "border-borderColor bg-tertiary text-textSecondary",
            };
    }
}

export function getEmailTemplateLabel(code) {
    if (!code) return "Email thông báo";
    const key = String(code).toUpperCase();
    if (key.includes("REFUND")) return "Thông báo hoàn tiền";
    if (key.includes("ORDER_CONFIRMATION")) return "Xác nhận đơn hàng";
    if (key.includes("ORDER_CREATED")) return "Đơn hàng mới";
    if (key.includes("ORDER_CANCEL")) return "Thông báo hủy đơn";
    if (key.includes("SHIP")) return "Cập nhật giao hàng";
    if (key.includes("CONTACT")) return "Phản hồi liên hệ";
    if (key.includes("OTP") || key.includes("RESET")) return "Mã xác thực / Mật khẩu";
    if (key.includes("PROMO") || key.includes("CAMPAIGN")) return "Email ưu đãi / Chiến dịch";
    return "Email hệ thống";
}

export function getFriendlyServiceName(svc) {
    switch (svc?.key) {
        case "database":
            return "Cơ sở dữ liệu";
        case "redis":
            return "Bộ nhớ đệm Redis";
        case "brevo":
            return "Hệ thống gửi Email";
        case "r2":
            return "Lưu trữ hình ảnh";
        case "ghn":
            return "Vận chuyển GHN";
        case "vnpay":
            return "Thanh toán VNPAY";
        case "sepay":
            return "Chuyển khoản SePay";
        case "gemini":
            return "Trợ lý tư vấn AI";
        default:
            return svc?.name || "Dịch vụ hệ thống";
    }
}

export function computeEmailQueueMetrics(deliveries = []) {
    const list = Array.isArray(deliveries) ? deliveries : [];
    const pending = list.filter((d) => ["PENDING", "PROCESSING"].includes(d?.status)).length;
    const sent = list.filter((d) => d?.status === "SENT").length;
    const failed = list.filter((d) => d?.status === "FAILED").length;
    const dead = list.filter((d) => d?.status === "DEAD").length;

    return {
        total: list.length,
        pending,
        sent,
        failed,
        dead,
    };
}

export function filterEmailDeliveries(
    deliveries = [],
    { statusFilter = "ALL", searchTerm = "" } = {}
) {
    const list = Array.isArray(deliveries) ? deliveries : [];
    const q = searchTerm.trim().toLowerCase();

    return list.filter((item) => {
        if (statusFilter !== "ALL" && String(item?.status || "").toUpperCase() !== statusFilter) {
            return false;
        }
        if (q) {
            const matchEmail = String(item?.recipientEmail || "").toLowerCase().includes(q);
            const matchSubject = String(item?.subject || "").toLowerCase().includes(q);
            const matchTemplate = String(item?.templateCode || "").toLowerCase().includes(q);
            if (!matchEmail && !matchSubject && !matchTemplate) return false;
        }
        return true;
    });
}
