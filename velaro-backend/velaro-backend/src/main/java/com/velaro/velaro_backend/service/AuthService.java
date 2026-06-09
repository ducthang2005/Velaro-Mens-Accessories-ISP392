package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.LoginRequest;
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

    public LoginResponse login(LoginRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));

        if (!passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            throw new RuntimeException("Sai mật khẩu");
        }

        if (!"active".equals(account.getStatus())) {
            throw new RuntimeException("Tài khoản đã bị khóa");
        }

        String token = jwtUtil.generateToken(account.getEmail(), account.getRole());
        return new LoginResponse(token, account.getEmail(), account.getRole());
    }
}
