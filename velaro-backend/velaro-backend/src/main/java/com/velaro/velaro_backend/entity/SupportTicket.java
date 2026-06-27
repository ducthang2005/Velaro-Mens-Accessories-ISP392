package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "SupportTicket")
public class SupportTicket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ticketId")
    private int ticketId;

    @ManyToOne
    @JoinColumn(name = "accountId", nullable = false)
    private Account account;

    @ManyToOne
    @JoinColumn(name = "orderId")
    private Order order;

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "content", columnDefinition = "text")
    private String content;

    @Column(name = "imageUrl", length = 500)
    private String imageUrl;

    @Column(name = "status", length = 50)
    private String status = "OPEN"; // OPEN, IN_PROGRESS, CLOSED

    @Column(name = "createdAt")
    private LocalDateTime createdAt;
    @Column(name = "staffReply", columnDefinition = "text")
    private String staffReply;

    @Column(name = "repliedAt")
    private LocalDateTime repliedAt;
}