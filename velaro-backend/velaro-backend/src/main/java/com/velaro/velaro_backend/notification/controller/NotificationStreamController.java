package com.velaro.velaro_backend.notification.controller;

import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.notification.dto.StreamTicketResponse;
import com.velaro.velaro_backend.notification.realtime.SseEmitterRegistry;
import com.velaro.velaro_backend.notification.realtime.StreamTicketPayload;
import com.velaro.velaro_backend.notification.realtime.StreamTicketStore;
import com.velaro.velaro_backend.repository.AccountRepository;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationStreamController {

    private final StreamTicketStore streamTicketStore;
    private final SseEmitterRegistry sseEmitterRegistry;
    private final AccountRepository accountRepository;

    @PostMapping("/stream-ticket")
    public StreamTicketResponse createStreamTicket(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        Account account = accountRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found"));

        String ticket = streamTicketStore.createTicket(account.getAccountId(), account.getRole());
        return new StreamTicketResponse(ticket, streamTicketStore.getTtlSeconds());
    }

    /**
     * SSE endpoint authenticated via single-use, short-lived ticket (fail-closed 401).
     * Intentionally NOT @Transactional and runs zero DB queries while streaming.
     */
    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamNotifications(
            @RequestParam(value = "ticket", required = false) String ticket,
            HttpServletResponse response) {
        StreamTicketPayload payload = streamTicketStore.consumeTicket(ticket)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid or expired SSE stream ticket"));

        response.setHeader("X-Accel-Buffering", "no");
        response.setHeader("Cache-Control", "no-cache, no-transform");

        return sseEmitterRegistry.register(payload.accountId(), payload.role());
    }
}
