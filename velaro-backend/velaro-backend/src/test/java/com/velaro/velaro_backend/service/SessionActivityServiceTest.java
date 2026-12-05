package com.velaro.velaro_backend.service;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class SessionActivityServiceTest {

    private final SessionActivityService sessionActivityService = new SessionActivityService();

    @Test
    void firstActivityIsValidAndRemainsValidAfterUpdate() {
        String email = "customer@velaro.vn";

        assertTrue(sessionActivityService.isSessionValid(email));

        sessionActivityService.updateActivity(email);
        assertTrue(sessionActivityService.isSessionValid(email));
    }

    @Test
    void invalidateSessionRemovesStoredActivityCleanly() {
        String email = "logout@velaro.vn";

        assertTrue(sessionActivityService.isSessionValid(email));
        assertDoesNotThrow(() -> sessionActivityService.invalidateSession(email));
        assertTrue(sessionActivityService.isSessionValid(email));
    }

    @Test
    void inMemoryTokenBlacklistBlocksTokenUntilExpiry() {
        String token = "sample.jwt.token";
        assertFalse(sessionActivityService.isTokenBlacklisted(token));

        sessionActivityService.blacklistToken(token, 60_000L);
        assertTrue(sessionActivityService.isTokenBlacklisted(token));
    }

    @Test
    @SuppressWarnings("unchecked")
    void redisModeUpdatesSlidingSessionAndBlacklistsToken() {
        StringRedisTemplate redisTemplate = Mockito.mock(StringRedisTemplate.class);
        ValueOperations<String, String> valueOps = Mockito.mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOps);

        SessionActivityService redisService = new SessionActivityService(redisTemplate, true);

        assertTrue(redisService.isSessionValid("redis@velaro.vn"));
        verify(valueOps).set(eq("velaro:session:redis@velaro.vn"), anyString(), eq(Duration.ofMinutes(30)));

        redisService.invalidateSession("redis@velaro.vn");
        verify(redisTemplate).delete("velaro:session:redis@velaro.vn");

        redisService.blacklistToken("jwt-abc", 15_000L);
        verify(valueOps).set(startsWith("velaro:jwt:blacklist:"), eq("1"), eq(Duration.ofMillis(15_000L)));

        when(redisTemplate.hasKey(startsWith("velaro:jwt:blacklist:"))).thenReturn(true);
        assertTrue(redisService.isTokenBlacklisted("jwt-abc"));
    }
}
