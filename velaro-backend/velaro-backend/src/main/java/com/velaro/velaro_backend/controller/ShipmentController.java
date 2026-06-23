package com.velaro.velaro_backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.velaro.velaro_backend.dto.request.GhnCreateOrderRequest;
import com.velaro.velaro_backend.dto.request.GhnFeeRequest;
import com.velaro.velaro_backend.service.GhnService;
import com.velaro.velaro_backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/shipment")
@RequiredArgsConstructor
public class ShipmentController {

    private final GhnService ghnService;
    private final OrderService orderService;

    // Tính phí vận chuyển (public - dùng ở checkout)
    @PostMapping("/calculate-fee")
    public ResponseEntity<JsonNode> calculateFee(@RequestBody GhnFeeRequest request) {
        return ResponseEntity.ok(ghnService.calculateFee(request));
    }

    // Tạo đơn (chỉ MANAGER)
    @PostMapping("/create-order")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<JsonNode> createOrder(@RequestBody GhnCreateOrderRequest request) {
        return ResponseEntity.ok(ghnService.createOrder(request));
    }

    // Tracking (public - khách hàng tra cứu)
    @GetMapping("/tracking/{orderCode}")
    public ResponseEntity<JsonNode> trackOrder(@PathVariable String orderCode) {
        return ResponseEntity.ok(ghnService.trackOrder(orderCode));
    }

    // Hủy đơn (chỉ MANAGER)
    @PostMapping("/cancel/{orderCode}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<JsonNode> cancelOrder(@PathVariable String orderCode) {
        return ResponseEntity.ok(ghnService.cancelOrder(orderCode));
    }

    // Danh mục địa chỉ
    @GetMapping("/provinces")
    public ResponseEntity<JsonNode> getProvinces() {
        return ResponseEntity.ok(ghnService.getProvinces());
    }

    @GetMapping("/districts/{provinceId}")
    public ResponseEntity<JsonNode> getDistricts(@PathVariable int provinceId) {
        return ResponseEntity.ok(ghnService.getDistricts(provinceId));
    }

    @GetMapping("/wards/{districtId}")
    public ResponseEntity<JsonNode> getWards(@PathVariable int districtId) {
        return ResponseEntity.ok(ghnService.getWards(districtId));
    }

    // Webhook để nhận trạng thái từ GHN hoặc từ tool test giả lập
    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody com.velaro.velaro_backend.dto.request.GhnWebhookRequest payload) {
        String trackingCode = payload.getOrderCode();
        String status = payload.getStatus();
        
        if (trackingCode != null && status != null) {
            orderService.processGhnWebhook(trackingCode, status);
            return ResponseEntity.ok("Received");
        }
        return ResponseEntity.badRequest().body("Invalid payload");
    }
}