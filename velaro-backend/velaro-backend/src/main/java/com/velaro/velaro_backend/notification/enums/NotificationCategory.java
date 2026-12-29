package com.velaro.velaro_backend.notification.enums;

public enum NotificationCategory {
    ORDER("Đơn hàng", true),
    PAYMENT("Thanh toán", true),
    SHIPPING("Vận chuyển", true),
    RETURN("Đổi trả & Hoàn tiền", true),
    SUPPORT("Hỗ trợ", true),
    PROMOTION("Khuyến mãi & Voucher", true),
    SYSTEM("Hệ thống", true);

    private final String displayName;
    private final boolean optOutEligible;

    NotificationCategory(String displayName, boolean optOutEligible) {
        this.displayName = displayName;
        this.optOutEligible = optOutEligible;
    }

    public String getDisplayName() {
        return displayName;
    }

    public boolean isOptOutEligible() {
        return optOutEligible;
    }
}
