package com.velaro.velaro_backend.notification.dto;

import com.velaro.velaro_backend.dto.response.NotificationResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RealtimeEventPayload {
    private Integer accountId;
    private Set<String> targetRoles;
    private String eventName;
    private NotificationResponseDTO notification;
    private Map<String, Object> data;
}
