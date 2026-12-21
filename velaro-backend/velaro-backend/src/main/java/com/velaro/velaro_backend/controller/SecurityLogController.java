package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.response.SecurityLogResponse;
import com.velaro.velaro_backend.service.SecurityLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/security-logs")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class SecurityLogController {

    private final SecurityLogService securityLogService;

    @GetMapping
    public ResponseEntity<List<SecurityLogResponse>> getSecurityLogs() {
        return ResponseEntity.ok(securityLogService.getAllLogResponses());
    }
}
