package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.service.ProductImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductImageController {

    private final ProductImageService productImageService;

    @PostMapping("/{productId}/images")
    public ResponseEntity<Map<String, String>> uploadImage(
            @PathVariable int productId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "isThumbnail", defaultValue = "false") boolean isThumbnail) {

        String url = productImageService.uploadImage(productId, file, isThumbnail);
        return ResponseEntity.ok(Map.of("imageUrl", url));
    }

    @GetMapping("/{productId}/images")
    public ResponseEntity<List<String>> getImages(@PathVariable int productId) {
        return ResponseEntity.ok(productImageService.getImagesByProductId(productId));
    }
}