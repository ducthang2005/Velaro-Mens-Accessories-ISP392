package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import com.velaro.velaro_backend.dto.response.OrderResponse;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getUserOrders(Authentication authentication) {
        return ResponseEntity.ok(orderService.getUserOrders(authentication.getName()));
    }

    @GetMapping("/manager/all")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDetailResponse> getOrderDetail(Authentication authentication, @PathVariable int id) {
        return ResponseEntity.ok(orderService.getOrderDetail(authentication.getName(), id));
    }

    // Manager gán mã tracking sau khi tạo vận đơn
    @PutMapping("/{id}/tracking")
    @PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")
    public ResponseEntity<Void> assignTracking(
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        orderService.assignTracking(id, body.get("trackingCode"), body.get("shippingService"));
        return ResponseEntity.ok().build();
    }

    // Manager cập nhật trạng thái đơn hàng (ví dụ: mô phỏng giao thành công)
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'STAFF')")
    public ResponseEntity<Void> updateOrderStatus(
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        orderService.updateOrderStatus(id, body.get("status"));
        return ResponseEntity.ok().build();
    }

    // Customer xác nhận đã nhận hàng
    @PutMapping("/{id}/complete")
    public ResponseEntity<Void> completeOrder(
            Authentication authentication,
            @PathVariable int id) {
        orderService.completeOrder(authentication.getName(), id);
        return ResponseEntity.ok().build();
    }

    @org.springframework.web.bind.annotation.GetMapping("/debug-order/{orderCode}")
    public ResponseEntity<?> debugOrder(@PathVariable String orderCode) {
        try {
            OrderResponse order = orderService.getAllOrders().stream()
                .filter(o -> o.getOrderCode().equals(orderCode))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Not found"));
            
            java.util.Map<String, Object> info = new java.util.HashMap<>();
            info.put("status", order.getOrderStatus());
            info.put("createdAt", order.getCreatedAt());
            info.put("nowUtc", java.time.LocalDateTime.now(java.time.ZoneId.of("UTC")));
            info.put("nowLocal", java.time.LocalDateTime.now());
            
            if (order.getCreatedAt() != null) {
                info.put("minutesBetween", java.time.temporal.ChronoUnit.MINUTES.between(
                    order.getCreatedAt(), java.time.LocalDateTime.now(java.time.ZoneId.of("UTC"))));
            }
            return ResponseEntity.ok(info);
        } catch(Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }
}