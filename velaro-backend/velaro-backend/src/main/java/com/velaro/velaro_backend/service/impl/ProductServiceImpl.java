package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.*;
import com.velaro.velaro_backend.dto.response.*;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.*;
import com.velaro.velaro_backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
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
    // ===== PRODUCT =====

    @Override
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll()
                .stream().map(this::toProductResponse).collect(Collectors.toList());
    }

    @Override
    public ProductResponse getProductById(int id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));
        return toProductResponse(product);
    }

    @Override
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
        return variantRepository.findByProductProductId(productId)
                .stream().map(this::toVariantResponse).collect(Collectors.toList());
    }

    @Override
    public ProductVariantResponse createVariant(ProductVariantRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (variantRepository.existsBySku(request.getSku()))
            throw new RuntimeException("SKU already exists: " + request.getSku());

        ProductVariant variant = new ProductVariant();
        variant.setProduct(product);
        variant.setSku(request.getSku());
        variant.setSize(request.getSize());
        variant.setColor(request.getColor());
        variant.setPrice(request.getPrice());
        variant.setWeight(request.getWeight());
        variant.setStatus(request.getStatus() != null ? request.getStatus() : "active");

        return toVariantResponse(variantRepository.save(variant));
    }

    @Override
    public ProductVariantResponse updateVariant(int variantId, ProductVariantRequest request) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found: " + variantId));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        variant.setProduct(product);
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
    public void deleteVariant(int variantId) {
        variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found: " + variantId));
        variantRepository.deleteById(variantId);
    }

    // ===== MAPPERS =====

    private ProductResponse toProductResponse(Product p) {
        ProductResponse res = new ProductResponse();
        res.setProductId(p.getProductId());
        res.setCategoryName(p.getCategory().getCategoryName());
        res.setBrandName(p.getBrand().getBrandName());
        res.setProductName(p.getProductName());
        res.setDescription(p.getDescription());
        res.setStatus(p.getStatus());
        res.setCreatedAt(p.getCreatedAt());
        res.setUpdatedAt(p.getUpdatedAt());

        List<ProductImage> images = productImageRepository.findByProductProductId(p.getProductId());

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

        var variants = variantRepository.findByProductProductId(p.getProductId());
        res.setMinPrice(
                variants.stream()
                        .map(ProductVariant::getPrice)
                        .min(java.math.BigDecimal::compareTo)
                        .orElse(java.math.BigDecimal.ZERO));

        // Lấy rating và review count
        Double avgRating = reviewRepository.getAverageRatingByProductId(p.getProductId());
        Long reviewCount = reviewRepository.countByProductProductId(p.getProductId());
        res.setAverageRating(avgRating != null ? avgRating : 0.0);
        res.setReviewCount(reviewCount);

        return res;
    }

    private ProductVariantResponse toVariantResponse(ProductVariant v) {
        ProductVariantResponse res = new ProductVariantResponse();
        res.setVariantId(v.getVariantId());
        res.setProductId(v.getProduct().getProductId());
        res.setProductName(v.getProduct().getProductName());
        res.setSku(v.getSku());
        res.setSize(v.getSize());
        res.setColor(v.getColor());
        res.setPrice(v.getPrice());
        res.setWeight(v.getWeight());
        res.setStatus(v.getStatus());
        return res;
    }
}