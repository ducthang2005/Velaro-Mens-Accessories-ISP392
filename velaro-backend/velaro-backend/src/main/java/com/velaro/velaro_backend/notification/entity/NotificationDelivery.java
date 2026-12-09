package com.velaro.velaro_backend.notification.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "NotificationDelivery")
public class NotificationDelivery {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "deliveryId")
    private Long deliveryId;

    @Column(name = "notificationId")
    private Integer notificationId;

    @Column(name = "accountId")
    private Integer accountId;

    @Column(name = "channel", nullable = false, length = 20)
    private String channel = "EMAIL";

    @Column(name = "recipientEmail", nullable = false, length = 255)
    private String recipientEmail;

    @Column(name = "recipientName", length = 255)
    private String recipientName;

    @Column(name = "replyToEmail", length = 255)
    private String replyToEmail;

    @Column(name = "subject", nullable = false, length = 255)
    private String subject;

    @Column(name = "templateCode", nullable = false, length = 100)
    private String templateCode;

    @Column(name = "templateParams", nullable = false, columnDefinition = "text")
    private String templateParams = "{}";

    @Column(name = "dedupKey", length = 150)
    private String dedupKey;

    @Column(name = "status", nullable = false, length = 20)
    private String status = "PENDING";

    @Column(name = "retryCount", nullable = false)
    private Integer retryCount = 0;

    @Column(name = "maxRetries", nullable = false)
    private Integer maxRetries = 4;

    @Column(name = "isRetryable", nullable = false)
    private Boolean isRetryable = true;

    @Column(name = "nextRetryAt", nullable = false)
    private LocalDateTime nextRetryAt;

    @Column(name = "lockedAt")
    private LocalDateTime lockedAt;

    @Column(name = "providerMessageId", length = 150)
    private String providerMessageId;

    @Column(name = "lastError", columnDefinition = "text")
    private String lastError;

    @Column(name = "sentAt")
    private LocalDateTime sentAt;

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updatedAt", nullable = false)
    private LocalDateTime updatedAt;
}
