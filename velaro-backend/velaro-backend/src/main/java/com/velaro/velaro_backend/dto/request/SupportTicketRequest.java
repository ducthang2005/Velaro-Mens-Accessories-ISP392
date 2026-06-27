package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class SupportTicketRequest {
    private String title;
    private String content;
    private String imageUrl;   // URL sau khi upload R2 xong
    private Integer orderId;   // nullable
}