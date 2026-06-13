package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.LoginRequest;
import com.velaro.velaro_backend.dto.request.RegisterRequest;
import com.velaro.velaro_backend.dto.response.LoginResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final SecurityLogService securityLogService;

    public LoginResponse login(LoginRequest request) {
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
}
