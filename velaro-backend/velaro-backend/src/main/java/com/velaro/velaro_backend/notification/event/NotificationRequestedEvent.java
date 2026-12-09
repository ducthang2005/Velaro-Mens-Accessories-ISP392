package com.velaro.velaro_backend.notification.event;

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
public class NotificationRequestedEvent {
    private Integer accountId;
    private String recipientEmail;
    private String recipientName;
    private String replyToEmail;

    private String title;
    private String message;
    private String type;
    @Builder.Default
    private String category = "SYSTEM";

    private String actionUrl;
    private String referenceType;
    private String referenceId;
    private Map<String, Object> metadata;

    private String dedupKey;
    @Builder.Default
    private boolean mandatory = false;

    @Builder.Default
    private boolean sendInApp = true;
    @Builder.Default
    private boolean sendEmail = false;

    private String emailSubject;
    private String emailTemplateCode;
    private Map<String, Object> emailTemplateParams;
    private String emailDedupKey;

    private Integer campaignId;

    /**
     * Optional extra SSE event name (e.g., "payment_confirmed", "staff_new_order").
     */
    private String realtimeEventName;
    private Map<String, Object> realtimeData;
    private Set<String> realtimeTargetRoles;
}
