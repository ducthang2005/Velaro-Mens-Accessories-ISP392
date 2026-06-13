package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.response.BackupFileResponse;
import com.velaro.velaro_backend.service.BackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/backups")
@RequiredArgsConstructor
public class BackupController {

    private final BackupService backupService;

    private String getAdminEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication.getName();
    }

    @GetMapping
    public ResponseEntity<List<BackupFileResponse>> getBackups() {
        return ResponseEntity.ok(backupService.getBackups());
    }

    @PostMapping
    public ResponseEntity<?> createBackup() {
        try {
            backupService.createBackup(getAdminEmail());
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/restore/{fileName}")
    public ResponseEntity<?> restoreBackup(@PathVariable String fileName) {
        try {
            backupService.restoreBackup(fileName, getAdminEmail());
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{fileName}")
    public ResponseEntity<?> deleteBackup(@PathVariable String fileName) {
        try {
            backupService.deleteBackup(fileName, getAdminEmail());
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
