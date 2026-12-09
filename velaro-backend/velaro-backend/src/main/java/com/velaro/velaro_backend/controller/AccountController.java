package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ProfileUpdateRequest;
import com.velaro.velaro_backend.dto.response.ProfileResponse;
import com.velaro.velaro_backend.service.AccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
@Slf4j
public class AccountController {

    private final AccountService accountService;

    // Lấy thông tin profile của người dùng đang đăng nhập
    @GetMapping("/profile")
    public ResponseEntity<ProfileResponse> getProfile(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(accountService.getProfileByEmail(email));
    }

    // Cập nhật thông tin cơ bản của profile (tên, sđt, giới tính, ngày sinh, địa chỉ)
    @PutMapping("/profile")
    public ResponseEntity<ProfileResponse> updateProfile(Authentication authentication, @RequestBody ProfileUpdateRequest request) {
        String email = authentication.getName();
        return ResponseEntity.ok(accountService.updateProfile(email, request));
    }

    // Tải ảnh đại diện (avatar) lên Cloudflare R2 và lưu URL vào database
    @PostMapping("/profile/avatar")
    public ResponseEntity<?> uploadAvatar(Authentication authentication, @RequestParam("file") MultipartFile file) {
        try {
            String email = authentication.getName();
            String avatarUrl = accountService.updateAvatar(email, file);
            return ResponseEntity.ok(Map.of("avatarUrl", avatarUrl));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to upload avatar for user {}", authentication != null ? authentication.getName() : "unknown", e);
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Lỗi khi tải ảnh đại diện lên hệ thống lưu trữ"));
        }
    }

    // Gửi OTP để đổi mật khẩu
    @PostMapping("/profile/password/init-otp")
    public ResponseEntity<?> initChangePassword(Authentication authentication, @RequestBody com.velaro.velaro_backend.dto.request.ChangePasswordRequest request) {
        try {
            String email = authentication.getName();
            accountService.initChangePassword(email, request);
            return ResponseEntity.ok(Map.of("message", "Mã OTP đã được gửi đến email của bạn"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Đổi mật khẩu (xác nhận bằng OTP)
    @PutMapping("/profile/password")
    public ResponseEntity<?> changePassword(Authentication authentication, @RequestBody com.velaro.velaro_backend.dto.request.ChangePasswordRequest request) {
        try {
            String email = authentication.getName();
            accountService.changePassword(email, request);
            return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
