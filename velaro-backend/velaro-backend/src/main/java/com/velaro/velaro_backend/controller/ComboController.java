package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.entity.Combo;
import com.velaro.velaro_backend.service.ComboService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/combos")
@CrossOrigin(origins = "*") // Update this according to your security configuration
@Slf4j
public class ComboController {

    @Autowired
    private ComboService comboService;

    @GetMapping
    public ResponseEntity<List<Combo>> getAllCombos() {
        return ResponseEntity.ok(comboService.getActiveCombos());
    }

    @PostMapping("/upload-thumbnail")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<?> uploadThumbnail(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            String uploadedUrl = comboService.uploadComboThumbnail(file);
            java.util.Map<String, String> response = new java.util.HashMap<>();
            response.put("url", uploadedUrl);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to upload combo thumbnail to R2", e);
            return ResponseEntity.internalServerError()
                    .body(java.util.Map.of("error", "Lỗi khi upload ảnh thumbnail lên hệ thống lưu trữ"));
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<Combo>> getEveryCombo() {
        // This would ideally be protected for admins only
        return ResponseEntity.ok(comboService.getAllCombos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Combo> getComboById(@PathVariable int id) {
        Combo combo = comboService.getComboById(id);
        if (combo != null) {
            return ResponseEntity.ok(combo);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Combo> createCombo(@RequestBody Combo combo) {
        return ResponseEntity.ok(comboService.createCombo(combo));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Combo> updateCombo(@PathVariable int id, @RequestBody Combo combo) {
        Combo updated = comboService.updateCombo(id, combo);
        if (updated != null) {
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCombo(@PathVariable int id) {
        comboService.deleteCombo(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/gallery")
    public ResponseEntity<List<com.velaro.velaro_backend.entity.ComboImage>> getGalleryImages(@PathVariable int id) {
        return ResponseEntity.ok(comboService.getGalleryImages(id));
    }

    @PostMapping("/{id}/gallery")
    public ResponseEntity<?> uploadGalleryImage(
            @PathVariable int id,
            @org.springframework.web.bind.annotation.RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            return ResponseEntity.ok(comboService.uploadGalleryImage(id, file));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to upload combo gallery image to R2 for combo {}", id, e);
            return ResponseEntity.internalServerError()
                    .body(java.util.Map.of("error", "Lỗi khi upload ảnh gallery combo"));
        }
    }

    @DeleteMapping("/gallery/{imageId}")
    public ResponseEntity<Void> deleteGalleryImage(@PathVariable int imageId) {
        comboService.deleteGalleryImage(imageId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/items")
    public ResponseEntity<List<com.velaro.velaro_backend.entity.ComboItem>> getComboItems(@PathVariable int id) {
        return ResponseEntity.ok(comboService.getComboItems(id));
    }

    @PostMapping("/{id}/items")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Void> updateComboItems(
            @PathVariable int id,
            @RequestBody List<com.velaro.velaro_backend.dto.ComboItemRequest> items) {
        comboService.updateComboItems(id, items);
        return ResponseEntity.ok().build();
    }

    // --- AI Chatbox Preview ---
    @GetMapping("/preview")
    public ResponseEntity<List<Combo>> getComboPreviews(
            @RequestParam List<Integer> ids) {
        List<Combo> previews = ids.stream()
                .map(id -> {
                    try {
                        return comboService.getComboById(id);
                    } catch (Exception e) {
                        return null;
                    }
                })
                .filter(java.util.Objects::nonNull)
                .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(previews);
    }
}
