package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class BrandRequest {
    private String brandName;
    private String description;
    private String logoUrl;
}