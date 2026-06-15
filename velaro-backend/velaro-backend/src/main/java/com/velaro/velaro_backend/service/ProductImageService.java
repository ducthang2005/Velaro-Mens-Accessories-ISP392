package com.velaro.velaro_backend.service;

import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

public interface ProductImageService {
    String uploadImage(int productId, MultipartFile file, boolean isThumbnail);
    List<String> getImagesByProductId(int productId);
    List<Map<String, Object>> getImagesWithIdByProductId(int productId);
    void deleteImage(int imageId);
}