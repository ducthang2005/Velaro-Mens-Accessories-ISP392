package com.velaro.velaro_backend.notification;

import com.velaro.velaro_backend.notification.realtime.InMemoryStreamTicketStore;
import com.velaro.velaro_backend.notification.realtime.StreamTicketPayload;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class StreamTicketStoreTest {

    @Test
    void ticketIsSingleUseAndRejectsExpiredOrBlank() {
        InMemoryStreamTicketStore store = new InMemoryStreamTicketStore();
        ReflectionTestUtils.setField(store, "ttlSeconds", 45L);

        assertTrue(store.consumeTicket(null).isEmpty());
        assertTrue(store.consumeTicket("   ").isEmpty());
        assertTrue(store.consumeTicket("unknown-ticket").isEmpty());

        String ticket = store.createTicket(42, "customer");
        Optional<StreamTicketPayload> firstConsume = store.consumeTicket(ticket);
        assertTrue(firstConsume.isPresent());
        assertEquals(42, firstConsume.get().accountId());
        assertEquals("customer", firstConsume.get().role());

        // Must be single-use
        assertTrue(store.consumeTicket(ticket).isEmpty());

        // Expired ticket must fail closed
        ReflectionTestUtils.setField(store, "ttlSeconds", -5L);
        String expiredTicket = store.createTicket(99, "staff");
        assertTrue(store.consumeTicket(expiredTicket).isEmpty());
    }
}
