package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.ProfileUpdateRequest;
import com.velaro.velaro_backend.dto.response.ProfileResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.velaro.velaro_backend.dto.request.ChangePasswordRequest;
import com.velaro.velaro_backend.service.OtpService;
import com.velaro.velaro_backend.service.EmailService;
import java.io.IOException;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final R2StorageService r2StorageService;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;
    private final EmailService emailService;

    public ProfileResponse getProfileByEmail(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        return mapToProfileResponse(account);
    }

    public ProfileResponse updateProfile(String email, ProfileUpdateRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        account.setFullName(request.getFullName());
        account.setPhone(request.getPhone());
        account.setGender(request.getGender());
        account.setDateOfBirth(request.getDateOfBirth());
        account.setAddress(request.getAddress());

        accountRepository.save(account);
        return mapToProfileResponse(account);
    }

    public String updateAvatar(String email, MultipartFile file) throws IOException {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        if (account.getAvatarUrl() != null && !account.getAvatarUrl().isEmpty()) {
            r2StorageService.deleteAvatarByUrl(account.getAvatarUrl());
        }

        String avatarUrl = r2StorageService.uploadImage(file);
        account.setAvatarUrl(avatarUrl);
        accountRepository.save(account);
        return avatarUrl;
    }

    public void initChangePassword(String email, ChangePasswordRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), account.getPasswordHash())) {
            throw new RuntimeException("Mật khẩu cũ không chính xác");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Mật khẩu xác nhận không khớp");
        }

        String otp = otpService.generateOtp(email, "CHANGE_PASSWORD");
        emailService.sendOtpEmail(email, otp, "xac nhan thay doi mat khau");
    }

    public void changePassword(String email, ChangePasswordRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), account.getPasswordHash())) {
            throw new RuntimeException("Mật khẩu cũ không chính xác");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Mật khẩu xác nhận không khớp");
        }

        if (request.getOtp() == null || request.getOtp().isEmpty()) {
            throw new RuntimeException("Vui lòng nhập mã OTP");
        }

        if (!otpService.verifyOtp(email, request.getOtp(), "CHANGE_PASSWORD")) {
            throw new RuntimeException("OTP không hợp lệ hoặc đã hết hạn");
        }

        account.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        accountRepository.save(account);
    }

    private ProfileResponse mapToProfileResponse(Account account) {
        ProfileResponse response = new ProfileResponse();
        response.setAccountId(account.getAccountId());
        response.setFullName(account.getFullName());
        response.setEmail(account.getEmail());
        response.setPhone(account.getPhone());
        response.setGender(account.getGender());
        response.setDateOfBirth(account.getDateOfBirth());
        response.setAvatarUrl(account.getAvatarUrl());
        response.setAddress(account.getAddress());
        return response;
    }
}