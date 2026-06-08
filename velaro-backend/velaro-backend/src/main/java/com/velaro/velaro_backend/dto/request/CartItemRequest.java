package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class CartItemRequest {
    private int cartId;
    private int variantId;
    private int quantity;
}