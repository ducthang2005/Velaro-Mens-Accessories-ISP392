package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.*;
import com.velaro.velaro_backend.dto.response.*;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.*;
import com.velaro.velaro_backend.service.InventoryService;
import com.velaro.velaro_backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductImageRepository productImageRepository;
    private final ReviewRepository reviewRepository;
    private final InventoryService inventoryService;
    private final InventoryRepository inventoryRepository;
    // ===== PRODUCT =====

    @Override
    @Cacheable(value = "products", unless = "#result == null || #result.isEmpty()")
    public List<ProductResponse> getAllProducts() {
        List<Product> products = productRepository.findAll().stream()
                .filter(p -> !"inactive".equals(p.getStatus()))
                .collect(Collectors.toList());
        if (products.isEmpty())
            return new ArrayList<>();

        List<Integer> productIds = products.stream().map(Product::getProductId).toList();

        // Bulk fetch
        java.util.Map<Integer, List<ProductImage>> imagesMap = productImageRepository
                .findByProductProductIdIn(productIds)
                .stream().collect(Collectors.groupingBy(img -> img.getProduct().getProductId()));

        List<ProductVariant> allVariants = variantRepository.findByProductProductIdIn(productIds);
        java.util.Map<Integer, List<ProductVariant>> variantsMap = allVariants.stream()
                .collect(Collectors.groupingBy(v -> v.getProduct().getProductId()));
        List<Integer> allVariantIds = allVariants.stream()
                .map(ProductVariant::getVariantId)
                .toList();
        Map<Integer, Integer> stockMap = fetchStockMap(allVariantIds);

        java.util.Map<Integer, Object[]> reviewsMap = reviewRepository.getReviewStatsByProductIds(productIds)
                .stream().collect(Collectors.toMap(
                        row -> (Integer) row[0],
                        row -> row));

        return products.stream().map(p -> {
            int pid = p.getProductId();
            List<ProductImage> images = imagesMap.getOrDefault(pid, List.of());
            List<ProductVariant> variants = variantsMap.getOrDefault(pid, List.of());
            Object[] reviewStats = reviewsMap.get(pid);

            Double avgRating = reviewStats != null && reviewStats[1] != null ? ((Number) reviewStats[1]).doubleValue()
                    : 0.0;
            Long reviewCount = reviewStats != null && reviewStats[2] != null ? ((Number) reviewStats[2]).longValue()
                    : 0L;

            return buildProductResponse(p, images, variants, avgRating, reviewCount, stockMap);
        }).collect(Collectors.toList());
    }

    @Override
    @Cacheable(value = "productDetail", key = "#id")
    public ProductResponse getProductById(int id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));
        return toProductResponse(product);
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public ProductResponse createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found"));

        Product product = new Product();
        product.setCategory(category);
        product.setBrand(brand);
        product.setProductName(request.getProductName());
        product.setDescription(request.getDescription());
        product.setStatus(request.getStatus() != null ? request.getStatus() : "active");
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());

        return toProductResponse(productRepository.save(product));
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public ProductResponse updateProduct(int id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found"));

        product.setCategory(category);
        product.setBrand(brand);
        product.setProductName(request.getProductName());
        product.setDescription(request.getDescription());
        if (request.getStatus() != null)
            product.setStatus(request.getStatus());
        product.setUpdatedAt(LocalDateTime.now());

        return toProductResponse(productRepository.save(product));
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public void deleteProduct(int id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));

        product.setStatus("inactive");
        product.setUpdatedAt(LocalDateTime.now());
        productRepository.save(product);
    }

    // ===== VARIANT =====

    @Override
    public List<ProductVariantResponse> getVariantsByProductId(int productId) {
        List<ProductVariant> activeVariants = variantRepository.findByProductProductId(productId)
                .stream()
                .filter(v -> !"deleted".equals(v.getStatus()))
                .toList();
        List<Integer> variantIds = activeVariants.stream()
                .map(ProductVariant::getVariantId)
                .toList();
        Map<Integer, Integer> stockMap = fetchStockMap(variantIds);
        return activeVariants.stream()
                .map(v -> toVariantResponse(v, stockMap.getOrDefault(v.getVariantId(), 0)))
                .collect(Collectors.toList());
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public ProductVariantResponse createVariant(ProductVariantRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (request.getSku() != null && !request.getSku().trim().isEmpty()
                && variantRepository.existsBySku(request.getSku()))
            throw new RuntimeException("SKU already exists: " + request.getSku());

        ProductVariant variant = new ProductVariant();
        variant.setProduct(product);
        variant.setSku(request.getSku());
        variant.setSize(request.getSize());
        variant.setColor(request.getColor());
        variant.setPrice(request.getPrice());
        variant.setWeight(request.getWeight());
        variant.setStatus(request.getStatus() != null ? request.getStatus() : "active");

        ProductVariant savedVariant = variantRepository.save(variant);
        inventoryService.initializeInventoryForVariant(savedVariant.getVariantId());

        return toVariantResponse(savedVariant);
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public ProductVariantResponse updateVariant(int variantId, ProductVariantRequest request) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found: " + variantId));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        variant.setProduct(product);
        if (request.getSku() != null && !request.getSku().trim().isEmpty()
                && !request.getSku().equals(variant.getSku())
                && variantRepository.existsBySku(request.getSku())) {
            throw new RuntimeException("SKU already exists: " + request.getSku());
        }
        variant.setSku(request.getSku());
        variant.setSize(request.getSize());
        variant.setColor(request.getColor());
        variant.setPrice(request.getPrice());
        variant.setWeight(request.getWeight());
        if (request.getStatus() != null)
            variant.setStatus(request.getStatus());

        return toVariantResponse(variantRepository.save(variant));
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public void deleteVariant(int variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found: " + variantId));
        variant.setStatus("deleted");
        if (variant.getSku() != null) {
            String newSku = variant.getSku() + "_del_" + System.currentTimeMillis();
            if (newSku.length() > 100)
                newSku = newSku.substring(0, 100);
            variant.setSku(newSku);
        }
        variantRepository.save(variant);
    }

    @Override
    public AutocompleteResponse autocomplete(String keyword, int productLimit) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return new AutocompleteResponse(List.of(), List.of());
        }

        String searchKey = keyword.trim();
        int maxProducts = productLimit > 0 ? productLimit : 4;

        List<Product> matched = productRepository.searchByNameAndStatus(
                searchKey, "active", PageRequest.of(0, 10));

        if (matched.isEmpty()) {
            return new AutocompleteResponse(List.of(), List.of());
        }

        List<String> suggestions = matched.stream()
                .map(Product::getProductName)
                .filter(Objects::nonNull)
                .distinct()
                .limit(5)
                .collect(Collectors.toList());

        List<Product> previewProducts = matched.stream()
                .limit(maxProducts)
                .collect(Collectors.toList());

        List<Integer> previewIds = previewProducts.stream()
                .map(Product::getProductId)
                .collect(Collectors.toList());

        Map<Integer, List<ProductImage>> imagesMap = productImageRepository
                .findByProductProductIdIn(previewIds)
                .stream()
                .collect(Collectors.groupingBy(img -> img.getProduct().getProductId()));

        Map<Integer, List<ProductVariant>> variantsMap = variantRepository
                .findByProductProductIdIn(previewIds)
                .stream()
                .collect(Collectors.groupingBy(v -> v.getProduct().getProductId()));

        List<ProductPreviewDTO> previewDtos = previewProducts.stream().map(p -> {
            int pid = p.getProductId();
            List<ProductImage> imgs = imagesMap.getOrDefault(pid, List.of());
            String thumb = imgs.stream()
                    .filter(ProductImage::isThumbnail)
                    .map(ProductImage::getImageUrl)
                    .findFirst()
                    .orElse(imgs.isEmpty() ? null : imgs.get(0).getImageUrl());

            List<ProductVariant> vars = variantsMap.getOrDefault(pid, List.of());
            BigDecimal minPrice = vars.stream()
                    .filter(v -> !"deleted".equals(v.getStatus()))
                    .map(ProductVariant::getPrice)
                    .filter(Objects::nonNull)
                    .min(BigDecimal::compareTo)
                    .orElse(BigDecimal.ZERO);

            return ProductPreviewDTO.builder()
                    .id(pid)
                    .productName(p.getProductName())
                    .minPrice(minPrice)
                    .thumbnailUrl(thumb)
                    .build();
        }).collect(Collectors.toList());

        return AutocompleteResponse.builder()
                .suggestions(suggestions)
                .products(previewDtos)
                .build();
    }

    // ===== MAPPERS =====

    private Map<Integer, Integer> fetchStockMap(Collection<Integer> variantIds) {
        if (variantIds == null || variantIds.isEmpty()) {
            return Map.of();
        }
        return inventoryRepository.findQuantitiesByVariantIds(variantIds).stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).intValue(),
                        row -> row[1] != null ? ((Number) row[1]).intValue() : 0,
                        (a, b) -> a));
    }

    private ProductResponse toProductResponse(Product p) {
        List<ProductImage> images = productImageRepository.findByProductProductId(p.getProductId());
        var variants = variantRepository.findByProductProductId(p.getProductId())
                .stream().filter(v -> !"deleted".equals(v.getStatus())).collect(Collectors.toList());
        Map<Integer, Integer> stockMap = fetchStockMap(
                variants.stream().map(ProductVariant::getVariantId).toList());
        Double avgRating = reviewRepository.getAverageRatingByProductId(p.getProductId());
        Long reviewCount = reviewRepository.countByProductProductId(p.getProductId());
        return buildProductResponse(p, images, variants, avgRating != null ? avgRating : 0.0, reviewCount, stockMap);
    }

    private ProductResponse buildProductResponse(Product p, List<ProductImage> images, List<ProductVariant> variants,
            Double avgRating, Long reviewCount, Map<Integer, Integer> stockMap) {
        ProductResponse res = new ProductResponse();
        res.setProductId(p.getProductId());
        res.setCategoryName(p.getCategory().getCategoryName());
        res.setBrandName(p.getBrand().getBrandName());
        res.setProductName(p.getProductName());
        res.setDescription(p.getDescription());
        res.setStatus(p.getStatus());
        res.setCreatedAt(p.getCreatedAt());
        res.setUpdatedAt(p.getUpdatedAt());

        res.setImageUrl(
                images.stream()
                        .filter(ProductImage::isThumbnail)
                        .map(ProductImage::getImageUrl)
                        .findFirst()
                        .orElse(images.isEmpty() ? null : images.get(0).getImageUrl()));

        res.setImages(
                images.stream()
                        .map(ProductImage::getImageUrl)
                        .collect(Collectors.toList()));

        res.setMinPrice(
                variants.stream()
                        .map(ProductVariant::getPrice)
                        .min(java.math.BigDecimal::compareTo)
                        .orElse(java.math.BigDecimal.ZERO));

        int totalStock = variants.stream()
                .mapToInt(v -> stockMap.getOrDefault(v.getVariantId(), 0))
                .sum();
        res.setTotalStock(totalStock);

        res.setAverageRating(avgRating);
        res.setReviewCount(reviewCount);

        return res;
    }

    private ProductVariantResponse toVariantResponse(ProductVariant v) {
        int stockQty = inventoryService.getInventoryByVariantId(v.getVariantId()).getQuantity();
        return toVariantResponse(v, stockQty);
    }

    private ProductVariantResponse toVariantResponse(ProductVariant v, int stockQty) {
        ProductVariantResponse res = new ProductVariantResponse();
        res.setVariantId(v.getVariantId());
        res.setProductId(v.getProduct().getProductId());
        res.setProductName(v.getProduct().getProductName());
        res.setSku(v.getSku());
        res.setSize(v.getSize());
        res.setColor(v.getColor());
        res.setPrice(v.getPrice());
        res.setWeight(v.getWeight());
        res.setStockQuantity(stockQty);
        res.setStatus(v.getStatus());
        return res;
    }
}