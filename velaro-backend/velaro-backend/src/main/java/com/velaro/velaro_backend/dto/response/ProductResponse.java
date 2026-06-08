package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class ProductResponse {
    private int productId;
    private int categoryId;
    private int brandId;
    private String productName;
    private String description;
    private String status;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}
