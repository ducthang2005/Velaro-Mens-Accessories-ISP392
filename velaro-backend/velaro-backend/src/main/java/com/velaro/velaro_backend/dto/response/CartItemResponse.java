package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CartItemResponse {
    private int cartItemId;
    private Integer variantId;
    private Integer productId;
    private String productName;
    
    private Integer comboId;
    private String comboName;
    private String comboSelections;

    private String imageUrl;
    private String sku;
    private String size;
    private String color;
    private BigDecimal price;
    private int quantity;
    private BigDecimal subtotal;
}