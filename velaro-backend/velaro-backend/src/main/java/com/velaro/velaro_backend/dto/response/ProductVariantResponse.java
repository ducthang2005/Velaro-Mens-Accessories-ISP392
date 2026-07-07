package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductVariantResponse {
    private int variantId;
    private int productId;
    private String productName;
    private String sku;
    private String size;
    private String color;
    private BigDecimal price;
    private BigDecimal weight;
    private int stockQuantity;
    private String status;
}