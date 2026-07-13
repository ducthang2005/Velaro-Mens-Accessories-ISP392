package com.velaro.velaro_backend.service;

import lombok.Data;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static final long OTP_EXPIRY_MINUTES = 30;
    private static final long RESET_TOKEN_EXPIRY_MINUTES = 10;
    private static final long OTP_COOLDOWN_SECONDS = 300; // 5 phut giua 2 lan gui
    private static final SecureRandom RANDOM = new SecureRandom();

    private final Map<String, OtpEntry> otpStorage = new ConcurrentHashMap<>();
    private final Map<String, ResetTokenEntry> resetTokenStorage = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime> lastSentStorage = new ConcurrentHashMap<>();

    // Tao OTP 6 so, luu tam trong memory voi thoi gian het han
    // Co kiem tra cooldown de chan spam gui lien tuc
    public String generateOtp(String email, String type) {
        String key = buildKey(email, type);

        LocalDateTime lastSent = lastSentStorage.get(key);
        if (lastSent != null) {
            long secondsPassed = Duration.between(lastSent, LocalDateTime.now()).getSeconds();
            if (secondsPassed < OTP_COOLDOWN_SECONDS) {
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

    // Kiem tra OTP, neu dung va con han thi xoa luon (dung 1 lan)
    public boolean verifyOtp(String email, String otp, String type) {
        String key = buildKey(email, type);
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
        resetTokenStorage.put(token, new ResetTokenEntry(email, LocalDateTime.now().plusMinutes(RESET_TOKEN_EXPIRY_MINUTES)));
        return token;
    }

    // Kiem tra va dung luon token (dung 1 lan)
    public String validateAndConsumeResetToken(String token) {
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