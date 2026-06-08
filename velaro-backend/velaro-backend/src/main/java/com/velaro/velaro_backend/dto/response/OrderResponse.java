package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.sql.Timestamp;

@Data
public class OrderResponse {
    private int orderId;
    private int accountId;
    private Integer voucherId;
    private String order_code;
    private BigDecimal shipping_fee;
    private String order_status;
    private Timestamp created_at;
}