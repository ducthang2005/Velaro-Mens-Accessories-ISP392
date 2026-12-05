package com.velaro.velaro_backend.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SessionActivityService {

    // Thoi gian toi da khong hoat dong truoc khi bi coi la het phien (phut)
    private static final long TIMEOUT_MINUTES = 30;
    private static final String SESSION_PREFIX = "velaro:session:";
    private static final String BLACKLIST_PREFIX = "velaro:jwt:blacklist:";

    private final StringRedisTemplate redisTemplate;
    private final boolean redisEnabled;

    // email -> thoi diem hoat dong gan nhat (epoch millis) khi fallback in-memory
    private final Map<String, Long> lastActivityMap = new ConcurrentHashMap<>();
    // tokenHash -> thoi diem het han (epoch millis) khi fallback in-memory
    private final Map<String, Long> blacklistedTokens = new ConcurrentHashMap<>();

    public SessionActivityService() {
        this.redisTemplate = null;
        this.redisEnabled = false;
    }

    public SessionActivityService(StringRedisTemplate redisTemplate, boolean redisEnabled) {
        this.redisTemplate = redisTemplate;
        this.redisEnabled = redisEnabled;
    }

    @Autowired
    public SessionActivityService(
            ObjectProvider<StringRedisTemplate> redisTemplateProvider,
            @Value("${app.redis.enabled:false}") boolean redisEnabled) {
        this.redisTemplate = redisTemplateProvider.getIfAvailable();
        this.redisEnabled = redisEnabled;
    }

    private boolean useRedis() {
        return redisEnabled && redisTemplate != null;
    }

    // Goi moi khi co request hop le, tra ve false neu da het phien do khong hoat dong
    public boolean isSessionValid(String email) {
        if (useRedis()) {
            String key = SESSION_PREFIX + email;
            // Gia han sliding TTL 30 phut tren Redis
            redisTemplate.opsForValue().set(key, String.valueOf(System.currentTimeMillis()), Duration.ofMinutes(TIMEOUT_MINUTES));
            return true;
        }

        Long lastActivity = lastActivityMap.get(email);
        if (lastActivity == null) {
            // lan dau tien thay email nay (server moi restart hoac lan dau sau khi login) -> coi la hop le, bat dau tinh gio tu day
            updateActivity(email);
            return true;
        }

        long elapsedMinutes = (System.currentTimeMillis() - lastActivity) / (60 * 1000);
        if (elapsedMinutes > TIMEOUT_MINUTES) {
            lastActivityMap.remove(email);
            return false;
        }

        updateActivity(email);
        return true;
    }

    public void updateActivity(String email) {
        if (useRedis()) {
            redisTemplate.opsForValue().set(
                    SESSION_PREFIX + email,
                    String.valueOf(System.currentTimeMillis()),
                    Duration.ofMinutes(TIMEOUT_MINUTES));
            return;
        }
        lastActivityMap.put(email, System.currentTimeMillis());
    }

    // Goi khi logout thu cong
    public void invalidateSession(String email) {
        if (useRedis()) {
            redisTemplate.delete(SESSION_PREFIX + email);
            return;
        }
        lastActivityMap.remove(email);
    }

    // Dua JWT token vao danh sach chan toi khi token het han tu nhien
    public void blacklistToken(String token, long ttlMillis) {
        if (token == null || token.isBlank() || ttlMillis <= 0) {
            return;
        }
        String hash = sha256Hex(token);
        if (useRedis()) {
            redisTemplate.opsForValue().set(BLACKLIST_PREFIX + hash, "1", Duration.ofMillis(ttlMillis));
            return;
        }
        blacklistedTokens.put(hash, System.currentTimeMillis() + ttlMillis);
    }

    public boolean isTokenBlacklisted(String token) {
        if (token == null || token.isBlank()) {
            return false;
        }
        String hash = sha256Hex(token);
        if (useRedis()) {
            return Boolean.TRUE.equals(redisTemplate.hasKey(BLACKLIST_PREFIX + hash));
        }
        Long expiresAt = blacklistedTokens.get(hash);
        if (expiresAt == null) {
            return false;
        }
        if (System.currentTimeMillis() > expiresAt) {
            blacklistedTokens.remove(hash);
            return false;
        }
        return true;
    }

    private String sha256Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encoded = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(encoded);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", e);
        }
    }
}
