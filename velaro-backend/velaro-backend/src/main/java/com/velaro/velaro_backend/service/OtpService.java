package com.velaro.velaro_backend.service;

import lombok.Data;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static final long OTP_EXPIRY_MINUTES = 5;
    private static final long RESET_TOKEN_EXPIRY_MINUTES = 10;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final Map<String, OtpEntry> otpStorage = new ConcurrentHashMap<>();
    private final Map<String, ResetTokenEntry> resetTokenStorage = new ConcurrentHashMap<>();

    public enum OtpType {
        LOGIN, RESET_PASSWORD
    }

    // Tao OTP 6 so, luu tam trong memory voi thoi gian het han
    public String generateOtp(String email, OtpType type) {
        String otp = String.format("%06d", RANDOM.nextInt(1000000));
        otpStorage.put(buildKey(email, type), new OtpEntry(otp, LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES)));
        return otp;
    }

    // Kiem tra OTP, neu dung va con han thi xoa luon (dung 1 lan)
    public boolean verifyOtp(String email, String otp, OtpType type) {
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

    private String buildKey(String email, OtpType type) {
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