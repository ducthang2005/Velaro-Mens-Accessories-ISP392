package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class RecommendedProductResponse {
    private ProductResponse product;
    private BigDecimal price; // gia thap nhat trong cac variant
    private String reason;
}