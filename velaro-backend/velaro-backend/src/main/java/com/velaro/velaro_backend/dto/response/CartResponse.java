package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class CartResponse {
    private int cartId;
    private List<CartItemResponse> items;
    private int totalQuantity;
    private BigDecimal totalAmount;
}