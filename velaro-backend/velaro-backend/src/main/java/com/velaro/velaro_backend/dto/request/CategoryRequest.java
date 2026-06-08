package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class CategoryRequest {
    private String category_name;
    private String description;
}