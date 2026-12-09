package com.velaro.velaro_backend.notification.realtime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "false", matchIfMissing = true)
public class InMemoryStreamTicketStore implements StreamTicketStore {

    private final ConcurrentHashMap<String, StreamTicketPayload> store = new ConcurrentHashMap<>();

    @Value("${app.notification.sse.ticket-ttl-seconds:45}")
    private long ttlSeconds;

    @Override
    public String createTicket(int accountId, String role) {
        String ticket = UUID.randomUUID().toString();
        Instant expiresAt = Instant.now().plusSeconds(ttlSeconds);
        store.put(ticket, new StreamTicketPayload(accountId, role, expiresAt));
        return ticket;
    }

    @Override
    public Optional<StreamTicketPayload> consumeTicket(String ticket) {
        if (ticket == null || ticket.isBlank()) {
            return Optional.empty();
        }
        StreamTicketPayload payload = store.remove(ticket.trim());
        if (payload == null) {
            return Optional.empty();
        }
        if (payload.expiresAt().isBefore(Instant.now())) {
            return Optional.empty();
        }
        return Optional.of(payload);
    }

    @Override
    public long getTtlSeconds() {
        return ttlSeconds;
    }

    @Scheduled(fixedDelay = 60000)
    public void purgeExpired() {
        Instant now = Instant.now();
        store.entrySet().removeIf(entry -> entry.getValue().expiresAt().isBefore(now));
    }
}
