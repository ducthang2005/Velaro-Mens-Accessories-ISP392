package com.velaro.velaro_backend.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String TEST_SECRET = "velaro-unit-test-secret-key-minimum-32-chars-long";

    @Test
    void generateAndValidateTokenExtractsEmailAndRole() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET, 60_000L);
        String token = jwtUtil.generateToken("user@velaro.vn", "CUSTOMER");

        assertNotNull(token);
        assertTrue(jwtUtil.isTokenValid(token));
        assertEquals("user@velaro.vn", jwtUtil.extractEmail(token));
        assertEquals("CUSTOMER", jwtUtil.extractRole(token));
    }

    @Test
    void invalidOrTamperedTokenReturnsFalse() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET, 60_000L);
        String token = jwtUtil.generateToken("user@velaro.vn", "ADMIN");

        assertFalse(jwtUtil.isTokenValid(token + "tampered"));
        assertFalse(jwtUtil.isTokenValid("not-a-jwt-token"));
        assertFalse(jwtUtil.isTokenValid(""));
    }

    @Test
    void expiredTokenReturnsFalse() {
        JwtUtil expiredJwtUtil = new JwtUtil(TEST_SECRET, -1_000L);
        String expiredToken = expiredJwtUtil.generateToken("expired@velaro.vn", "CUSTOMER");

        assertFalse(expiredJwtUtil.isTokenValid(expiredToken));
        assertEquals(0L, expiredJwtUtil.getRemainingExpirationMs(expiredToken));
    }

    @Test
    void validTokenHasPositiveRemainingExpiration() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET, 60_000L);
        String token = jwtUtil.generateToken("active@velaro.vn", "CUSTOMER");

        long remaining = jwtUtil.getRemainingExpirationMs(token);
        assertTrue(remaining > 0 && remaining <= 60_000L);
        assertEquals(0L, jwtUtil.getRemainingExpirationMs("invalid-token"));
    }

    @Test
    void detectsDefaultPlaceholderSecret() {
        JwtUtil defaultJwtUtil = new JwtUtil("", 60_000L);
        assertTrue(defaultJwtUtil.isUsingDefaultSecret());

        JwtUtil explicitJwtUtil = new JwtUtil(TEST_SECRET, 60_000L);
        assertFalse(explicitJwtUtil.isUsingDefaultSecret());
    }
}
