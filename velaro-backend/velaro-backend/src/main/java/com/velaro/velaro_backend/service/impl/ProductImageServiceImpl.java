package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.ProductImage;
import com.velaro.velaro_backend.repository.ProductImageRepository;
import com.velaro.velaro_backend.repository.ProductRepository;
import com.velaro.velaro_backend.service.ProductImageService;
import com.velaro.velaro_backend.service.R2StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductImageServiceImpl implements ProductImageService {

    private final R2StorageService r2StorageService;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public String uploadImage(int productId, MultipartFile file, boolean isThumbnail) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

        try {
            String imageUrl = r2StorageService.uploadProductImage(file);

            if (isThumbnail) {
                List<ProductImage> existingImages = productImageRepository.findByProductProductId(productId);
                for (ProductImage img : existingImages) {
                    if (img.isThumbnail()) {
                        img.setThumbnail(false);
                        productImageRepository.save(img);
                    }
                }
            }

            ProductImage image = new ProductImage();
            image.setProduct(product);
            image.setImageUrl(imageUrl);
            image.setAltText(file.getOriginalFilename());
            image.setThumbnail(isThumbnail);
            productImageRepository.save(image);

            return imageUrl;
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to upload product image for product {}", productId, e);
            throw new RuntimeException("Tải ảnh sản phẩm lên thất bại", e);
        }
    }

    @Override
    public List<String> getImagesByProductId(int productId) {
        return productImageRepository.findByProductProductId(productId)
                .stream()
                .map(ProductImage::getImageUrl)
                .collect(Collectors.toList());
    }

    @Override
    public List<Map<String, Object>> getImagesWithIdByProductId(int productId) {
        return productImageRepository.findByProductProductId(productId)
                .stream()
                .map(img -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("imageId", img.getImageId());
                    m.put("imageUrl", img.getImageUrl());
                    m.put("isThumbnail", img.isThumbnail());
                    return m;
                })
                .collect(Collectors.toList());
    }

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public void deleteImage(int imageId) {
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Image not found: " + imageId));

        String imageUrl = image.getImageUrl();
        productImageRepository.delete(image);
        r2StorageService.deleteProductImageByUrl(imageUrl);
    }
}
