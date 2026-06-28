package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponse {
    private int orderId;
    private String orderCode;
    private String orderStatus;
    private String trackingCode;
    private BigDecimal totalAmount;
    private BigDecimal shippingFee;
    private LocalDateTime createdAt;
    private String paymentMethod;
    private List<OrderItemDto> items;
}