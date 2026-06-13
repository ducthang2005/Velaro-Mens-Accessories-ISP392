package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.ProductImage;
import com.velaro.velaro_backend.repository.ProductImageRepository;
import com.velaro.velaro_backend.repository.ProductRepository;
import com.velaro.velaro_backend.service.ProductImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductImageServiceImpl implements ProductImageService {

    private final S3Client s3Client;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    @Value("${cloudflare.r2.bucketName}")
    private String bucketName;

    @Value("${cloudflare.r2.publicUrl}")
    private String publicUrl;

    @Override
    public String uploadImage(int productId, MultipartFile file, boolean isThumbnail) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

        try {
            String ext = getExtension(file.getOriginalFilename());
            String key = "products/" + productId + "/" + UUID.randomUUID() + "." + ext;

            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType(file.getContentType())
                    .build();

            s3Client.putObject(request, RequestBody.fromBytes(file.getBytes()));

            String imageUrl = publicUrl + "/" + key;

            ProductImage image = new ProductImage();
            image.setProduct(product);
            image.setImageUrl(imageUrl);
            image.setAltText(file.getOriginalFilename());
            image.setIsThumbnail(isThumbnail ? (byte) 1 : (byte) 0);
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

    private String getExtension(String filename) {
        if (filename == null || !filename.contains("."))
            return "jpg";
        return filename.substring(filename.lastIndexOf(".") + 1);
    }
}