package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.LoginRequest;
import com.velaro.velaro_backend.dto.request.RegisterRequest;
import com.velaro.velaro_backend.dto.response.LoginResponse;
import com.velaro.velaro_backend.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

                System.out.println("LOGIN API HIT: " + request.getEmail());

        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        System.out.println("REGISTER API HIT: " + request.getEmail());
        authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body("Đăng ký thành công");
    }
}
