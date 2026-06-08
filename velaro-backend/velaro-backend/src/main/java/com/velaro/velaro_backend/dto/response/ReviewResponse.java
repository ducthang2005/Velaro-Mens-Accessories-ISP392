package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class ReviewResponse {
    private int reviewId;
    private int accountId;
    private int productId;
    private byte rating;
    private String comment;
    private Timestamp created_at;
}