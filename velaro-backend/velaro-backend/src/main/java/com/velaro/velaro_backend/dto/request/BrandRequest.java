package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class BrandRequest {
    private String brand_name;
    private String description;
    private String logo_url;
}