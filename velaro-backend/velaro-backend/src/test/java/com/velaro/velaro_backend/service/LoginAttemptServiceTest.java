package com.velaro.velaro_backend.service;

import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;

import static org.junit.jupiter.api.Assertions.*;

class LoginAttemptServiceTest {

    @Test
    void locksEmailAfterThresholdAndResetsOnSuccess() {
        LoginAttemptService service = new LoginAttemptService((StringRedisTemplate) null, false, 5, 15, 15, 15);
        String email = "User@Velaro.vn";
        String ip = "10.0.0.1";

        for (int i = 0; i < 4; i++) {
            assertFalse(service.recordFailure(email, ip));
            assertEquals(0L, service.getRemainingLockSeconds(email, ip));
        }

        // 5th failure triggers lock
        assertTrue(service.recordFailure("user@velaro.vn", ip));
        assertTrue(service.getRemainingLockSeconds(email, ip) > 0L);

        // Subsequent failure does not re-trigger "newly locked"
        assertFalse(service.recordFailure(email, ip));

        // Login success resets email failure & lock state
        service.recordSuccess("USER@velaro.vn");
        assertEquals(0L, service.getRemainingLockSeconds(email, ip));
    }

    @Test
    void locksIpAcrossMultipleEmails() {
        LoginAttemptService service = new LoginAttemptService((StringRedisTemplate) null, false, 5, 15, 15, 15);
        String ip = "192.168.1.99";

        for (int i = 0; i < 14; i++) {
            assertFalse(service.recordFailure("victim" + i + "@velaro.vn", ip));
        }

        // 15th failure from same IP locks IP even for a new email
        assertTrue(service.recordFailure("victim14@velaro.vn", ip));
        assertTrue(service.getRemainingLockSeconds("another@velaro.vn", ip) > 0L);
    }

    @Test
    void ignoresMissingOrPlaceholderIp() {
        LoginAttemptService service = new LoginAttemptService((StringRedisTemplate) null, false, 5, 2, 15, 15);
        assertFalse(service.recordFailure("a@velaro.vn", "N/A"));
        assertFalse(service.recordFailure("b@velaro.vn", "N/A"));
        assertFalse(service.recordFailure("c@velaro.vn", null));
        assertEquals(0L, service.getRemainingLockSeconds("d@velaro.vn", "N/A"));
    }
}
