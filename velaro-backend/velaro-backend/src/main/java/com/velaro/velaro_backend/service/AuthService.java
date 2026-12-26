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
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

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
    private final LoginAttemptService loginAttemptService;
    private final ObjectProvider<SystemAlertService> systemAlertServiceProvider;

    // Luu tam thong tin dang ky trong memory, chi tao Account trong DB sau khi verify OTP thanh cong
    private final Map<String, RegisterRequest> pendingRegistrations = new ConcurrentHashMap<>();

    public LoginResponse login(LoginRequest request) {
        String email = request.getEmail();
        String clientIp = securityLogService.extractClientIp(null);

        long lockSec = loginAttemptService.getRemainingLockSeconds(email, clientIp);
        if (lockSec > 0) {
            securityLogService.logAction(
                    email,
                    "LOGIN_BLOCKED",
                    "Tạm khóa đăng nhập do thử sai quá nhiều lần (còn " + lockSec + " giây)",
                    clientIp);
            long remainingMinutes = Math.max(1L, (lockSec + 59L) / 60L);
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Bạn đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau " + remainingMinutes + " phút.");
        }

        Account account = accountRepository.findByEmail(email).orElse(null);
        if (account == null) {
            boolean lockedNow = loginAttemptService.recordFailure(email, clientIp);
            securityLogService.logAction(email, "LOGIN_FAILED", "Email không tồn tại", clientIp);
            if (lockedNow) {
                notifyLoginBlocked(email, clientIp);
            }
            throw new RuntimeException("Email không tồn tại");
        }

        if (!passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            boolean lockedNow = loginAttemptService.recordFailure(email, clientIp);
            securityLogService.logAction(email, "LOGIN_FAILED", "Sai mật khẩu", clientIp);
            if (lockedNow) {
                notifyLoginBlocked(email, clientIp);
            }
            throw new RuntimeException("Sai mật khẩu");
        }

        if (!"active".equals(account.getStatus())) {
            securityLogService.logAction(email, "LOGIN_FAILED", "Tài khoản bị khóa", clientIp);
            throw new RuntimeException("Tài khoản đã bị khóa");
        }

        loginAttemptService.recordSuccess(email);
        securityLogService.logAction(email, "LOGIN_SUCCESS", "Đăng nhập thành công", clientIp);
        String token = jwtUtil.generateToken(account.getEmail(), account.getRole());
        return new LoginResponse(token, account.getEmail(), account.getRole(), account.getAvatarUrl(), account.getFullName());
    }

    private void notifyLoginBlocked(String email, String clientIp) {
        SystemAlertService alertService = systemAlertServiceProvider.getIfAvailable();
        if (alertService != null) {
            alertService.alertLoginBlocked(email, clientIp);
        }
    }

    public void register(RegisterRequest request) {
        if (accountRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email đã được sử dụng");
        }

        if (accountRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("Số điện thoại đã được sử dụng");
        }

        // chua luu DB, chi giu tam trong memory cho den khi verify OTP
        pendingRegistrations.put(request.getEmail(), request);

        String otp = otpService.generateOtp(request.getEmail(), "REGISTER");
        emailService.sendOtpEmail(request.getEmail(), otp, "xác thực tài khoản");

        securityLogService.logAction(request.getEmail(), "REGISTER_OTP_SENT", "Đã gửi OTP đăng ký, chờ xác thực");
    }

    public Map<String, String> verifyRegisterOtp(VerifyOtpRequest request) {
        RegisterRequest pending = pendingRegistrations.get(request.getEmail());
        if (pending == null) {
            throw new RuntimeException("Không tìm thấy thông tin đăng ký hoặc đã hết hạn, vui lòng đăng ký lại");
        }

        if (!otpService.verifyOtp(request.getEmail(), request.getOtp(), "REGISTER")) {
            throw new RuntimeException("OTP không hợp lệ hoặc đã hết hạn");
        }

        // check lai truoc khi tao, tranh race condition neu email vua duoc dang ky boi request khac
        if (accountRepository.findByEmail(pending.getEmail()).isPresent()) {
            pendingRegistrations.remove(request.getEmail());
            throw new RuntimeException("Email đã được sử dụng");
        }
        if (accountRepository.existsByPhone(pending.getPhone())) {
            pendingRegistrations.remove(request.getEmail());
            throw new RuntimeException("Số điện thoại đã được sử dụng");
        }

        Account account = new Account();
        account.setFullName(pending.getFullName());
        account.setEmail(pending.getEmail());
        account.setPhone(pending.getPhone());
        account.setDateOfBirth(pending.getDateOfBirth());
        account.setGender(pending.getGender());
        account.setAddress(pending.getAddress());
        account.setPasswordHash(passwordEncoder.encode(pending.getPasswordHash()));
        account.setStatus("active");
        account.setRole("customer");

        accountRepository.save(account);
        pendingRegistrations.remove(request.getEmail());

        securityLogService.logAction(request.getEmail(), "REGISTER_VERIFIED", "Xác thực email đăng ký thành công, đã tạo tài khoản");

        return Map.of("message", "Xác thực thành công, bạn có thể đăng nhập");
    }

    public Map<String, String> resendRegisterOtp(String email) {
        if (!pendingRegistrations.containsKey(email)) {
            throw new RuntimeException("Không tìm thấy thông tin đăng ký, vui lòng đăng ký lại");
        }

        String otp = otpService.generateOtp(email, "REGISTER");
        emailService.sendOtpEmail(email, otp, "xác thực tài khoản");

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
                if (!"active".equals(account.getStatus())) {
                    throw new RuntimeException("Tài khoản đã bị khóa");
                }
                securityLogService.logAction(email, "GOOGLE_LOGIN_SUCCESS", "Đăng nhập bằng Google thành công");
            }

            String token = jwtUtil.generateToken(account.getEmail(), account.getRole());
            return new LoginResponse(token, account.getEmail(), account.getRole(), account.getAvatarUrl(), account.getFullName());
        } catch (Exception e) {
            throw new RuntimeException("Lỗi xác thực Google: " + e.getMessage());
        }
    }
}