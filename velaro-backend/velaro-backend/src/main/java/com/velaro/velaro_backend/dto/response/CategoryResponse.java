package com.velaro.velaro_backend.dto.response;

import lombok.Data;

@Data
public class CategoryResponse {
    private int categoryId;
    private String categoryName;
    private String description;
}