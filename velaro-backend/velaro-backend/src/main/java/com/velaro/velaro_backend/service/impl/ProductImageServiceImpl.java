package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.ProductImage;
import com.velaro.velaro_backend.repository.ProductImageRepository;
import com.velaro.velaro_backend.repository.ProductRepository;
import com.velaro.velaro_backend.service.ProductImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.LinkedHashMap;

@Service
@RequiredArgsConstructor
public class ProductImageServiceImpl implements ProductImageService {

    private final S3Client s3Client;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    @Value("${cloudflare.r2.productBucketName}")
    private String bucketName;

    @Value("${cloudflare.r2.productPublicUrl}")
    private String publicUrl;

    @Override
    @CacheEvict(value = {"products", "productDetail"}, allEntries = true)
    public String uploadImage(int productId, MultipartFile file, boolean isThumbnail) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

        try {
            String ext = getExtension(file.getOriginalFilename());
            String key = UUID.randomUUID() + "." + ext;

            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType(file.getContentType())
                    .build();

            s3Client.putObject(request, RequestBody.fromBytes(file.getBytes()));

            String imageUrl = publicUrl + "/" + key;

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

        } catch (Exception e) {
            throw new RuntimeException("Upload failed: " + e.getMessage());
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

        // Delete physical file from Cloudflare R2
        String imageUrl = image.getImageUrl();
        if (imageUrl != null && imageUrl.startsWith(publicUrl)) {
            String key = imageUrl.substring(publicUrl.length() + 1);
            try {
                software.amazon.awssdk.services.s3.model.DeleteObjectRequest deleteReq = 
                    software.amazon.awssdk.services.s3.model.DeleteObjectRequest.builder()
                        .bucket(bucketName)
                        .key(key)
                        .build();
                s3Client.deleteObject(deleteReq);
            } catch (Exception e) {
                System.err.println("Failed to delete product image from R2: " + e.getMessage());
            }
        }

        productImageRepository.delete(image);
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains("."))
            return "jpg";
        return filename.substring(filename.lastIndexOf(".") + 1);
    }
}