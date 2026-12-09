package com.velaro.velaro_backend.notification.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "NotificationCampaign")
public class NotificationCampaign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "campaignId")
    private Integer campaignId;

    @Column(name = "title", nullable = false, length = 255)
    private String title;

    @Column(name = "message", nullable = false, columnDefinition = "text")
    private String message;

    @Column(name = "actionUrl", length = 500)
    private String actionUrl;

    @Column(name = "targetRole", nullable = false, length = 30)
    private String targetRole = "CUSTOMER";

    @Column(name = "sendInApp", nullable = false)
    private Boolean sendInApp = true;

    @Column(name = "sendEmail", nullable = false)
    private Boolean sendEmail = false;

    @Column(name = "templateCode", length = 100)
    private String templateCode;

    @Column(name = "templateParams", columnDefinition = "text")
    private String templateParams;

    @Column(name = "status", nullable = false, length = 20)
    private String status = "DRAFT";

    @Column(name = "lastProcessedAccountId", nullable = false)
    private Integer lastProcessedAccountId = 0;

    @Column(name = "totalTargets", nullable = false)
    private Integer totalTargets = 0;

    @Column(name = "sentCount", nullable = false)
    private Integer sentCount = 0;

    @Column(name = "createdBy")
    private Integer createdBy;

    @Column(name = "scheduledAt")
    private LocalDateTime scheduledAt;

    @Column(name = "startedAt")
    private LocalDateTime startedAt;

    @Column(name = "completedAt")
    private LocalDateTime completedAt;

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updatedAt", nullable = false)
    private LocalDateTime updatedAt;
}
