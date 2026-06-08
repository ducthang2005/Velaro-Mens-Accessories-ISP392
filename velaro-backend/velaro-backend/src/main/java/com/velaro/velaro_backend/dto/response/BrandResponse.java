package com.velaro.velaro_backend.dto.response;

import lombok.Data;

@Data
public class BrandResponse {
    private int brandId;
    private String brand_name;
    private String description;
    private String logo_url;
}