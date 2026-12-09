package com.velaro.velaro_backend.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CampaignResponseDTO {
    private Integer campaignId;
    private String title;
    private String message;
    private String actionUrl;
    private String targetRole;
    private boolean sendInApp;
    private boolean sendEmail;
    private String status;
    private int totalTargets;
    private int sentCount;
    private LocalDateTime scheduledAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;
}
