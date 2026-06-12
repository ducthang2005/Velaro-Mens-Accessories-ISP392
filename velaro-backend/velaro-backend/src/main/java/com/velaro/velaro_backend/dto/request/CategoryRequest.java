package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class CategoryRequest {
    private String categoryName;
    private String description;
}