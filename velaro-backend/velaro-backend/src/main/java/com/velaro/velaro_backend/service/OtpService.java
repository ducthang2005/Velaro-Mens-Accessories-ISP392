package com.velaro.velaro_backend.service;

import lombok.Data;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class OtpService {

    private static final long OTP_EXPIRY_MINUTES = 30;
    private static final long RESET_TOKEN_EXPIRY_MINUTES = 10;
    private static final long OTP_COOLDOWN_SECONDS = 300; // 5 phut giua 2 lan gui
    private static final int DAILY_OTP_LIMIT = 5;
    private static final SecureRandom RANDOM = new SecureRandom();

    private static final String OTP_PREFIX = "velaro:otp:";
    private static final String COOLDOWN_PREFIX = "velaro:otp:cooldown:";
    private static final String DAILY_PREFIX = "velaro:otp:daily:";
    private static final String RESET_PREFIX = "velaro:otp:reset:";

    private final StringRedisTemplate redisTemplate;
    private final boolean redisEnabled;

    private final Map<String, OtpEntry> otpStorage = new ConcurrentHashMap<>();
    private final Map<String, ResetTokenEntry> resetTokenStorage = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime> lastSentStorage = new ConcurrentHashMap<>();

    // Lưu trữ số lần gửi OTP trong ngày theo email (áp dụng cho mọi type)
    private final Map<String, DailyUsage> dailyUsageStore = new ConcurrentHashMap<>();

    public OtpService() {
        this.redisTemplate = null;
        this.redisEnabled = false;
    }

    public OtpService(StringRedisTemplate redisTemplate, boolean redisEnabled) {
        this.redisTemplate = redisTemplate;
        this.redisEnabled = redisEnabled;
    }

    @Autowired
    public OtpService(
            ObjectProvider<StringRedisTemplate> redisTemplateProvider,
            @Value("${app.redis.enabled:false}") boolean redisEnabled) {
        this.redisTemplate = redisTemplateProvider.getIfAvailable();
        this.redisEnabled = redisEnabled;
    }

    private boolean useRedis() {
        return redisEnabled && redisTemplate != null;
    }

    private static class DailyUsage {
        LocalDate date;
        int count;
    }

    // Tao OTP 6 so, luu tam voi thoi gian het han
    // Co kiem tra cooldown de chan spam gui lien tuc, va kiem tra gioi han trong ngay
    public String generateOtp(String email, String type) {
        if (useRedis()) {
            return generateOtpRedis(email, type);
        }

        // Kiểm tra giới hạn 5 lần/ngày cho email (bất kể type gì)
        DailyUsage usage = dailyUsageStore.computeIfAbsent(email, k -> new DailyUsage());
        LocalDate today = LocalDate.now();
        synchronized (usage) {
            if (!today.equals(usage.date)) {
                usage.date = today;
                usage.count = 0;
            }
            if (usage.count >= DAILY_OTP_LIMIT) {
                throw new IllegalStateException("Bạn đã vượt quá giới hạn " + DAILY_OTP_LIMIT + " lần nhận mã OTP trong ngày hôm nay. Vui lòng thử lại vào ngày mai.");
            }
            usage.count++;
        }

        String key = buildKey(email, type);

        LocalDateTime lastSent = lastSentStorage.get(key);
        if (lastSent != null) {
            long secondsPassed = Duration.between(lastSent, LocalDateTime.now()).getSeconds();
            if (secondsPassed < OTP_COOLDOWN_SECONDS) {
                synchronized (usage) {
                    usage.count--;
                }
                long remaining = OTP_COOLDOWN_SECONDS - secondsPassed;
                throw new IllegalStateException(
                        "Vui long doi " + remaining + " giay truoc khi yeu cau gui lai OTP");
            }
        }

        String otp = String.format("%06d", RANDOM.nextInt(1000000));
        otpStorage.put(key, new OtpEntry(otp, LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES)));
        lastSentStorage.put(key, LocalDateTime.now());
        return otp;
    }

    private String generateOtpRedis(String email, String type) {
        String key = buildKey(email, type);
        String cooldownKey = COOLDOWN_PREFIX + key;
        if (Boolean.TRUE.equals(redisTemplate.hasKey(cooldownKey))) {
            Long ttlSeconds = redisTemplate.getExpire(cooldownKey, TimeUnit.SECONDS);
            long remaining = (ttlSeconds != null && ttlSeconds > 0) ? ttlSeconds : OTP_COOLDOWN_SECONDS;
            throw new IllegalStateException(
                    "Vui long doi " + remaining + " giay truoc khi yeu cau gui lai OTP");
        }

        String dailyKey = DAILY_PREFIX + email + ":" + LocalDate.now();
        Long count = redisTemplate.opsForValue().increment(dailyKey);
        if (count != null && count == 1L) {
            Duration untilMidnight = Duration.between(LocalDateTime.now(), LocalDate.now().plusDays(1).atStartOfDay());
            if (untilMidnight.getSeconds() < 60) {
                untilMidnight = Duration.ofMinutes(1);
            }
            redisTemplate.expire(dailyKey, untilMidnight);
        }
        if (count != null && count > DAILY_OTP_LIMIT) {
            redisTemplate.opsForValue().decrement(dailyKey);
            throw new IllegalStateException("Bạn đã vượt quá giới hạn " + DAILY_OTP_LIMIT + " lần nhận mã OTP trong ngày hôm nay. Vui lòng thử lại vào ngày mai.");
        }

        String otp = String.format("%06d", RANDOM.nextInt(1000000));
        redisTemplate.opsForValue().set(OTP_PREFIX + key, otp, Duration.ofMinutes(OTP_EXPIRY_MINUTES));
        redisTemplate.opsForValue().set(cooldownKey, "1", Duration.ofSeconds(OTP_COOLDOWN_SECONDS));
        return otp;
    }

    // Kiem tra OTP, neu dung va con han thi xoa luon (dung 1 lan)
    public boolean verifyOtp(String email, String otp, String type) {
        String key = buildKey(email, type);
        if (useRedis()) {
            String otpKey = OTP_PREFIX + key;
            String storedOtp = redisTemplate.opsForValue().get(otpKey);
            if (storedOtp == null || !storedOtp.equals(otp)) {
                return false;
            }
            redisTemplate.delete(otpKey);
            redisTemplate.delete(COOLDOWN_PREFIX + key);
            return true;
        }

        OtpEntry entry = otpStorage.get(key);
        if (entry == null || LocalDateTime.now().isAfter(entry.getExpiryTime())) {
            otpStorage.remove(key);
            return false;
        }
        if (!entry.getOtp().equals(otp)) {
            return false;
        }
        otpStorage.remove(key);
        // Xoa luon cooldown sau khi verify thanh cong de khong bi anh huong lan sau
        lastSentStorage.remove(key);
        return true;
    }

    // Sau khi verify OTP reset password thanh cong, tao token tam de dung o buoc doi mat khau
    public String generateResetToken(String email) {
        String token = UUID.randomUUID().toString();
        if (useRedis()) {
            redisTemplate.opsForValue().set(RESET_PREFIX + token, email, Duration.ofMinutes(RESET_TOKEN_EXPIRY_MINUTES));
            return token;
        }
        resetTokenStorage.put(token, new ResetTokenEntry(email, LocalDateTime.now().plusMinutes(RESET_TOKEN_EXPIRY_MINUTES)));
        return token;
    }

    // Kiem tra va dung luon token (dung 1 lan)
    public String validateAndConsumeResetToken(String token) {
        if (useRedis()) {
            return redisTemplate.opsForValue().getAndDelete(RESET_PREFIX + token);
        }
        ResetTokenEntry entry = resetTokenStorage.remove(token);
        if (entry == null || LocalDateTime.now().isAfter(entry.getExpiryTime())) {
            return null;
        }
        return entry.getEmail();
    }

    private String buildKey(String email, String type) {
        return email + ":" + type;
    }

    @Data
    private static class OtpEntry {
        private final String otp;
        private final LocalDateTime expiryTime;
    }

    @Data
    private static class ResetTokenEntry {
        private final String email;
        private final LocalDateTime expiryTime;
    }
}
