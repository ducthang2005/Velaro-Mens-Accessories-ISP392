package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class SupportTicketResponse {
    private int ticketId;
    private String customerName;
    private String customerEmail;
    private String title;
    private String content;
    private String imageUrl;
    private String status;
    private String source;
    private boolean guestTicket;
    private String orderCode; // nullable
    private LocalDateTime createdAt;
    private LocalDateTime lastMessageAt;
    private String lastMessagePreview;
    private String staffReply;
    private LocalDateTime repliedAt;
    private List<SupportTicketMessageDto> messages;
    private String lastStaffName;
}
