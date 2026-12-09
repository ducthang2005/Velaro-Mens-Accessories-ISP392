package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "Notification")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notificationId")
    private int notificationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accountId", nullable = false)
    private Account account;

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "message", columnDefinition = "text")
    private String message;

    @Column(name = "type", length = 50)
    private String type;

    @Column(name = "category", nullable = false, length = 30)
    private String category = "SYSTEM";

    @Column(name = "actionUrl", length = 500)
    private String actionUrl;

    @Column(name = "referenceType", length = 50)
    private String referenceType;

    @Column(name = "referenceId", length = 100)
    private String referenceId;

    @Column(name = "metadata", columnDefinition = "text")
    private String metadata;

    @Column(name = "dedupKey", length = 150)
    private String dedupKey;

    @Column(name = "isMandatory", nullable = false)
    private Boolean isMandatory = false;

    @Column(name = "isRead")
    private Boolean isRead = false;

    @Column(name = "readAt")
    private LocalDateTime readAt;

    @Column(name = "campaignId")
    private Integer campaignId;

    @Column(name = "createdAt")
    private LocalDateTime createdAt;
}
