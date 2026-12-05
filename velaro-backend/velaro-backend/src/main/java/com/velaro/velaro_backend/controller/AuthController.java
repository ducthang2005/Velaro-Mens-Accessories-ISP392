package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ForgotPasswordRequest;
import com.velaro.velaro_backend.dto.request.LoginRequest;
import com.velaro.velaro_backend.dto.request.RegisterRequest;
import com.velaro.velaro_backend.dto.request.ResetPasswordRequest;
import com.velaro.velaro_backend.dto.request.VerifyOtpRequest;
import com.velaro.velaro_backend.dto.response.LoginResponse;

import com.velaro.velaro_backend.service.AuthService;
import com.velaro.velaro_backend.service.SessionActivityService;
import com.velaro.velaro_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;
    private final SessionActivityService sessionActivityService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            authService.register(request);
            return ResponseEntity.ok(Map.of("message", "Đăng ký thành công, vui lòng kiểm tra email để lấy mã OTP"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            return ResponseEntity.ok(authService.forgotPassword(request));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify-reset-otp")
    public ResponseEntity<Map<String, String>> verifyResetOtp(@RequestBody VerifyOtpRequest request) {
        return ResponseEntity.ok(authService.verifyResetOtp(request));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(Map.of("message", "Đặt lại mật khẩu thành công"));
    }

    @PostMapping("/verify-register-otp")
    public ResponseEntity<Map<String, String>> verifyRegisterOtp(@RequestBody VerifyOtpRequest request) {
        return ResponseEntity.ok(authService.verifyRegisterOtp(request));
    }

    @PostMapping("/resend-register-otp")
    public ResponseEntity<?> resendRegisterOtp(@RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(authService.resendRegisterOtp(body.get("email")));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/google")
    public ResponseEntity<LoginResponse> googleLogin(@Valid @RequestBody com.velaro.velaro_backend.dto.request.GoogleLoginRequest request) {
        return ResponseEntity.ok(authService.googleLogin(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            if (jwtUtil.isTokenValid(token)) {
                String email = jwtUtil.extractEmail(token);
                if (email != null) {
                    sessionActivityService.invalidateSession(email);
                }
                long remainingMs = jwtUtil.getRemainingExpirationMs(token);
                sessionActivityService.blacklistToken(token, remainingMs);
            }
        }
        return ResponseEntity.ok(Map.of("message", "Đăng xuất thành công"));
    }
}