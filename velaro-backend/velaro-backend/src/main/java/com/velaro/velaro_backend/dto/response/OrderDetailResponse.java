package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderDetailResponse {
    private int orderId;
    private String orderCode;
    private String orderStatus;
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;

    // Customer info
    private String customerName;
    private String customerPhone;
    private String customerAddress;
    private String shippingWardCode;
    private Integer shippingDistrictId;

    // Payment info
    private String paymentMethod;
    private String transactionCode;

    // Shipping info
    private String trackingCode;
    private String shippingService;

    // Items
    private List<OrderItemDto> items;

    // Lifecycle timeline
    private List<OrderStatusHistoryDto> timeline;
}