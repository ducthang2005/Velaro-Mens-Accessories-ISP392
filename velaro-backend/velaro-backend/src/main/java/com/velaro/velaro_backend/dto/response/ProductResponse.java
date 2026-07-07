package com.velaro.velaro_backend.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
@Data
public class ProductResponse {

    private int productId;
    private String categoryName;
    private String brandName;
    private String productName;
    private String description;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String imageUrl; // ảnh thumbnail, dùng cho trang danh sách
    private List<String> images; // tất cả ảnh (thumbnail + gallery), dùng cho trang chi tiết

    private BigDecimal minPrice;
    private Double averageRating;
    private Long reviewCount;
    private int totalStock;
}