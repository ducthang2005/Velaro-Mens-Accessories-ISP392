package com.velaro.velaro_backend.notification.realtime;

import com.velaro.velaro_backend.notification.dto.RealtimeEventPayload;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "false", matchIfMissing = true)
public class LocalRealtimeEventPublisher implements RealtimeEventPublisher {

    private final SseEmitterRegistry sseEmitterRegistry;

    @Override
    public void publish(RealtimeEventPayload payload) {
        dispatchLocally(sseEmitterRegistry, payload);
    }

    public static void dispatchLocally(SseEmitterRegistry registry, RealtimeEventPayload payload) {
        if (payload == null) {
            return;
        }
        if (payload.getAccountId() != null && payload.getNotification() != null) {
            registry.sendToAccount(payload.getAccountId(), "notification", payload.getNotification());
        }
        if (payload.getEventName() != null && !payload.getEventName().isBlank()) {
            Object eventData = payload.getData() != null ? payload.getData() : payload.getNotification();
            if (eventData != null) {
                if (payload.getAccountId() != null) {
                    registry.sendToAccount(payload.getAccountId(), payload.getEventName(), eventData);
                }
                if (payload.getTargetRoles() != null && !payload.getTargetRoles().isEmpty()) {
                    registry.sendToRoles(payload.getTargetRoles(), payload.getEventName(), eventData);
                }
            }
        }
    }
}
