package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.BrandRequest;
import com.velaro.velaro_backend.dto.response.BrandResponse;
import com.velaro.velaro_backend.service.BrandService;
import com.velaro.velaro_backend.service.R2StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/brands")
@CrossOrigin("*") // Cho phép Frontend gọi API không bị lỗi CORS
@RequiredArgsConstructor
@Slf4j
public class BrandController {

    private final BrandService brandService;
    private final R2StorageService r2StorageService;

    // ==========================================
    // 1. API Lấy danh sách Brand (READ)
    // ==========================================
    @GetMapping
    public ResponseEntity<List<BrandResponse>> getAllBrands() {
        return ResponseEntity.ok(brandService.getAllBrands());
    }

    // ==========================================
    // 2. API Thêm mới Brand (CREATE)
    // ==========================================
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<BrandResponse> createBrand(@RequestBody BrandRequest request) {
        return ResponseEntity.ok(brandService.createBrand(request));
    }

    // ==========================================
    // 3. API Cập nhật Brand (UPDATE)
    // ==========================================
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<BrandResponse> updateBrand(@PathVariable Integer id, @RequestBody BrandRequest request) {
        return ResponseEntity.ok(brandService.updateBrand(id, request));
    }

    // ==========================================
    // 4. API Xóa Brand (DELETE)
    // ==========================================
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<?> deleteBrand(@PathVariable Integer id) {
        try {
            brandService.deleteBrand(id);
            return ResponseEntity.ok().body("{\"message\": \"Xóa thành công\"}");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("{\"error\": \"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"error\": \"Lỗi máy chủ khi xóa thương hiệu.\"}");
        }
    }

    // ==========================================
    // 5. API Upload Brand Logo
    // ==========================================
    @PostMapping("/upload-logo")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<?> uploadBrandLogo(@RequestParam("file") MultipartFile file) {
        try {
            String uploadedUrl = r2StorageService.uploadBrandImage(file);
            Map<String, String> response = new HashMap<>();
            response.put("url", uploadedUrl);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to upload brand logo to R2", e);
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Lỗi khi upload ảnh logo lên hệ thống lưu trữ"));
        }
    }
}
