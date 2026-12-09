package com.velaro.velaro_backend.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationPreferenceDto {
    private String category;
    private String displayName;
    private boolean optOutEligible;
    private boolean inAppEnabled;
    private boolean emailEnabled;
}
