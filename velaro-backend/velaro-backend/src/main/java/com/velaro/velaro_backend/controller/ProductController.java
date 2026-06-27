package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.*;
import com.velaro.velaro_backend.dto.response.*;
import com.velaro.velaro_backend.entity.ProductVariant;
import com.velaro.velaro_backend.repository.ProductRepository;
import com.velaro.velaro_backend.repository.ProductVariantRepository;
import com.velaro.velaro_backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;
import com.velaro.velaro_backend.entity.ProductVariant;
import com.velaro.velaro_backend.repository.ProductRepository;
import com.velaro.velaro_backend.repository.ProductVariantRepository;
import java.util.Comparator;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.List;
import java.util.stream.Collectors;
import java.math.BigDecimal;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import com.velaro.velaro_backend.entity.ProductImage;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {
    // Thêm inject thêm 2 dependency này
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductService productService;

    // --- Product CRUD ---
    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAll() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getById(@PathVariable int id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @PostMapping
    public ResponseEntity<ProductResponse> create(@RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.createProduct(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> update(@PathVariable int id, @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // --- Variant ---
    @GetMapping("/{productId}/variants")
    public ResponseEntity<List<ProductVariantResponse>> getVariants(@PathVariable int productId) {
        return ResponseEntity.ok(productService.getVariantsByProductId(productId));
    }

    @PostMapping("/variants")
    public ResponseEntity<ProductVariantResponse> createVariant(@RequestBody ProductVariantRequest request) {
        if (request.getPrice() == null || request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá sản phẩm phải là số dương");
        }
        return ResponseEntity.ok(productService.createVariant(request));
    }

    @PutMapping("/variants/{variantId}")
    public ResponseEntity<ProductVariantResponse> updateVariant(@PathVariable int variantId,
            @RequestBody ProductVariantRequest request) {
        if (request.getPrice() == null || request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá sản phẩm phải là số dương");
        }
        return ResponseEntity.ok(productService.updateVariant(variantId, request));
    }

    @DeleteMapping("/variants/{variantId}")
    public ResponseEntity<Void> deleteVariant(@PathVariable int variantId) {
        productService.deleteVariant(variantId);
        return ResponseEntity.noContent().build();
    }

    // --- AI Chatbox Preview ---
    @GetMapping("/preview")
    public ResponseEntity<List<ProductResponse>> getProductPreviews(
            @RequestParam List<Integer> ids) {
        List<ProductResponse> previews = ids.stream()
                .map(id -> {
                    try {
                        return productService.getProductById(id);
                    } catch (Exception e) {
                        return null;
                    }
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
        return ResponseEntity.ok(previews);
    }
}