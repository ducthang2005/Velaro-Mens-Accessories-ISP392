package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.*;
import com.velaro.velaro_backend.dto.response.*;

import com.velaro.velaro_backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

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
        return ResponseEntity.ok(productService.createVariant(request));
    }

    @PutMapping("/variants/{variantId}")
    public ResponseEntity<ProductVariantResponse> updateVariant(@PathVariable int variantId, @RequestBody ProductVariantRequest request) {
        return ResponseEntity.ok(productService.updateVariant(variantId, request));
    }

    @DeleteMapping("/variants/{variantId}")
    public ResponseEntity<Void> deleteVariant(@PathVariable int variantId) {
        productService.deleteVariant(variantId);
        return ResponseEntity.noContent().build();
    }
}