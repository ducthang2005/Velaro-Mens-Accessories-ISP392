package com.velaro.velaro_backend.notification.realtime;

import java.util.Optional;

public interface StreamTicketStore {

    String createTicket(int accountId, String role);

    Optional<StreamTicketPayload> consumeTicket(String ticket);

    long getTtlSeconds();
}
