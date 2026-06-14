package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.entity.Brand;
import com.velaro.velaro_backend.repository.BrandRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;
import java.util.Map;
import com.velaro.velaro_backend.service.R2StorageService;

@RestController
@RequestMapping("/api/brands")
@CrossOrigin("*") // Cho phép Frontend gọi API không bị lỗi CORS
public class BrandController {

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private R2StorageService r2StorageService;

    // ==========================================
    // 1. API Lấy danh sách Brand (READ)
    // ==========================================
    @GetMapping
    public ResponseEntity<List<Brand>> getAllBrands() {
        List<Brand> brands = brandRepository.findAll();
        return ResponseEntity.ok(brands);
    }

    // ==========================================
    // 2. API Thêm mới Brand (CREATE)
    // ==========================================
    @PostMapping
    public ResponseEntity<Brand> createBrand(@RequestBody Brand brand) {
        Brand savedBrand = brandRepository.save(brand);
        return ResponseEntity.ok(savedBrand);
    }

    // ==========================================
    // 3. API Cập nhật Brand (UPDATE)
    // ==========================================
    @PutMapping("/{id}")
    public ResponseEntity<Brand> updateBrand(@PathVariable Integer id, @RequestBody Brand brandDetails) {
        // Tìm thương hiệu theo ID, nếu không có thì báo lỗi
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thương hiệu với ID: " + id));

        // Cập nhật thông tin mới
        brand.setBrandName(brandDetails.getBrandName());
        brand.setDescription(brandDetails.getDescription());
        brand.setLogoUrl(brandDetails.getLogoUrl());

        // Lưu xuống Database
        Brand updatedBrand = brandRepository.save(brand);
        return ResponseEntity.ok(updatedBrand);
    }

    // ==========================================
    // 4. API Xóa Brand (DELETE)
    // ==========================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBrand(@PathVariable Integer id) {
        try {
            brandRepository.deleteById(id);
            // Trả về chuỗi JSON thông báo thành công
            return ResponseEntity.ok().body("{\"message\": \"Xóa thành công\"}");
        } catch (DataIntegrityViolationException e) {
            // Bắt lỗi khóa ngoại: Nếu thương hiệu này đang được dùng bởi Product thì không cho xóa
            return ResponseEntity.badRequest().body("{\"error\": \"Không thể xóa! Thương hiệu này đang được sử dụng cho sản phẩm.\"}");
        } catch (Exception e) {
            // Bắt các lỗi hệ thống khác
            return ResponseEntity.internalServerError().body("{\"error\": \"Lỗi máy chủ khi xóa thương hiệu.\"}");
        }
    }

    // ==========================================
    // 5. API Upload Brand Logo
    // ==========================================
    @PostMapping("/{id}/logo")
    public ResponseEntity<?> uploadBrandLogo(@PathVariable Integer id, @RequestParam("file") MultipartFile file) {
        try {
            Brand brand = brandRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy thương hiệu với ID: " + id));
            String logoUrl = r2StorageService.uploadBrandImage(file);
            brand.setLogoUrl(logoUrl);
            brandRepository.save(brand);
            return ResponseEntity.ok(Map.of("logoUrl", logoUrl));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}