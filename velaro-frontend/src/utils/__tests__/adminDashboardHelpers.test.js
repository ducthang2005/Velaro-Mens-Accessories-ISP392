import { describe, expect, it } from "vitest";
import {
    buildSecurityLogsCsv,
    computeAccountMetrics,
    computeEmailQueueMetrics,
    computeSecurityLogMetrics,
    filterEmailDeliveries,
    filterInternalAccounts,
    filterSecurityLogs,
    formatUptime,
    getFriendlyServiceName,
    getInitials,
    getSecurityActionMeta,
} from "../adminDashboardHelpers";

describe("adminDashboardHelpers", () => {
    const sampleAccounts = [
        { id: 1, name: "Nguyễn Đức Thắng", email: "thang@velaro.vn", role: "manager", status: "active" },
        { id: 2, name: "Lê Hoàng Khang", email: "khang@velaro.vn", role: "staff", status: "active" },
        { id: 3, name: "Nhím", email: "nhim@velaro.vn", role: "manager", status: "inactive" },
        { id: 4, name: "Lai Văn Cê", email: "ce@velaro.vn", role: "staff", status: "active" },
    ];

    const sampleLogs = [
        { logId: 10, action: "LOGIN_SUCCESS", email: "admin@velaro.vn", ipAddress: "127.0.0.1", details: "Đăng nhập thành công", timestamp: "2026-12-18T10:00:00" },
        { logId: 11, action: "LOGIN_FAILED", email: "hacker@test.com", ipAddress: "10.0.0.5", details: "Sai mật khẩu", timestamp: "2026-12-18T11:00:00" },
        { logId: 12, action: "CREATE_ACCOUNT", email: "admin@velaro.vn", ipAddress: "127.0.0.1", details: "Tạo staff1", timestamp: "2026-12-17T09:00:00" },
        { logId: 13, action: "RESET_PASSWORD", email: "admin@velaro.vn", ipAddress: "127.0.0.1", details: "Đặt lại MK cho staff1", timestamp: "2026-12-16T08:00:00" },
    ];

    const sampleDeliveries = [
        { deliveryId: 1, recipientEmail: "a@velaro.vn", subject: "Đơn hàng #1", templateCode: "ORDER_CREATED", status: "SENT" },
        { deliveryId: 2, recipientEmail: "b@velaro.vn", subject: "OTP Xác thực", templateCode: "AUTH_OTP", status: "FAILED" },
        { deliveryId: 3, recipientEmail: "c@velaro.vn", subject: "Khuyến mãi", templateCode: "PROMO_VIP", status: "DEAD" },
        { deliveryId: 4, recipientEmail: "d@velaro.vn", subject: "Xác nhận đơn", templateCode: "ORDER_CONFIRMED", status: "PENDING" },
    ];

    it("builds initials and uptime cleanly", () => {
        expect(getInitials("Nguyễn Đức Thắng")).toBe("NT");
        expect(getInitials("Nhím")).toBe("NH");
        expect(getInitials("", "AD")).toBe("AD");
        expect(formatUptime(90060)).toBe("1n 1g 1p");
        expect(formatUptime(3700)).toBe("1g 1p");
    });

    it("computes account metrics and filters accurately", () => {
        expect(computeAccountMetrics(sampleAccounts)).toEqual({
            total: 4,
            managers: 2,
            staffs: 2,
            active: 3,
            inactive: 1,
        });

        expect(
            filterInternalAccounts(sampleAccounts, { selectedRole: "manager", selectedStatus: "active" }).map((a) => a.id)
        ).toEqual([1]);

        expect(
            filterInternalAccounts(sampleAccounts, { searchTerm: "khang@velaro" }).map((a) => a.id)
        ).toEqual([2]);
    });

    it("computes security log metrics, date range filters, and CSV export", () => {
        expect(computeSecurityLogMetrics(sampleLogs)).toEqual({
            total: 4,
            loginSuccess: 1,
            loginFailed: 1,
            accountChanges: 2,
        });

        expect(
            filterSecurityLogs(sampleLogs, { selectedAction: "ACCOUNT_CHANGES" }).map((l) => l.logId)
        ).toEqual([12, 13]);

        expect(
            filterSecurityLogs(sampleLogs, { startDate: "2026-12-18", endDate: "2026-12-18" }).map((l) => l.logId)
        ).toEqual([10, 11]);

        const csv = buildSecurityLogsCsv([sampleLogs[0]]);
        expect(csv.startsWith("\uFEFFLogID,ThoiGian,HanhDong,TaiKhoan,IP,ChiTiet")).toBe(true);
        expect(csv).toContain("LOGIN_SUCCESS");
    });

    it("computes email queue metrics and filters deliveries", () => {
        expect(computeEmailQueueMetrics(sampleDeliveries)).toEqual({
            total: 4,
            pending: 1,
            sent: 1,
            failed: 1,
            dead: 1,
        });

        expect(
            filterEmailDeliveries(sampleDeliveries, { statusFilter: "DEAD" }).map((d) => d.deliveryId)
        ).toEqual([3]);

        expect(
            filterEmailDeliveries(sampleDeliveries, { searchTerm: "AUTH_OTP" }).map((d) => d.deliveryId)
        ).toEqual([2]);
    });

    it("supports LOGIN_BLOCKED, OPERATIONS filter, and redis service label", () => {
        const extendedLogs = [
            { logId: 20, action: "LOGIN_BLOCKED", email: "bad@test.com", ipAddress: "1.2.3.4", details: "Locked", timestamp: "2026-12-26T10:00:00" },
            { logId: 21, action: "ORDER_STATUS_UPDATE", email: "staff@velaro.vn", ipAddress: "127.0.0.1", details: "pending -> confirmed", timestamp: "2026-12-26T11:00:00" },
            { logId: 22, action: "PRODUCT_UPDATE_PRICE", email: "manager@velaro.vn", ipAddress: "127.0.0.1", details: "Price change", timestamp: "2026-12-26T12:00:00" },
            { logId: 23, action: "VOUCHER_CREATE", email: "manager@velaro.vn", ipAddress: "127.0.0.1", details: "Create VIP", timestamp: "2026-12-26T13:00:00" },
        ];

        expect(computeSecurityLogMetrics(extendedLogs).loginFailed).toBe(1);
        expect(getSecurityActionMeta("LOGIN_BLOCKED").label).toBe("Bị khóa tạm");
        expect(
            filterSecurityLogs(extendedLogs, { selectedAction: "OPERATIONS" }).map((l) => l.logId)
        ).toEqual([21, 22, 23]);
        expect(getFriendlyServiceName({ key: "redis" })).toBe("Bộ nhớ đệm Redis");
    });
});
