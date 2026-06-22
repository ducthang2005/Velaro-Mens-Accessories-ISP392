package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.BrandRequest;
import com.velaro.velaro_backend.dto.response.BrandResponse;

import java.util.List;

public interface BrandService {
    List<BrandResponse> getAllBrands();
    BrandResponse createBrand(BrandRequest request);
    BrandResponse updateBrand(int id, BrandRequest request);
    void deleteBrand(int id);
}
