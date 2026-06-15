package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.ForgotPasswordRequest;
import com.velaro.velaro_backend.dto.request.LoginRequest;
import com.velaro.velaro_backend.dto.request.RegisterRequest;
import com.velaro.velaro_backend.dto.request.ResetPasswordRequest;
import com.velaro.velaro_backend.dto.request.VerifyOtpRequest;
import com.velaro.velaro_backend.dto.response.LoginResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final SecurityLogService securityLogService;
    private final OtpService otpService;
    private final EmailService emailService;

    // Buoc 1: check email/password, neu dung thi gui OTP qua email, CHUA tra JWT
    public Map<String, String> login(LoginRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if (!passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            securityLogService.logAction(request.getEmail(), "LOGIN_FAILED", "Sai mật khẩu");
            throw new RuntimeException("Sai mật khẩu");
        }

        if (!"active".equals(account.getStatus())) {
            securityLogService.logAction(request.getEmail(), "LOGIN_FAILED", "Tài khoản bị khóa");
            throw new RuntimeException("Tài khoản đã bị khóa");
        }

        String otp = otpService.generateOtp(account.getEmail(), OtpService.OtpType.LOGIN);
        emailService.sendOtpEmail(account.getEmail(), otp, "dang nhap");
        securityLogService.logAction(request.getEmail(), "LOGIN_OTP_SENT", "Đã gửi OTP đăng nhập");

        return Map.of("message", "Mã OTP đã được gửi đến email của bạn", "email", account.getEmail());
    }

    // Buoc 2: verify OTP, neu dung thi tra JWT (tuong tu login cu)
    public LoginResponse verifyLoginOtp(VerifyOtpRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if (!otpService.verifyOtp(account.getEmail(), request.getOtp(), OtpService.OtpType.LOGIN)) {
            securityLogService.logAction(request.getEmail(), "LOGIN_FAILED", "OTP không hợp lệ hoặc đã hết hạn");
            throw new RuntimeException("OTP không hợp lệ hoặc đã hết hạn");
        }

        securityLogService.logAction(request.getEmail(), "LOGIN_SUCCESS", "Đăng nhập thành công");
        String token = jwtUtil.generateToken(account.getEmail(), account.getRole());
        return new LoginResponse(token, account.getEmail(), account.getRole(), account.getAvatarUrl());
    }

    public void register(RegisterRequest request) {
        if (accountRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email đã được sử dụng");
        }
        if (accountRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("Số điện thoại đã được sử dụng");
        }

        Account account = new Account();
        account.setFullName(request.getFullName());
        account.setEmail(request.getEmail());
        account.setPhone(request.getPhone());
        account.setDateOfBirth(request.getDateOfBirth());
        account.setGender(request.getGender());
        account.setAddress(request.getAddress());
        account.setPasswordHash(passwordEncoder.encode(request.getPasswordHash()));
        account.setStatus("active");
        account.setRole("customer");

        accountRepository.save(account);
        securityLogService.logAction(request.getEmail(), "REGISTER_SUCCESS", "Đăng ký tài khoản khách hàng");
    }

    // Quen mat khau - buoc 1: gui OTP
    public Map<String, String> forgotPassword(ForgotPasswordRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        String otp = otpService.generateOtp(account.getEmail(), OtpService.OtpType.RESET_PASSWORD);
        emailService.sendOtpEmail(account.getEmail(), otp, "dat lai mat khau");
        securityLogService.logAction(request.getEmail(), "FORGOT_PASSWORD_OTP_SENT", "Đã gửi OTP đặt lại mật khẩu");

        return Map.of("message", "Mã OTP đã được gửi đến email của bạn");
    }

    // Quen mat khau - buoc 2: verify OTP, tra ve resetToken tam
    public Map<String, String> verifyResetOtp(VerifyOtpRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if (!otpService.verifyOtp(account.getEmail(), request.getOtp(), OtpService.OtpType.RESET_PASSWORD)) {
            throw new RuntimeException("OTP không hợp lệ hoặc đã hết hạn");
        }

        String resetToken = otpService.generateResetToken(account.getEmail());
        return Map.of("resetToken", resetToken);
    }

    // Quen mat khau - buoc 3: doi mat khau bang resetToken
    public void resetPassword(ResetPasswordRequest request) {
        String email = otpService.validateAndConsumeResetToken(request.getResetToken());
        if (email == null) {
            throw new RuntimeException("Token không hợp lệ hoặc đã hết hạn");
        }

        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        account.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        accountRepository.save(account);
        securityLogService.logAction(email, "RESET_PASSWORD_SUCCESS", "Đặt lại mật khẩu thành công");
    }
}