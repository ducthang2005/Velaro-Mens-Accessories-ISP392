package com.velaro.velaro_backend.notification.realtime;

import java.time.Instant;

public record StreamTicketPayload(Integer accountId, String role, Instant expiresAt) {
}
