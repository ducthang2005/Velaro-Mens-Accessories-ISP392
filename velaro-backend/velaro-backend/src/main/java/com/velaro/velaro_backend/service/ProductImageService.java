package com.velaro.velaro_backend.service;

import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface ProductImageService {
    String uploadImage(int productId, MultipartFile file, boolean isThumbnail);
    List<String> getImagesByProductId(int productId);
}