package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ProductResponse {
    private int productId;
    private String categoryName;
    private String brandName;
    private String productName;
    private String description;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}