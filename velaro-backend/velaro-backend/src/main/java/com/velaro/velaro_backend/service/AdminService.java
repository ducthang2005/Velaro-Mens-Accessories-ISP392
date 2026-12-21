package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.CreateInternalAccountRequest;
import com.velaro.velaro_backend.dto.response.ResetPasswordResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AdminService {

    private static final Set<String> ALLOWED_INTERNAL_ROLES = Set.of("staff", "manager");
    private static final String TEMP_PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityLogService securityLogService;

    public List<Account> getInternalAccounts() {
        return accountRepository.findByRoleIn(Arrays.asList("staff", "manager"));
    }

    public List<Account> getCustomerAccounts() {
        return accountRepository.findByRoleIgnoreCaseOrderByCreatedAtDesc("customer");
    }

    public Account createInternalAccount(CreateInternalAccountRequest request, HttpServletRequest httpRequest) {
        if (request == null || request.getEmail() == null || request.getEmail().isBlank()) {
            throw new RuntimeException("Email không được để trống");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new RuntimeException("Mật khẩu tạm thời không được để trống");
        }
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (accountRepository.existsByEmail(normalizedEmail)) {
            throw new RuntimeException("Email đã tồn tại trên hệ thống");
        }

        String normalizedRole = validateInternalRole(request.getRole());

        Account account = new Account();
        account.setFullName(request.getFullName() != null ? request.getFullName().trim() : "");
        account.setEmail(normalizedEmail);
        account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        account.setRole(normalizedRole);
        account.setStatus("active");

        Account savedAccount = accountRepository.save(account);
        securityLogService.logCurrentActorAction(
                "CREATE_ACCOUNT",
                "Đã tạo tài khoản nội bộ (" + normalizedRole + "): " + savedAccount.getEmail(),
                httpRequest
        );
        return savedAccount;
    }

    public Account toggleAccountStatus(Integer id, HttpServletRequest httpRequest) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

        String actorEmail = securityLogService.resolveCurrentActorEmail();
        if ("admin".equalsIgnoreCase(account.getRole()) || actorEmail.equalsIgnoreCase(account.getEmail())) {
            throw new RuntimeException("Không thể thay đổi trạng thái của tài khoản Quản trị hệ thống hoặc chính bạn");
        }

        if ("active".equalsIgnoreCase(account.getStatus())) {
            account.setStatus("inactive");
        } else {
            account.setStatus("active");
        }

        Account savedAccount = accountRepository.save(account);
        securityLogService.logCurrentActorAction(
                "TOGGLE_STATUS",
                "Đổi trạng thái tài khoản " + savedAccount.getEmail() + " thành " + savedAccount.getStatus(),
                httpRequest
        );
        return savedAccount;
    }

    public void deleteInternalAccount(Integer id, HttpServletRequest httpRequest) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

        String actorEmail = securityLogService.resolveCurrentActorEmail();
        if ("admin".equalsIgnoreCase(account.getRole()) || actorEmail.equalsIgnoreCase(account.getEmail())) {
            throw new RuntimeException("Không thể xóa tài khoản Quản trị hệ thống hoặc chính bạn");
        }
        if ("customer".equalsIgnoreCase(account.getRole())) {
            throw new RuntimeException("Không cho phép xóa vĩnh viễn tài khoản khách hàng. Vui lòng sử dụng chức năng Tạm khóa.");
        }

        String targetEmail = account.getEmail();
        try {
            accountRepository.delete(account);
            accountRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new RuntimeException(
                    "Tài khoản đã phát sinh dữ liệu đơn hàng/hỗ trợ liên kết, không thể xóa vĩnh viễn. Vui lòng dùng nút Tạm khóa."
            );
        }

        securityLogService.logCurrentActorAction(
                "DELETE_ACCOUNT",
                "Đã xóa tài khoản nội bộ: " + targetEmail,
                httpRequest
        );
    }

    public Account updateInternalAccount(Integer id, CreateInternalAccountRequest request, HttpServletRequest httpRequest) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

        if ("admin".equalsIgnoreCase(account.getRole())) {
            throw new RuntimeException("Không thể chỉnh sửa tài khoản Quản trị hệ thống tại đây");
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            String normalizedEmail = request.getEmail().trim().toLowerCase();
            accountRepository.findByEmail(normalizedEmail).ifPresent((existing) -> {
                if (!existing.getAccountId().equals(account.getAccountId())) {
                    throw new RuntimeException("Email này đã được sử dụng bởi tài khoản khác");
                }
            });
            account.setEmail(normalizedEmail);
        }

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            account.setFullName(request.getFullName().trim());
        }
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        if (request.getRole() != null && !request.getRole().isBlank()) {
            account.setRole(validateInternalRole(request.getRole()));
        }

        Account savedAccount = accountRepository.save(account);
        securityLogService.logCurrentActorAction(
                "UPDATE_ACCOUNT",
                "Đã cập nhật tài khoản nội bộ: " + savedAccount.getEmail() + " (role: " + savedAccount.getRole() + ")",
                httpRequest
        );
        return savedAccount;
    }

    public ResetPasswordResponse resetAccountPassword(Integer id, HttpServletRequest httpRequest) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

        String actorEmail = securityLogService.resolveCurrentActorEmail();
        if ("admin".equalsIgnoreCase(account.getRole()) || actorEmail.equalsIgnoreCase(account.getEmail())) {
            throw new RuntimeException("Không thể đặt lại mật khẩu của tài khoản Quản trị hệ thống tại đây");
        }

        String tempPassword = generateTemporaryPassword(12);
        account.setPasswordHash(passwordEncoder.encode(tempPassword));
        accountRepository.save(account);

        securityLogService.logCurrentActorAction(
                "RESET_PASSWORD",
                "Đặt lại mật khẩu tạm thời cho tài khoản: " + account.getEmail(),
                httpRequest
        );

        return new ResetPasswordResponse(account.getAccountId(), account.getEmail(), tempPassword);
    }

    private String validateInternalRole(String role) {
        String normalized = role != null ? role.trim().toLowerCase() : "";
        if (!ALLOWED_INTERNAL_ROLES.contains(normalized)) {
            throw new RuntimeException("Vai trò chỉ được phép là Quản lý (manager) hoặc Nhân viên (staff)");
        }
        return normalized;
    }

    private String generateTemporaryPassword(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(TEMP_PASSWORD_CHARS.charAt(SECURE_RANDOM.nextInt(TEMP_PASSWORD_CHARS.length())));
        }
        return sb.toString();
    }
}
