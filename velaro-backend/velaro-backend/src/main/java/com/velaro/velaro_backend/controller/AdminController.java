package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.CreateInternalAccountRequest;
import com.velaro.velaro_backend.dto.response.AccountResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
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

    @PostMapping
    public ResponseEntity<?> createInternalAccount(@RequestBody CreateInternalAccountRequest request) {
        try {
            Account account = adminService.createInternalAccount(request);
            AccountResponse response = modelMapper.map(account, AccountResponse.class);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AccountResponse> toggleAccountStatus(@PathVariable Integer id) {
        Account account = adminService.toggleAccountStatus(id);
        AccountResponse response = modelMapper.map(account, AccountResponse.class);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateInternalAccount(@PathVariable Integer id, @RequestBody CreateInternalAccountRequest request) {
        try {
            Account account = adminService.updateInternalAccount(id, request);
            AccountResponse response = modelMapper.map(account, AccountResponse.class);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteInternalAccount(@PathVariable Integer id) {
        try {
            adminService.deleteInternalAccount(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
