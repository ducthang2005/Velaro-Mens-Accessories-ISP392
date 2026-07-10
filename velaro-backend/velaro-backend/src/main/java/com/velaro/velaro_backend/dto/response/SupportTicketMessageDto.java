package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SupportTicketMessageDto {
    private int messageId;
    private String senderType; // CUSTOMER | STAFF
    private String senderName;
    private String content;
    private String imageUrl;
    private LocalDateTime createdAt;
}