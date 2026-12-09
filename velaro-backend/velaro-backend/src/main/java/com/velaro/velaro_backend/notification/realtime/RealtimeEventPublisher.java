package com.velaro.velaro_backend.notification.realtime;

import com.velaro.velaro_backend.notification.dto.RealtimeEventPayload;

public interface RealtimeEventPublisher {

    void publish(RealtimeEventPayload payload);
}
