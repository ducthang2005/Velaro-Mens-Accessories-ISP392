package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductPreviewDTO {
    private Integer id;
    private String productName;
    private BigDecimal minPrice;
    private String thumbnailUrl;
    private String categoryName;
    private String brandName;
}
