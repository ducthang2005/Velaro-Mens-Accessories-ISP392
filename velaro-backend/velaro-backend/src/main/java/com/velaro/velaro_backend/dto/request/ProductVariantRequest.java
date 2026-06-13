package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductVariantRequest {
    private int productId;
    private String sku;
    private String size;
    private String color;
    private BigDecimal price;
    private BigDecimal weight;
    private String status;
}