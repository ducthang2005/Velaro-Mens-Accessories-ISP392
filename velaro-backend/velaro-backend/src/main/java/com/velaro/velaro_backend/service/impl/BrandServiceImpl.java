package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.BrandRequest;
import com.velaro.velaro_backend.dto.response.BrandResponse;
import com.velaro.velaro_backend.entity.Brand;
import com.velaro.velaro_backend.repository.BrandRepository;
import com.velaro.velaro_backend.service.BrandService;
import com.velaro.velaro_backend.service.R2StorageService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BrandServiceImpl implements BrandService {

    private final BrandRepository brandRepository;
    private final ModelMapper modelMapper;
    private final R2StorageService r2StorageService;

    @Override
    @Cacheable(value = "brands", unless = "#result == null || #result.isEmpty()")
    public List<BrandResponse> getAllBrands() {
        return brandRepository.findAll().stream()
                .map(brand -> modelMapper.map(brand, BrandResponse.class))
                .collect(Collectors.toList());
    }

    @Override
    @CacheEvict(value = "brands", allEntries = true)
    public BrandResponse createBrand(BrandRequest request) {
        Brand brand = modelMapper.map(request, Brand.class);
        Brand savedBrand = brandRepository.save(brand);
        return modelMapper.map(savedBrand, BrandResponse.class);
    }

    @Override
    @CacheEvict(value = "brands", allEntries = true)
    public BrandResponse updateBrand(int id, BrandRequest request) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thương hiệu với ID: " + id));

        String oldLogoUrl = brand.getLogoUrl();

        brand.setBrandName(request.getBrandName());
        brand.setDescription(request.getDescription());
        brand.setLogoUrl(request.getLogoUrl());

        Brand updatedBrand = brandRepository.save(brand);

        // Chỉ xóa logo cũ trên Cloudflare R2 sau khi lưu DB thành công
        if (oldLogoUrl != null && !oldLogoUrl.isEmpty() && !oldLogoUrl.equals(updatedBrand.getLogoUrl())) {
            r2StorageService.deleteBrandImageByUrl(oldLogoUrl);
        }

        return modelMapper.map(updatedBrand, BrandResponse.class);
    }

    @Override
    @CacheEvict(value = "brands", allEntries = true)
    public void deleteBrand(int id) {
        try {
            Brand brand = brandRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Not found"));
            String logoUrl = brand.getLogoUrl();

            brandRepository.deleteById(id);

            // Xóa ảnh logo trên Cloudflare R2 sau khi xóa DB thành công
            if (logoUrl != null && !logoUrl.isEmpty()) {
                r2StorageService.deleteBrandImageByUrl(logoUrl);
            }
        } catch (DataIntegrityViolationException e) {
            throw new RuntimeException("Không thể xóa! Thương hiệu này đang được sử dụng cho sản phẩm.");
        }
    }
}
