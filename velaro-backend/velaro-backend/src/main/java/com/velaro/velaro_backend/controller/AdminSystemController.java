package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.response.AdminSystemOverviewResponse;
import com.velaro.velaro_backend.dto.response.EmailDeliveryResponse;
import com.velaro.velaro_backend.service.AdminSystemService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/system")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminSystemController {

    private final AdminSystemService adminSystemService;

    @GetMapping("/overview")
    public ResponseEntity<AdminSystemOverviewResponse> getSystemOverview(
            @RequestParam(defaultValue = "false") boolean probe) {
        return ResponseEntity.ok(adminSystemService.getSystemOverview(probe));
    }

    @GetMapping("/email-deliveries")
    public ResponseEntity<List<EmailDeliveryResponse>> getEmailDeliveries(
            @RequestParam(required = false, defaultValue = "ALL") String status) {
        return ResponseEntity.ok(adminSystemService.getEmailDeliveries(status));
    }

    @PostMapping("/email-deliveries/{id}/retry")
    public ResponseEntity<?> retryEmailDelivery(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        try {
            return ResponseEntity.ok(adminSystemService.retryEmailDelivery(id, httpRequest));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
