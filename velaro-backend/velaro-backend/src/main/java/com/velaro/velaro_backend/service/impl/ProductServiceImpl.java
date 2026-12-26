package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.*;
import com.velaro.velaro_backend.dto.response.*;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.*;
import com.velaro.velaro_backend.service.InventoryService;
import com.velaro.velaro_backend.service.ProductService;
import com.velaro.velaro_backend.service.SecurityLogService;
import com.velaro.velaro_backend.util.VietnameseSearchUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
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
    private final SecurityLogService securityLogService;
    // ===== PRODUCT =====

    @Override
    @Cacheable(value = "products", unless = "#result == null || #result.isEmpty()")
    public List<ProductResponse> getAllProducts() {
        List<Product> products = productRepository.findAllActiveWithCategoryAndBrand();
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
        if (securityLogService != null) {
            securityLogService.logCurrentActorAction(
                    "PRODUCT_DELETE",
                    "Ẩn/xóa sản phẩm #" + id + " (" + product.getProductName() + ")",
                    null
            );
        }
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
        BigDecimal oldPrice = variant.getPrice();
        variant.setSku(request.getSku());
        variant.setSize(request.getSize());
        variant.setColor(request.getColor());
        variant.setPrice(request.getPrice());
        variant.setWeight(request.getWeight());
        if (request.getStatus() != null)
            variant.setStatus(request.getStatus());

        ProductVariant saved = variantRepository.save(variant);
        if (securityLogService != null
                && oldPrice != null
                && request.getPrice() != null
                && oldPrice.compareTo(request.getPrice()) != 0) {
            securityLogService.logCurrentActorAction(
                    "PRODUCT_UPDATE_PRICE",
                    "Biến thể #" + variantId + " (" + saved.getSku() + "): đổi giá từ " + oldPrice + " thành " + request.getPrice(),
                    null
            );
        }
        return toVariantResponse(saved);
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public void deleteVariant(int variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found: " + variantId));
        String oldSku = variant.getSku();
        variant.setStatus("deleted");
        if (oldSku != null) {
            String newSku = oldSku + "_del_" + System.currentTimeMillis();
            if (newSku.length() > 100)
                newSku = newSku.substring(0, 100);
            variant.setSku(newSku);
        }
        variantRepository.save(variant);
        if (securityLogService != null) {
            securityLogService.logCurrentActorAction(
                    "PRODUCT_DELETE",
                    "Xóa biến thể #" + variantId + " (SKU: " + oldSku + ")",
                    null
            );
        }
    }

    private static final int RELATED_SAME_CATEGORY_SCORE = 50;
    private static final int RELATED_SAME_BRAND_SCORE = 25;
    private static final int RELATED_TOKEN_SCORE = 5;
    private static final int RELATED_TOKEN_MAX_SCORE = 20;
    private static final int MAX_RECOMMENDATION_LIMIT = 12;

    @Override
    public AutocompleteResponse autocomplete(String keyword, int productLimit) {
        if (VietnameseSearchUtil.normalize(keyword).isEmpty()) {
            return new AutocompleteResponse(List.of(), List.of(), List.of());
        }

        int maxProducts = productLimit > 0 ? Math.min(productLimit, MAX_RECOMMENDATION_LIMIT) : 4;
        List<Product> activeProducts = getStrictActiveProducts();
        List<Product> matched = rankMatchingProducts(activeProducts, keyword);

        List<String> suggestions = matched.stream()
                .map(Product::getProductName)
                .filter(Objects::nonNull)
                .distinct()
                .limit(5)
                .collect(Collectors.toList());

        List<Product> previewProducts = matched.stream()
                .limit(maxProducts)
                .collect(Collectors.toList());

        Set<Integer> excludedIds = previewProducts.stream()
                .map(Product::getProductId)
                .collect(Collectors.toCollection(HashSet::new));

        List<Product> anchors = matched.stream().limit(3).toList();
        List<Product> relatedProducts = selectRelatedProducts(activeProducts, anchors, excludedIds, 4);

        List<Integer> allIds = new ArrayList<>(previewProducts.size() + relatedProducts.size());
        previewProducts.forEach(p -> allIds.add(p.getProductId()));
        relatedProducts.forEach(p -> allIds.add(p.getProductId()));

        if (allIds.isEmpty()) {
            return new AutocompleteResponse(suggestions, List.of(), List.of());
        }

        Map<Integer, List<ProductImage>> imagesMap = productImageRepository
                .findByProductProductIdIn(allIds)
                .stream()
                .collect(Collectors.groupingBy(img -> img.getProduct().getProductId()));

        Map<Integer, List<ProductVariant>> variantsMap = variantRepository
                .findByProductProductIdIn(allIds)
                .stream()
                .collect(Collectors.groupingBy(v -> v.getProduct().getProductId()));

        List<ProductPreviewDTO> previewDtos = previewProducts.stream()
                .map(p -> toPreviewDto(p, imagesMap, variantsMap))
                .collect(Collectors.toList());

        List<ProductPreviewDTO> relatedDtos = relatedProducts.stream()
                .map(p -> toPreviewDto(p, imagesMap, variantsMap))
                .collect(Collectors.toList());

        return AutocompleteResponse.builder()
                .suggestions(suggestions)
                .products(previewDtos)
                .relatedProducts(relatedDtos)
                .build();
    }

    @Override
    public List<ProductResponse> getRecommendations(Integer productId, String keyword, List<Integer> excludeIds,
            int limit) {
        int maxItems = limit > 0 ? Math.min(limit, MAX_RECOMMENDATION_LIMIT) : 4;
        Set<Integer> excludedSet = new HashSet<>();
        if (excludeIds != null) {
            excludeIds.stream().filter(Objects::nonNull).forEach(excludedSet::add);
        }
        if (productId != null) {
            excludedSet.add(productId);
        }

        List<Product> activeProducts = getStrictActiveProducts();
        if (activeProducts.isEmpty()) {
            return List.of();
        }

        List<Product> anchors = new ArrayList<>();
        if (productId != null) {
            Product anchor = activeProducts.stream()
                    .filter(p -> p.getProductId() == productId)
                    .findFirst()
                    .orElseGet(() -> productRepository.findById(productId).orElse(null));
            if (anchor != null) {
                anchors.add(anchor);
            }
        } else if (!VietnameseSearchUtil.normalize(keyword).isEmpty()) {
            anchors.addAll(rankMatchingProducts(activeProducts, keyword).stream().limit(3).toList());
        }

        List<Product> selected = selectRelatedProducts(activeProducts, anchors, excludedSet, maxItems);
        if (selected.isEmpty()) {
            return List.of();
        }

        List<Integer> selectedIds = selected.stream().map(Product::getProductId).toList();
        Map<Integer, List<ProductImage>> imagesMap = productImageRepository
                .findByProductProductIdIn(selectedIds)
                .stream()
                .collect(Collectors.groupingBy(img -> img.getProduct().getProductId()));

        List<ProductVariant> variants = variantRepository.findByProductProductIdIn(selectedIds);
        Map<Integer, List<ProductVariant>> variantsMap = variants.stream()
                .filter(v -> !"deleted".equals(v.getStatus()))
                .collect(Collectors.groupingBy(v -> v.getProduct().getProductId()));

        Map<Integer, Integer> stockMap = fetchStockMap(
                variants.stream()
                        .filter(v -> !"deleted".equals(v.getStatus()))
                        .map(ProductVariant::getVariantId)
                        .toList());

        Map<Integer, Object[]> reviewsMap = reviewRepository.getReviewStatsByProductIds(selectedIds)
                .stream().collect(Collectors.toMap(
                        row -> (Integer) row[0],
                        row -> row,
                        (a, b) -> a));

        return selected.stream().map(p -> {
            int pid = p.getProductId();
            Object[] stats = reviewsMap.get(pid);
            Double avgRating = stats != null && stats[1] != null ? ((Number) stats[1]).doubleValue() : 0.0;
            Long reviewCount = stats != null && stats[2] != null ? ((Number) stats[2]).longValue() : 0L;
            return buildProductResponse(
                    p,
                    imagesMap.getOrDefault(pid, List.of()),
                    variantsMap.getOrDefault(pid, List.of()),
                    avgRating,
                    reviewCount,
                    stockMap);
        }).collect(Collectors.toList());
    }

    // shortcut: in-memory filtering over active products works for <5k catalog items, move to Postgres unaccent+pg_trgm or Meilisearch when catalog exceeds 5k products.
    private List<Product> getStrictActiveProducts() {
        return productRepository.findAllActiveWithCategoryAndBrand().stream()
                .filter(p -> "active".equalsIgnoreCase(p.getStatus()))
                .toList();
    }

    private List<Product> rankMatchingProducts(List<Product> activeProducts, String keyword) {
        record ScoredProduct(Product product, int score) {}
        return activeProducts.stream()
                .map(p -> new ScoredProduct(
                        p,
                        VietnameseSearchUtil.scoreProduct(
                                keyword,
                                p.getProductName(),
                                p.getBrand() != null ? p.getBrand().getBrandName() : null,
                                p.getCategory() != null ? p.getCategory().getCategoryName() : null,
                                p.getDescription())))
                .filter(sp -> sp.score() > 0)
                .sorted(Comparator.comparingInt(ScoredProduct::score).reversed()
                        .thenComparing(Comparator.comparingInt((ScoredProduct sp) -> sp.product().getProductId()).reversed()))
                .map(ScoredProduct::product)
                .toList();
    }

    private List<Product> selectRelatedProducts(List<Product> activeProducts, List<Product> anchors,
            Set<Integer> excludedIds, int limit) {
        if (limit <= 0 || activeProducts.isEmpty()) {
            return List.of();
        }

        Set<Integer> anchorCategoryIds = new HashSet<>();
        Set<Integer> anchorBrandIds = new HashSet<>();
        Set<String> anchorTokens = new HashSet<>();

        for (Product anchor : anchors) {
            if (anchor.getCategory() != null) {
                anchorCategoryIds.add(anchor.getCategory().getCategoryId());
            }
            if (anchor.getBrand() != null) {
                anchorBrandIds.add(anchor.getBrand().getBrandId());
            }
            String normName = VietnameseSearchUtil.normalize(anchor.getProductName());
            for (String token : VietnameseSearchUtil.tokenize(normName)) {
                if (token.length() >= 2) {
                    anchorTokens.add(token);
                }
            }
        }

        List<Product> result = new ArrayList<>(limit);
        Set<Integer> pickedIds = new HashSet<>();

        if (!anchors.isEmpty()) {
            record RelatedCandidate(Product product, int score) {}
            List<RelatedCandidate> scored = new ArrayList<>();

            for (Product candidate : activeProducts) {
                if (excludedIds.contains(candidate.getProductId())) {
                    continue;
                }
                int score = 0;
                if (candidate.getCategory() != null
                        && anchorCategoryIds.contains(candidate.getCategory().getCategoryId())) {
                    score += RELATED_SAME_CATEGORY_SCORE;
                }
                if (candidate.getBrand() != null
                        && anchorBrandIds.contains(candidate.getBrand().getBrandId())) {
                    score += RELATED_SAME_BRAND_SCORE;
                }
                if (!anchorTokens.isEmpty()) {
                    String candNormName = VietnameseSearchUtil.normalize(candidate.getProductName());
                    int tokenHits = 0;
                    for (String token : anchorTokens) {
                        if (candNormName.contains(token)) {
                            tokenHits += RELATED_TOKEN_SCORE;
                            if (tokenHits >= RELATED_TOKEN_MAX_SCORE) {
                                tokenHits = RELATED_TOKEN_MAX_SCORE;
                                break;
                            }
                        }
                    }
                    score += tokenHits;
                }
                if (score > 0) {
                    scored.add(new RelatedCandidate(candidate, score));
                }
            }

            scored.sort(Comparator.comparingInt(RelatedCandidate::score).reversed()
                    .thenComparing(Comparator.comparingInt((RelatedCandidate c) -> c.product().getProductId()).reversed()));

            for (RelatedCandidate rc : scored) {
                if (result.size() >= limit) {
                    break;
                }
                result.add(rc.product());
                pickedIds.add(rc.product().getProductId());
            }
        }

        if (result.size() < limit) {
            List<Product> fallback = activeProducts.stream()
                    .filter(p -> !excludedIds.contains(p.getProductId()) && !pickedIds.contains(p.getProductId()))
                    .sorted(Comparator.comparingInt(Product::getProductId).reversed())
                    .toList();
            for (Product p : fallback) {
                if (result.size() >= limit) {
                    break;
                }
                result.add(p);
            }
        }

        return result;
    }

    private ProductPreviewDTO toPreviewDto(Product p, Map<Integer, List<ProductImage>> imagesMap,
            Map<Integer, List<ProductVariant>> variantsMap) {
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
                .categoryName(p.getCategory() != null ? p.getCategory().getCategoryName() : null)
                .brandName(p.getBrand() != null ? p.getBrand().getBrandName() : null)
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