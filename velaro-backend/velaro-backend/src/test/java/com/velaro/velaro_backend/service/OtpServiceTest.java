package com.velaro.velaro_backend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class OtpServiceTest {

    private OtpService otpService;

    @BeforeEach
    void setUp() {
        otpService = new OtpService();
    }

    @Test
    void generateAndVerifyOtpWorksOnce() {
        String email = "verify@velaro.vn";
        String otp = otpService.generateOtp(email, "REGISTER");

        assertNotNull(otp);
        assertTrue(otp.matches("\\d{6}"));

        assertFalse(otpService.verifyOtp(email, "000000".equals(otp) ? "111111" : "000000", "REGISTER"));
        assertTrue(otpService.verifyOtp(email, otp, "REGISTER"));
        assertFalse(otpService.verifyOtp(email, otp, "REGISTER"));
    }

    @Test
    void generateOtpEnforcesCooldownForSameType() {
        String email = "cooldown@velaro.vn";
        otpService.generateOtp(email, "RESET");

        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> otpService.generateOtp(email, "RESET")
        );
        assertTrue(ex.getMessage().contains("giay"));
    }

    @Test
    void generateOtpEnforcesDailyLimitAcrossTypes() {
        String email = "limit@velaro.vn";
        for (int i = 1; i <= 5; i++) {
            assertNotNull(otpService.generateOtp(email, "TYPE_" + i));
        }

        assertThrows(
                IllegalStateException.class,
                () -> otpService.generateOtp(email, "TYPE_6")
        );
    }

    @Test
    void resetTokenIsValidAndSingleUse() {
        String email = "reset@velaro.vn";
        String token = otpService.generateResetToken(email);

        assertNotNull(token);
        assertEquals(email, otpService.validateAndConsumeResetToken(token));
        assertNull(otpService.validateAndConsumeResetToken(token));
    }

    @Test
    @SuppressWarnings("unchecked")
    void redisModeStoresAndVerifiesOtpAndResetToken() {
        StringRedisTemplate redisTemplate = Mockito.mock(StringRedisTemplate.class);
        ValueOperations<String, String> valueOps = Mockito.mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOps);
        when(redisTemplate.hasKey("velaro:otp:cooldown:redis@velaro.vn:REGISTER")).thenReturn(false);
        when(valueOps.increment(startsWith("velaro:otp:daily:redis@velaro.vn:"))).thenReturn(1L);

        OtpService redisOtpService = new OtpService(redisTemplate, true);
        String otp = redisOtpService.generateOtp("redis@velaro.vn", "REGISTER");

        assertNotNull(otp);
        verify(valueOps).set(eq("velaro:otp:redis@velaro.vn:REGISTER"), eq(otp), eq(Duration.ofMinutes(30)));
        verify(valueOps).set(eq("velaro:otp:cooldown:redis@velaro.vn:REGISTER"), eq("1"), eq(Duration.ofSeconds(300)));

        when(valueOps.get("velaro:otp:redis@velaro.vn:REGISTER")).thenReturn(otp);
        assertTrue(redisOtpService.verifyOtp("redis@velaro.vn", otp, "REGISTER"));
        verify(redisTemplate).delete("velaro:otp:redis@velaro.vn:REGISTER");
        verify(redisTemplate).delete("velaro:otp:cooldown:redis@velaro.vn:REGISTER");

        String resetToken = redisOtpService.generateResetToken("redis@velaro.vn");
        when(valueOps.getAndDelete("velaro:otp:reset:" + resetToken)).thenReturn("redis@velaro.vn");
        assertEquals("redis@velaro.vn", redisOtpService.validateAndConsumeResetToken(resetToken));
    }
}
