package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "SupportTicketMessage")
public class SupportTicketMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "messageId")
    private int messageId;

    @ManyToOne
    @JoinColumn(name = "ticketId", nullable = false)
    private SupportTicket ticket;

    @Column(name = "senderType", length = 20, nullable = false)
    private String senderType; // CUSTOMER | STAFF

    @Column(name = "senderName", length = 255)
    private String senderName;

    @Column(name = "content", columnDefinition = "text", nullable = false)
    private String content;

    @Column(name = "imageUrl", length = 500)
    private String imageUrl;

    @Column(name = "createdAt")
    private LocalDateTime createdAt;
}