package com.velaro.velaro_backend.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class LoginAttemptService {

    private static final String FAIL_EMAIL_PREFIX = "velaro:login:fail:email:";
    private static final String FAIL_IP_PREFIX = "velaro:login:fail:ip:";
    private static final String LOCK_EMAIL_PREFIX = "velaro:login:lock:email:";
    private static final String LOCK_IP_PREFIX = "velaro:login:lock:ip:";

    private final StringRedisTemplate redisTemplate;
    private final boolean redisEnabled;
    private final int maxEmailAttempts;
    private final int maxIpAttempts;
    private final long windowMinutes;
    private final long lockMinutes;

    private final Map<String, AttemptWindow> failMap = new ConcurrentHashMap<>();
    private final Map<String, Long> lockMap = new ConcurrentHashMap<>();

    public LoginAttemptService(
            StringRedisTemplate redisTemplate,
            boolean redisEnabled,
            int maxEmailAttempts,
            int maxIpAttempts,
            long windowMinutes,
            long lockMinutes) {
        this.redisTemplate = redisTemplate;
        this.redisEnabled = redisEnabled;
        this.maxEmailAttempts = maxEmailAttempts;
        this.maxIpAttempts = maxIpAttempts;
        this.windowMinutes = windowMinutes;
        this.lockMinutes = lockMinutes;
    }

    @Autowired
    public LoginAttemptService(
            ObjectProvider<StringRedisTemplate> redisTemplateProvider,
            @Value("${app.redis.enabled:false}") boolean redisEnabled,
            @Value("${app.security.login.max-email-attempts:5}") int maxEmailAttempts,
            @Value("${app.security.login.max-ip-attempts:15}") int maxIpAttempts,
            @Value("${app.security.login.window-minutes:15}") long windowMinutes,
            @Value("${app.security.login.lock-minutes:15}") long lockMinutes) {
        this.redisTemplate = redisTemplateProvider.getIfAvailable();
        this.redisEnabled = redisEnabled;
        this.maxEmailAttempts = maxEmailAttempts;
        this.maxIpAttempts = maxIpAttempts;
        this.windowMinutes = windowMinutes;
        this.lockMinutes = lockMinutes;
    }

    private boolean useRedis() {
        return redisEnabled && redisTemplate != null;
    }

    public long getRemainingLockSeconds(String email, String clientIp) {
        long emailLock = 0L;
        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail != null) {
            emailLock = getLockSeconds(LOCK_EMAIL_PREFIX + normalizedEmail);
        }

        long ipLock = 0L;
        String normalizedIp = normalizeIp(clientIp);
        if (normalizedIp != null) {
            ipLock = getLockSeconds(LOCK_IP_PREFIX + normalizedIp);
        }

        return Math.max(emailLock, ipLock);
    }

    public boolean recordFailure(String email, String clientIp) {
        boolean lockedNow = false;

        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail != null) {
            if (incrementAndMaybeLock(
                    FAIL_EMAIL_PREFIX + normalizedEmail,
                    LOCK_EMAIL_PREFIX + normalizedEmail,
                    maxEmailAttempts)) {
                lockedNow = true;
            }
        }

        String normalizedIp = normalizeIp(clientIp);
        if (normalizedIp != null) {
            if (incrementAndMaybeLock(
                    FAIL_IP_PREFIX + normalizedIp,
                    LOCK_IP_PREFIX + normalizedIp,
                    maxIpAttempts)) {
                lockedNow = true;
            }
        }

        return lockedNow;
    }

    public void recordSuccess(String email) {
        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail == null) {
            return;
        }
        String failKey = FAIL_EMAIL_PREFIX + normalizedEmail;
        String lockKey = LOCK_EMAIL_PREFIX + normalizedEmail;
        if (useRedis()) {
            redisTemplate.delete(failKey);
            redisTemplate.delete(lockKey);
            return;
        }
        failMap.remove(failKey);
        lockMap.remove(lockKey);
    }

    private long getLockSeconds(String lockKey) {
        if (useRedis()) {
            Long ttl = redisTemplate.getExpire(lockKey, TimeUnit.SECONDS);
            return (ttl != null && ttl > 0) ? ttl : 0L;
        }
        Long lockUntil = lockMap.get(lockKey);
        if (lockUntil == null) {
            return 0L;
        }
        long remainingMs = lockUntil - System.currentTimeMillis();
        if (remainingMs <= 0) {
            lockMap.remove(lockKey);
            return 0L;
        }
        return (remainingMs + 999L) / 1000L;
    }

    private boolean incrementAndMaybeLock(String failKey, String lockKey, int threshold) {
        if (useRedis()) {
            Long count = redisTemplate.opsForValue().increment(failKey);
            if (count != null && count == 1L) {
                redisTemplate.expire(failKey, Duration.ofMinutes(windowMinutes));
            }
            if (count != null && count >= threshold) {
                Boolean newlyLocked = redisTemplate.opsForValue()
                        .setIfAbsent(lockKey, "1", Duration.ofMinutes(lockMinutes));
                return Boolean.TRUE.equals(newlyLocked);
            }
            return false;
        }

        long now = System.currentTimeMillis();
        long windowMs = windowMinutes * 60_000L;
        long lockMs = lockMinutes * 60_000L;

        AttemptWindow updated = failMap.compute(failKey, (k, existing) -> {
            if (existing == null || now > existing.expiresAtMillis) {
                return new AttemptWindow(1, now + windowMs);
            }
            return new AttemptWindow(existing.count + 1, existing.expiresAtMillis);
        });

        if (updated.count >= threshold) {
            Long existingLock = lockMap.get(lockKey);
            if (existingLock == null || now > existingLock) {
                lockMap.put(lockKey, now + lockMs);
                return true;
            }
        }
        return false;
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim().toLowerCase();
    }

    private String normalizeIp(String clientIp) {
        if (clientIp == null || clientIp.isBlank() || "N/A".equalsIgnoreCase(clientIp.trim())) {
            return null;
        }
        return clientIp.trim();
    }

    private record AttemptWindow(int count, long expiresAtMillis) {
    }
}
