package com.velaro.velaro_backend.notification.event;

import com.velaro.velaro_backend.notification.dto.RealtimeEventPayload;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RealtimePushAfterCommitEvent {
    private RealtimeEventPayload payload;
}
