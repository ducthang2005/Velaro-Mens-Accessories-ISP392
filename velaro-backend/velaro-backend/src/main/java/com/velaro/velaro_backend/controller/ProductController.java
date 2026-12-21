package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.*;
import com.velaro.velaro_backend.dto.response.*;
import com.velaro.velaro_backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.List;

import java.math.BigDecimal;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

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
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ProductResponse> create(@RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.createProduct(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ProductResponse> update(@PathVariable int id, @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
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
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ProductVariantResponse> createVariant(@RequestBody ProductVariantRequest request) {
        if (request.getPrice() == null || request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá sản phẩm phải là số dương");
        }
        return ResponseEntity.ok(productService.createVariant(request));
    }

    @PutMapping("/variants/{variantId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ProductVariantResponse> updateVariant(@PathVariable int variantId,
            @RequestBody ProductVariantRequest request) {
        if (request.getPrice() == null || request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá sản phẩm phải là số dương");
        }
        return ResponseEntity.ok(productService.updateVariant(variantId, request));
    }

    @DeleteMapping("/variants/{variantId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Void> deleteVariant(@PathVariable int variantId) {
        productService.deleteVariant(variantId);
        return ResponseEntity.noContent().build();
    }

    // --- Autocomplete Search ---
    @GetMapping("/autocomplete")
    public ResponseEntity<AutocompleteResponse> autocomplete(
            @RequestParam(name = "q", required = false, defaultValue = "") String q,
            @RequestParam(name = "limit", required = false, defaultValue = "4") int limit) {
        return ResponseEntity.ok(productService.autocomplete(q, limit));
    }

    // --- Related & Recent Product Recommendations ---
    @GetMapping("/recommendations")
    public ResponseEntity<List<ProductResponse>> getRecommendations(
            @RequestParam(name = "productId", required = false) Integer productId,
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "excludeIds", required = false) List<Integer> excludeIds,
            @RequestParam(name = "limit", required = false, defaultValue = "4") int limit) {
        return ResponseEntity.ok(productService.getRecommendations(productId, q, excludeIds, limit));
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
