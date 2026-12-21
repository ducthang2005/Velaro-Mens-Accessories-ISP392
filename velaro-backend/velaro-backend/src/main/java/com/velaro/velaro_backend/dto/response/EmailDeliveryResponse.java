package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailDeliveryResponse {
    private Long deliveryId;
    private String recipientEmail;
    private String recipientName;
    private String subject;
    private String templateCode;
    private String status;
    private Integer retryCount;
    private Integer maxRetries;
    private Boolean isRetryable;
    private String lastError;
    private LocalDateTime nextRetryAt;
    private LocalDateTime sentAt;
    private LocalDateTime createdAt;
}
