package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class OrderResponse {
    private int orderId;
    private String orderCode;
    private String orderStatus;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
}