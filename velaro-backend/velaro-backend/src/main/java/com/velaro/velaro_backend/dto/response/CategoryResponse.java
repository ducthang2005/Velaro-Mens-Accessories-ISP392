package com.velaro.velaro_backend.dto.response;

import lombok.Data;

@Data
public class CategoryResponse {
    private int categoryId;
    private String category_name;
    private String description;
}