package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.UpdateSystemSettingsRequest;
import com.velaro.velaro_backend.dto.response.PublicSettingsResponse;
import com.velaro.velaro_backend.dto.response.SystemSettingResponse;
import com.velaro.velaro_backend.service.SystemSettingService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class SystemSettingController {

    private final SystemSettingService systemSettingService;

    @GetMapping("/api/public/settings")
    public ResponseEntity<PublicSettingsResponse> getPublicSettings() {
        return ResponseEntity.ok(systemSettingService.getPublicSettings());
    }

    @GetMapping("/api/admin/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemSettingResponse> getAdminSettings() {
        return ResponseEntity.ok(systemSettingService.getAdminSettings());
    }

    @PutMapping("/api/admin/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateSettings(
            @RequestBody UpdateSystemSettingsRequest request,
            HttpServletRequest httpRequest) {
        try {
            return ResponseEntity.ok(systemSettingService.updateSettings(request, httpRequest));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
