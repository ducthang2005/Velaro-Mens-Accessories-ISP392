package com.velaro.velaro_backend.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReviewResponse {

    private int reviewId;
    private int productId;
    private int accountId;
    private String accountName;
    private String accountEmail;
    private String accountAvatar;
    private Short rating;
    private String comment;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}