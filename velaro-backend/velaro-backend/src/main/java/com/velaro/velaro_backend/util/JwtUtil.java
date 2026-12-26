package com.velaro.velaro_backend.util;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Slf4j
@Component
public class JwtUtil {

    private static final String DEFAULT_PLACEHOLDER_SECRET =
            "velaro-dev-placeholder-secret-please-set-jwt-secret-env-var";

    private final SecretKey key;
    private final long expiration;
    private final boolean usingDefaultSecret;

    public JwtUtil(
            @Value("${jwt.secret:}") String secret,
            @Value("${jwt.expiration-ms:86400000}") long expiration) {
        if (secret == null || secret.trim().isEmpty()) {
            this.usingDefaultSecret = true;
            secret = DEFAULT_PLACEHOLDER_SECRET;
            log.warn("JWT_SECRET is not configured — using insecure dev placeholder secret. Set JWT_SECRET in production!");
        } else {
            this.usingDefaultSecret = false;
        }
        byte[] secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (secretBytes.length < 32) {
            secret = (secret + "0".repeat(32)).substring(0, 32);
            secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        }
        this.key = Keys.hmacShaKeyFor(secretBytes);
        this.expiration = expiration;
    }

    public boolean isUsingDefaultSecret() {
        return usingDefaultSecret;
    }

    public String generateToken(String email, String role) {
        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(key)
                .compact();
    }

    public String extractEmail(String token) {
        return getClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return getClaims(token).get("role", String.class);
    }

    public boolean isTokenValid(String token) {
        try {
            getClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public long getRemainingExpirationMs(String token) {
        try {
            Date expirationDate = getClaims(token).getExpiration();
            if (expirationDate == null) {
                return 0L;
            }
            return Math.max(0L, expirationDate.getTime() - System.currentTimeMillis());
        } catch (JwtException | IllegalArgumentException e) {
            return 0L;
        }
    }

    private Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}

