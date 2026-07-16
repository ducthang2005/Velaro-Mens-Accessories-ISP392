package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ReturnRequestDto;
import com.velaro.velaro_backend.dto.response.ReturnResponse;
import com.velaro.velaro_backend.service.ReturnService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class ReturnController {

    private final ReturnService returnService;

    // ==== CUSTOMER ====

    @PostMapping("/api/returns")
    public ResponseEntity<ReturnResponse> createReturn(
            Authentication authentication,
            @RequestBody ReturnRequestDto dto) {
        return ResponseEntity.ok(returnService.createReturnRequest(authentication.getName(), dto));
    }

    @GetMapping("/api/returns/my")
    public ResponseEntity<List<ReturnResponse>> getMyReturns(Authentication authentication) {
        return ResponseEntity.ok(returnService.getMyReturns(authentication.getName()));
    }

    // ==== STAFF / MANAGER ====

    @GetMapping("/api/staff/returns")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'STAFF')")
    public ResponseEntity<List<ReturnResponse>> getAllReturns(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(returnService.getAllReturns(status));
    }

    @PutMapping("/api/staff/returns/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'STAFF')")
    public ResponseEntity<Void> approveReturn(
            Authentication authentication,
            @PathVariable int id) {
        returnService.approveReturn(authentication.getName(), id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/api/staff/returns/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'STAFF')")
    public ResponseEntity<Void> rejectReturn(
            Authentication authentication,
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        returnService.rejectReturn(authentication.getName(), id, body.get("rejectReason"));
        return ResponseEntity.ok().build();
    }

    // Staff xác nhận khách đã gửi hàng trả về (đang trên đường)
    @PutMapping("/api/staff/returns/{id}/returning")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'STAFF')")
    public ResponseEntity<Void> markReturning(@PathVariable int id) {
        returnService.markReturning(id);
        return ResponseEntity.ok().build();
    }

    // Staff xác nhận đã nhận được hàng trả về (kho)
    @PutMapping("/api/staff/returns/{id}/received")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'STAFF')")
    public ResponseEntity<Void> markReceived(@PathVariable int id) {
        returnService.markReceived(id);
        return ResponseEntity.ok().build();
    }

    // Staff xác nhận đã hoàn tiền thủ công qua SePay/chuyển khoản
    @PutMapping("/api/staff/returns/{id}/refund")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<Void> confirmRefund(
            Authentication authentication,
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        returnService.confirmManualRefund(
                authentication.getName(), id, body.get("refundTransactionCode"));
        return ResponseEntity.ok().build();
    }
}