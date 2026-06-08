package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class OrderItemRequest {
    private int orderId;
    private int variantId;
    private int quantity;
}
