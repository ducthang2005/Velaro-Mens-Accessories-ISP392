package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.AdjustStockRequest;
import com.velaro.velaro_backend.dto.response.InventoryResponse;
import com.velaro.velaro_backend.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<List<InventoryResponse>> getAllInventories() {
        return ResponseEntity.ok(inventoryService.getAllInventories());
    }

    @GetMapping("/variant/{variantId}")
    public ResponseEntity<InventoryResponse> getInventoryByVariantId(@PathVariable int variantId) {
        return ResponseEntity.ok(inventoryService.getInventoryByVariantId(variantId));
    }

    @PutMapping("/{variantId}/adjust")
    @PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")
    public ResponseEntity<?> adjustStock(@PathVariable int variantId, @RequestBody AdjustStockRequest request) {
        try {
            InventoryResponse response = inventoryService.adjustStock(variantId, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
