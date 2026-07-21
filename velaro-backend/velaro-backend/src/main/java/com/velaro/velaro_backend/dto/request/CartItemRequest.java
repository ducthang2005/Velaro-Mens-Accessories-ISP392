package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class CartItemRequest {
    private Integer variantId;
    private Integer comboId;
    private String comboSelections;
    private java.util.List<Integer> comboVariantIds;
    private int quantity = 1;
}