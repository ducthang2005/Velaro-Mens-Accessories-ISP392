package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.CreateInternalAccountRequest;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/accounts")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping
    public ResponseEntity<List<Account>> getInternalAccounts() {
        return ResponseEntity.ok(adminService.getInternalAccounts());
    }

    @PostMapping
    public ResponseEntity<?> createInternalAccount(@RequestBody CreateInternalAccountRequest request) {
        try {
            Account account = adminService.createInternalAccount(request);
            return ResponseEntity.ok(account);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Account> toggleAccountStatus(@PathVariable Integer id) {
        return ResponseEntity.ok(adminService.toggleAccountStatus(id));
    }
}
