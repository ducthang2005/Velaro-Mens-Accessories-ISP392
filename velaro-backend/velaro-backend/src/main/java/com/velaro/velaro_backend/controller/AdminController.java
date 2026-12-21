package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.CreateInternalAccountRequest;
import com.velaro.velaro_backend.dto.response.AccountResponse;
import com.velaro.velaro_backend.dto.response.ResetPasswordResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.service.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/accounts")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final ModelMapper modelMapper;

    @GetMapping
    public ResponseEntity<List<AccountResponse>> getInternalAccounts() {
        List<AccountResponse> responses = adminService.getInternalAccounts().stream()
                .map(account -> modelMapper.map(account, AccountResponse.class))
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/customers")
    public ResponseEntity<List<AccountResponse>> getCustomerAccounts() {
        List<AccountResponse> responses = adminService.getCustomerAccounts().stream()
                .map(account -> modelMapper.map(account, AccountResponse.class))
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    @PostMapping
    public ResponseEntity<?> createInternalAccount(
            @RequestBody CreateInternalAccountRequest request,
            HttpServletRequest httpRequest) {
        try {
            Account account = adminService.createInternalAccount(request, httpRequest);
            AccountResponse response = modelMapper.map(account, AccountResponse.class);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> toggleAccountStatus(
            @PathVariable Integer id,
            HttpServletRequest httpRequest) {
        try {
            Account account = adminService.toggleAccountStatus(id, httpRequest);
            AccountResponse response = modelMapper.map(account, AccountResponse.class);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateInternalAccount(
            @PathVariable Integer id,
            @RequestBody CreateInternalAccountRequest request,
            HttpServletRequest httpRequest) {
        try {
            Account account = adminService.updateInternalAccount(id, request, httpRequest);
            AccountResponse response = modelMapper.map(account, AccountResponse.class);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/reset-password")
    public ResponseEntity<?> resetAccountPassword(
            @PathVariable Integer id,
            HttpServletRequest httpRequest) {
        try {
            ResetPasswordResponse response = adminService.resetAccountPassword(id, httpRequest);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteInternalAccount(
            @PathVariable Integer id,
            HttpServletRequest httpRequest) {
        try {
            adminService.deleteInternalAccount(id, httpRequest);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
