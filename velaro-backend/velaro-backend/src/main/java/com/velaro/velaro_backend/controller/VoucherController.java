package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.VoucherRequest;
import com.velaro.velaro_backend.dto.response.VoucherResponse;
import com.velaro.velaro_backend.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    // Manager endpoints
    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<VoucherResponse> createVoucher(@RequestBody VoucherRequest request) {
        return ResponseEntity.ok(voucherService.createVoucher(request));
    }

    @PutMapping("/{id:\\d+}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<VoucherResponse> updateVoucher(@PathVariable int id, @RequestBody VoucherRequest request) {
        return ResponseEntity.ok(voucherService.updateVoucher(id, request));
    }

    @DeleteMapping("/{id:\\d+}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Void> deleteVoucher(@PathVariable int id) {
        voucherService.deleteVoucher(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<VoucherResponse>> getAllVouchers() {
        return ResponseEntity.ok(voucherService.getAllVouchers());
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<VoucherResponse> getVoucherById(@PathVariable int id) {
        return ResponseEntity.ok(voucherService.getVoucherById(id));
    }

    @GetMapping("/available")
    public ResponseEntity<List<VoucherResponse>> getAvailableVouchersForUser(java.security.Principal principal) {
        if (principal == null) {
            return ResponseEntity.ok(java.util.Collections.emptyList());
        }
        return ResponseEntity.ok(voucherService.getAvailableVouchersForUser(principal.getName()));
    }

    // Customer endpoint (optional, e.g. for checking voucher status without
    // applying)
    @GetMapping("/check/{code}")
    public ResponseEntity<VoucherResponse> checkVoucher(@PathVariable String code) {
        return ResponseEntity.ok(voucherService.getVoucherByCode(code));
    }

    @GetMapping("/preview")
    public ResponseEntity<?> previewVoucher(
            @RequestParam String code,
            @RequestParam BigDecimal amount,
            @RequestParam(defaultValue = "1") int itemCount,
            java.security.Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(java.util.Map.of("message", "Vui lòng đăng nhập."));
        }
        try {
            return ResponseEntity.ok(voucherService.previewVoucher(code, principal.getName(), amount, itemCount));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
        }
    }
}
