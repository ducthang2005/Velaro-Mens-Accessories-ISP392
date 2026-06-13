package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class ProductRequest {
    private int categoryId;
    private int brandId;
    private String productName;
    private String description;
    private String status;
}