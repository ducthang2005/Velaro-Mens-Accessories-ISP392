package com.velaro.velaro_backend.notification.realtime;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "true")
public class RedisStreamTicketStore implements StreamTicketStore {

    private static final String KEY_PREFIX = "velaro:sse:ticket:";

    private final StringRedisTemplate stringRedisTemplate;
    private final ObjectMapper objectMapper;

    @Value("${app.notification.sse.ticket-ttl-seconds:45}")
    private long ttlSeconds;

    @Override
    public String createTicket(int accountId, String role) {
        String ticket = UUID.randomUUID().toString();
        StreamTicketPayload payload = new StreamTicketPayload(
                accountId, role, Instant.now().plusSeconds(ttlSeconds));
        try {
            String json = objectMapper.writeValueAsString(payload);
            stringRedisTemplate.opsForValue().set(KEY_PREFIX + ticket, json, Duration.ofSeconds(ttlSeconds));
            return ticket;
        } catch (Exception e) {
            throw new IllegalStateException("Failed to store SSE stream ticket in Redis", e);
        }
    }

    @Override
    public Optional<StreamTicketPayload> consumeTicket(String ticket) {
        if (ticket == null || ticket.isBlank()) {
            return Optional.empty();
        }
        String key = KEY_PREFIX + ticket.trim();
        String json = stringRedisTemplate.opsForValue().getAndDelete(key);
        if (json == null || json.isBlank()) {
            return Optional.empty();
        }
        try {
            StreamTicketPayload payload = objectMapper.readValue(json, StreamTicketPayload.class);
            if (payload.expiresAt() != null && payload.expiresAt().isBefore(Instant.now())) {
                return Optional.empty();
            }
            return Optional.of(payload);
        } catch (Exception e) {
            log.warn("Invalid SSE stream ticket payload in Redis: {}", e.getMessage());
            return Optional.empty();
        }
    }

    @Override
    public long getTtlSeconds() {
        return ttlSeconds;
    }
}
