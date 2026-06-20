package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.response.MomoPaymentResponse;
import com.velaro.velaro_backend.service.MomoService;
import com.velaro.velaro_backend.service.OrderService;
import com.velaro.velaro_backend.entity.Order;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private MomoService momoService;

    @Autowired
    private OrderService orderService;

    @PostMapping("/momo/create")
    public ResponseEntity<?> createMomoPayment(Authentication authentication, @RequestBody Map<String, Object> payload) {
        try {
            Double parsedAmount = Double.parseDouble(payload.getOrDefault("amount", 50000).toString());
            Long amount = Math.round(parsedAmount);
            String voucherCode = payload.containsKey("voucherCode") ? payload.get("voucherCode").toString() : null;

            Order order = orderService.createOrderFromCart(authentication.getName(), voucherCode);
            String orderId = order.getOrderCode();
            String orderInfo = "Thanh toan don hang " + orderId;
            System.out.println("DEBUG: Calculated amount to send to MoMo: " + amount);
            
            MomoPaymentResponse response = momoService.createPayment(orderId, amount, orderInfo);
            
            if (response != null && response.getPayUrl() != null) {
                return ResponseEntity.ok(Map.of("payUrl", response.getPayUrl()));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Failed to create MoMo payment request",
                        "details", response != null ? response.getMessage() : "Unknown error"
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/momo/retry")
    public ResponseEntity<?> retryMomoPayment(Authentication authentication, @RequestBody Map<String, Object> payload) {
        try {
            Double parsedAmount = Double.parseDouble(payload.getOrDefault("amount", 50000).toString());
            Long amount = Math.round(parsedAmount);
            String orderCode = (String) payload.get("orderCode");
            String orderInfo = "Thanh toan lai don hang " + orderCode;
            
            // Generate unique MoMo orderId to avoid duplicate error
            String momoOrderId = orderCode + "-" + System.currentTimeMillis();
            
            MomoPaymentResponse response = momoService.createPayment(momoOrderId, amount, orderInfo);
            
            if (response != null && response.getPayUrl() != null) {
                return ResponseEntity.ok(Map.of("payUrl", response.getPayUrl()));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Failed to create MoMo payment request",
                        "details", response != null ? response.getMessage() : "Unknown error"
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/momo/ipn")
    public ResponseEntity<?> momoIpn(@RequestBody Map<String, Object> payload) {
        System.out.println("Received IPN from MoMo: " + payload);
        try {
            String orderId = (String) payload.get("orderId");
            // Strip the timestamp suffix if it exists (for retried payments)
            if (orderId != null && orderId.matches(".*-\\d{13}$")) {
                orderId = orderId.substring(0, orderId.lastIndexOf("-"));
            }
            int resultCode = (Integer) payload.get("resultCode");
            Long amountLong = Long.parseLong(payload.get("amount").toString());
            BigDecimal amount = BigDecimal.valueOf(amountLong);
            String transId = String.valueOf(payload.get("transId"));

            orderService.processMomoIpn(orderId, resultCode, amount, transId);
        } catch (Exception e) {
            e.printStackTrace();
        }
        return ResponseEntity.noContent().build();
    }
}
