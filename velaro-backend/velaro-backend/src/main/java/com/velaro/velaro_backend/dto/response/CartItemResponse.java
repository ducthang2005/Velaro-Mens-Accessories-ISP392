package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class CartItemResponse {
    private int cartItemId;
    private int cartId;
    private int variantId;
    private int quantity;
    private Timestamp addedAt;
}