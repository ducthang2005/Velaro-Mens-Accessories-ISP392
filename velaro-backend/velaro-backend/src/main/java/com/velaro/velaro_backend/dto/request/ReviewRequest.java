package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class ReviewRequest {
    private Integer accountId;
    private Integer productId;
    private Byte rating;
    private String comment;
}