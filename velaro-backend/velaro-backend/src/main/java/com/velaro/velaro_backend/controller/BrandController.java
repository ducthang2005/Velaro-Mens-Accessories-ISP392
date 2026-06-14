package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.entity.Brand;
import com.velaro.velaro_backend.repository.BrandRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/brands")
@CrossOrigin("*") // Cho phép Frontend gọi API không bị lỗi CORS
public class BrandController {

    @Autowired
    private BrandRepository brandRepository;

    // API Lấy danh sách Brand
    @GetMapping
    public ResponseEntity<List<Brand>> getAllBrands() {
        List<Brand> brands = brandRepository.findAll();
        return ResponseEntity.ok(brands);
    }
}