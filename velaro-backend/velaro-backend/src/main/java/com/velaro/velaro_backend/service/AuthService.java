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
    private final org.springframework.web.client.RestTemplate restTemplate;

    public LoginResponse login(LoginRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if (!passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            securityLogService.logAction(request.getEmail(), "LOGIN_FAILED", "Sai mật khẩu");
            throw new RuntimeException("Sai mật khẩu");
        }

        if ("pending".equals(account.getStatus())) {
            throw new RuntimeException("Tài khoản chưa xác thực email. Vui lòng kiểm tra email để lấy mã OTP.");
        }

        if (!"active".equals(account.getStatus())) {
            securityLogService.logAction(request.getEmail(), "LOGIN_FAILED", "Tài khoản bị khóa");
            throw new RuntimeException("Tài khoản đã bị khóa");
        }

        securityLogService.logAction(request.getEmail(), "LOGIN_SUCCESS", "Đăng nhập thành công");
        String token = jwtUtil.generateToken(account.getEmail(), account.getRole());
        return new LoginResponse(token, account.getEmail(), account.getRole(), account.getAvatarUrl());
    }

    public void register(RegisterRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail()).orElse(null);

        if (account != null && "active".equals(account.getStatus())) {
            throw new RuntimeException("Email đã được sử dụng");
        }

        if (account == null) {
            if (accountRepository.existsByPhone(request.getPhone())) {
                throw new RuntimeException("Số điện thoại đã được sử dụng");
            }
            account = new Account();
        } else {
            // tai khoan cu dang pending -> cho phep dang ky lai, chi check sdt trung voi
            // NGUOI KHAC
            if (accountRepository.existsByPhoneAndAccountIdNot(request.getPhone(), account.getAccountId())) {
                throw new RuntimeException("Số điện thoại đã được sử dụng");
            }
        }

        account.setFullName(request.getFullName());
        account.setEmail(request.getEmail());
        account.setPhone(request.getPhone());
        account.setDateOfBirth(request.getDateOfBirth());
        account.setGender(request.getGender());
        account.setAddress(request.getAddress());
        account.setPasswordHash(passwordEncoder.encode(request.getPasswordHash()));
        account.setStatus("pending");
        account.setRole("customer");

        accountRepository.save(account);

        String otp = otpService.generateOtp(account.getEmail(), "REGISTER");
        emailService.sendOtpEmail(account.getEmail(), otp, "xác thực tài khoản");

        securityLogService.logAction(request.getEmail(), "REGISTER_SUCCESS", "Đăng ký thành công, chờ xác thực OTP");
    }

    public Map<String, String> verifyRegisterOtp(VerifyOtpRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if (!otpService.verifyOtp(account.getEmail(), request.getOtp(), "REGISTER")) {
            throw new RuntimeException("OTP không hợp lệ hoặc đã hết hạn");
        }

        account.setStatus("active");
        accountRepository.save(account);
        securityLogService.logAction(request.getEmail(), "REGISTER_VERIFIED", "Xác thực email đăng ký thành công");

        return Map.of("message", "Xác thực thành công, bạn có thể đăng nhập");
    }

    public Map<String, String> resendRegisterOtp(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if ("active".equals(account.getStatus())) {
            throw new RuntimeException("Tài khoản đã được xác thực");
        }

        String otp = otpService.generateOtp(account.getEmail(), "REGISTER");
        emailService.sendOtpEmail(account.getEmail(), otp, "xác thực tài khoản");

        return Map.of("message", "Đã gửi lại mã OTP");
    }

    // Quen mat khau - buoc 1: gui OTP
    public Map<String, String> forgotPassword(ForgotPasswordRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        String otp = otpService.generateOtp(account.getEmail(), "RESET_PASSWORD");
        emailService.sendOtpEmail(account.getEmail(), otp, "đặt lại mật khẩu");
        securityLogService.logAction(request.getEmail(), "FORGOT_PASSWORD_OTP_SENT", "Đã gửi OTP đặt lại mật khẩu");

        return Map.of("message", "Mã OTP đã được gửi đến email của bạn");
    }

    // Quen mat khau - buoc 2: verify OTP, tra ve resetToken tam
    public Map<String, String> verifyResetOtp(VerifyOtpRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if (!otpService.verifyOtp(account.getEmail(), request.getOtp(), "RESET_PASSWORD")) {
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

    public LoginResponse googleLogin(com.velaro.velaro_backend.dto.request.GoogleLoginRequest request) {
        String url = "https://www.googleapis.com/oauth2/v3/userinfo?access_token=" + request.getCredential();
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> tokenInfo = restTemplate.getForObject(url, Map.class);
            if (tokenInfo == null || !tokenInfo.containsKey("email")) {
                throw new RuntimeException("Google token không hợp lệ");
            }
            
            String email = (String) tokenInfo.get("email");
            String name = (String) tokenInfo.get("name");
            String picture = (String) tokenInfo.get("picture");
            
            Account account = accountRepository.findByEmail(email).orElse(null);
            
            if (account == null) {
                account = new Account();
                account.setEmail(email);
                account.setFullName(name != null ? name : "Người dùng Google");
                account.setAvatarUrl(picture);
                account.setPasswordHash(passwordEncoder.encode(java.util.UUID.randomUUID().toString()));
                account.setStatus("active");
                account.setRole("customer");
                accountRepository.save(account);
                securityLogService.logAction(email, "GOOGLE_REGISTER", "Đăng ký bằng Google thành công");
            } else {
                if ("pending".equals(account.getStatus())) {
                    account.setStatus("active");
                    if (account.getAvatarUrl() == null && picture != null) {
                        account.setAvatarUrl(picture);
                    }
                    accountRepository.save(account);
                } else if (!"active".equals(account.getStatus())) {
                    throw new RuntimeException("Tài khoản đã bị khóa");
                }
                securityLogService.logAction(email, "GOOGLE_LOGIN_SUCCESS", "Đăng nhập bằng Google thành công");
            }
            
            String token = jwtUtil.generateToken(account.getEmail(), account.getRole());
            return new LoginResponse(token, account.getEmail(), account.getRole(), account.getAvatarUrl());
        } catch (Exception e) {
            throw new RuntimeException("Lỗi xác thực Google: " + e.getMessage());
        }
    }
}