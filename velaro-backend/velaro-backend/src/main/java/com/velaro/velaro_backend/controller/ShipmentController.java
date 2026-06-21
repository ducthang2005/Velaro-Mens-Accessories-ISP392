package com.velaro.velaro_backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.velaro.velaro_backend.dto.request.CreateShipmentRequest;
import com.velaro.velaro_backend.dto.request.ShipmentFeeRequest;
import com.velaro.velaro_backend.service.ViettelPostService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/shipment")
public class ShipmentController {

    private final ViettelPostService viettelPostService;

    public ShipmentController(ViettelPostService viettelPostService) {
        this.viettelPostService = viettelPostService;
    }

    // Tính phí vận chuyển (public - dùng ở checkout)
    @PostMapping("/calculate-fee")
    public ResponseEntity<JsonNode> calculateFee(@RequestBody ShipmentFeeRequest request) {
        return ResponseEntity.ok(viettelPostService.calculateFee(request));
    }

    // Tạo đơn (chỉ manager/admin)
    @PostMapping("/create-order")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<JsonNode> createOrder(@RequestBody CreateShipmentRequest request) {
        return ResponseEntity.ok(viettelPostService.createOrder(request));
    }

    // Tracking (public - khách hàng tra cứu)
    @GetMapping("/tracking/{orderNumber}")
    public ResponseEntity<JsonNode> trackOrder(@PathVariable String orderNumber) {
        return ResponseEntity.ok(viettelPostService.trackOrder(orderNumber));
    }

    // Hủy đơn (chỉ manager/admin)
    @PostMapping("/cancel/{orderNumber}")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<JsonNode> cancelOrder(
            @PathVariable String orderNumber,
            @RequestParam(required = false, defaultValue = "Hủy đơn hàng") String note) {
        return ResponseEntity.ok(viettelPostService.cancelOrder(orderNumber, note));
    }

    // Danh mục địa chỉ
    @GetMapping("/provinces")
    public ResponseEntity<JsonNode> getProvinces() {
        return ResponseEntity.ok(viettelPostService.getProvinces());
    }

    @GetMapping("/districts/{provinceId}")
    public ResponseEntity<JsonNode> getDistricts(@PathVariable Integer provinceId) {
        return ResponseEntity.ok(viettelPostService.getDistricts(provinceId));
    }

    @GetMapping("/wards/{districtId}")
    public ResponseEntity<JsonNode> getWards(@PathVariable Integer districtId) {
        return ResponseEntity.ok(viettelPostService.getWards(districtId));
    }
}