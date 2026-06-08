package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class OrderItemResponse {
    private int orderItemId;
    private int orderId;
    private int variantId;
    private int quantity;
    private Timestamp addedAt;
}