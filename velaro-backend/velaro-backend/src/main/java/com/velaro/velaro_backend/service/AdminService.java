package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.CreateInternalAccountRequest;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityLogService securityLogService;

    public List<Account> getInternalAccounts() {
        return accountRepository.findByRoleIn(Arrays.asList("staff", "manager"));
    }

    public Account createInternalAccount(CreateInternalAccountRequest request) {
        if (accountRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        Account account = new Account();
        account.setFullName(request.getFullName());
        account.setEmail(request.getEmail());
        account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        account.setRole(request.getRole().toLowerCase());
        account.setStatus("active");
        
        Account savedAccount = accountRepository.save(account);
        securityLogService.logAction("SYSTEM", "CREATE_ACCOUNT", "Đã tạo tài khoản nội bộ: " + request.getEmail());
        return savedAccount;
    }

    public Account toggleAccountStatus(Integer id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        if ("active".equals(account.getStatus())) {
            account.setStatus("inactive");
        } else {
            account.setStatus("active");
        }
        
        Account savedAccount = accountRepository.save(account);
        securityLogService.logAction("SYSTEM", "TOGGLE_STATUS", "Thay đổi trạng thái tài khoản " + account.getEmail() + " thành " + account.getStatus());
        return savedAccount;
    }

    public void deleteInternalAccount(Integer id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        accountRepository.delete(account);
        securityLogService.logAction("SYSTEM", "DELETE_ACCOUNT", "Đã xóa tài khoản nội bộ: " + account.getEmail());
    }

    public Account updateInternalAccount(Integer id, CreateInternalAccountRequest request) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        account.setFullName(request.getFullName());
        account.setEmail(request.getEmail());
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        if (request.getRole() != null) {
            account.setRole(request.getRole().toLowerCase());
        }
        
        Account savedAccount = accountRepository.save(account);
        securityLogService.logAction("SYSTEM", "UPDATE_ACCOUNT", "Đã cập nhật tài khoản nội bộ: " + request.getEmail());
        return savedAccount;
    }
}
