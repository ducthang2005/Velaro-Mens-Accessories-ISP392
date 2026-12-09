package com.velaro.velaro_backend.notification.realtime;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Slf4j
@Component
public class SseEmitterRegistry {

    private record EmitterEntry(int accountId, String role, SseEmitter emitter) {
    }

    private final ConcurrentHashMap<Integer, CopyOnWriteArrayList<EmitterEntry>> emittersByAccount = new ConcurrentHashMap<>();

    @Value("${app.notification.sse.max-connections-per-account:3}")
    private int maxConnectionsPerAccount;

    public SseEmitter register(int accountId, String role) {
        String normalizedRole = role != null ? role.trim().toUpperCase() : "CUSTOMER";
        SseEmitter emitter = new SseEmitter(3600_000L);
        EmitterEntry entry = new EmitterEntry(accountId, normalizedRole, emitter);

        CopyOnWriteArrayList<EmitterEntry> list = emittersByAccount.computeIfAbsent(
                accountId, k -> new CopyOnWriteArrayList<>());

        while (list.size() >= Math.max(1, maxConnectionsPerAccount)) {
            EmitterEntry oldest = list.remove(0);
            try {
                oldest.emitter().complete();
            } catch (Exception ignored) {
            }
        }
        list.add(entry);

        Runnable cleanup = () -> removeEntry(accountId, entry);
        emitter.onCompletion(cleanup);
        emitter.onTimeout(() -> {
            cleanup.run();
            try {
                emitter.complete();
            } catch (Exception ignored) {
            }
        });
        emitter.onError(ex -> cleanup.run());

        try {
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data(Map.of("status", "connected", "accountId", accountId), MediaType.APPLICATION_JSON));
        } catch (IOException e) {
            cleanup.run();
        }

        return emitter;
    }

    public void sendToAccount(int accountId, String eventName, Object data) {
        CopyOnWriteArrayList<EmitterEntry> entries = emittersByAccount.get(accountId);
        if (entries == null || entries.isEmpty()) {
            return;
        }
        for (EmitterEntry entry : entries) {
            sendSafely(entry, eventName, data);
        }
    }

    public void sendToRoles(Set<String> targetRoles, String eventName, Object data) {
        if (targetRoles == null || targetRoles.isEmpty()) {
            return;
        }
        Set<String> normalizedTargets = targetRoles.stream()
                .map(r -> r.trim().toUpperCase())
                .collect(java.util.stream.Collectors.toSet());

        for (CopyOnWriteArrayList<EmitterEntry> entries : emittersByAccount.values()) {
            for (EmitterEntry entry : entries) {
                if (normalizedTargets.contains(entry.role())) {
                    sendSafely(entry, eventName, data);
                }
            }
        }
    }

    @Scheduled(fixedRateString = "${app.notification.sse.heartbeat-interval-ms:25000}")
    public void sendHeartbeats() {
        for (CopyOnWriteArrayList<EmitterEntry> entries : emittersByAccount.values()) {
            for (EmitterEntry entry : entries) {
                try {
                    entry.emitter().send(SseEmitter.event().comment("ping"));
                } catch (Exception ex) {
                    removeEntry(entry.accountId(), entry);
                    try {
                        entry.emitter().complete();
                    } catch (Exception ignored) {
                    }
                }
            }
        }
    }

    private void sendSafely(EmitterEntry entry, String eventName, Object data) {
        try {
            entry.emitter().send(SseEmitter.event()
                    .name(eventName)
                    .data(data, MediaType.APPLICATION_JSON));
        } catch (Exception ex) {
            log.debug("Closing dead SSE emitter for accountId={}: {}", entry.accountId(), ex.getMessage());
            removeEntry(entry.accountId(), entry);
            try {
                entry.emitter().complete();
            } catch (Exception ignored) {
            }
        }
    }

    private void removeEntry(int accountId, EmitterEntry entry) {
        CopyOnWriteArrayList<EmitterEntry> list = emittersByAccount.get(accountId);
        if (list != null) {
            list.remove(entry);
            if (list.isEmpty()) {
                emittersByAccount.remove(accountId, list);
            }
        }
    }
}
