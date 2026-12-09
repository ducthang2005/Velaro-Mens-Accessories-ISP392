package com.velaro.velaro_backend.notification.enums;

public enum NotificationCategory {
    ORDER("Đơn hàng", false),
    PAYMENT("Thanh toán", false),
    SHIPPING("Vận chuyển", false),
    RETURN("Đổi trả & Hoàn tiền", false),
    SUPPORT("Hỗ trợ", false),
    PROMOTION("Khuyến mãi & Voucher", true),
    SYSTEM("Hệ thống", false);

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
