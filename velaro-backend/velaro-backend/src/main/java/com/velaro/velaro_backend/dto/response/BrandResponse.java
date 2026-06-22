package com.velaro.velaro_backend.dto.response;

import lombok.Data;

@Data
public class BrandResponse {
    private int brandId;
    private String brandName;
    private String description;
    private String logoUrl;
}