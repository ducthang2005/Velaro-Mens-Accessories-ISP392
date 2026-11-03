package com.velaro.velaro_backend.controller;

import java.math.BigDecimal;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.velaro.velaro_backend.dto.response.MomoPaymentResponse;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.service.MomoService;
import com.velaro.velaro_backend.service.OrderService;
import com.velaro.velaro_backend.service.SepayService;
import com.velaro.velaro_backend.dto.request.SepayWebhookRequest;
import com.velaro.velaro_backend.dto.response.SepayPaymentResponse;
import org.springframework.beans.factory.annotation.Value;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    @GetMapping("/version")
    public ResponseEntity<?> getPaymentVersion() {
        return ResponseEntity.ok(Map.of(
            "status", "ACTIVE",
            "momoMode", "INSTANT_SANDBOX",
            "timestamp", System.currentTimeMillis()
        ));
    }


    private final MomoService momoService;
    private final OrderService orderService;
    private final SepayService sepayService;

    @Value("${sepay.webhook.token:}")
    private String sepayWebhookToken;

    @PostMapping("/momo/create")
    public ResponseEntity<?> createMomoPayment(Authentication authentication,
            @RequestBody Map<String, Object> payload) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        try {
            Double parsedAmount = Double.parseDouble(payload.getOrDefault("amount", 50000).toString());
            Long amount = Math.round(parsedAmount);
            Double parsedShippingFee = Double.parseDouble(payload.getOrDefault("shippingFee", 0).toString());
            BigDecimal shippingFee = BigDecimal.valueOf(parsedShippingFee);
            String voucherCode = payload.get("voucherCode") != null ? payload.get("voucherCode").toString() : null;
            String shippingName = payload.get("shippingName") != null ? payload.get("shippingName").toString() : null;
            String shippingPhone = payload.get("shippingPhone") != null ? payload.get("shippingPhone").toString() : null;
            String shippingAddress = payload.get("shippingAddress") != null ? payload.get("shippingAddress").toString() : null;
            String shippingWardCode = payload.get("shippingWardCode") != null ? payload.get("shippingWardCode").toString() : null;
            Integer shippingDistrictId = payload.get("shippingDistrictId") != null ? 
                                         Integer.parseInt(payload.get("shippingDistrictId").toString()) : null;

            Order order = orderService.createOrderFromCart(authentication.getName(), voucherCode, shippingFee,
                                                           shippingName, shippingPhone, shippingAddress, 
                                                           shippingWardCode, shippingDistrictId);
            String orderId = order.getOrderCode();
            String orderInfo = "Thanh toan don hang " + orderId;
            System.out.println("DEBUG: Calculated amount to send to MoMo: " + amount);

            String origin = payload.get("origin") != null ? payload.get("origin").toString() : null;
            String redirectUrl = payload.get("redirectUrl") != null ? payload.get("redirectUrl").toString() : null;

            MomoPaymentResponse response = momoService.createPayment(orderId, amount, orderInfo, redirectUrl, origin);

            if (response != null && response.getPayUrl() != null) {
                return ResponseEntity.ok(Map.of("payUrl", response.getPayUrl()));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Failed to create MoMo payment request",
                        "details", response != null ? response.getMessage() : "Unknown error"));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal error"));
        }
    }

    @PostMapping("/cod/create")
    public ResponseEntity<?> createCodPayment(Authentication authentication,
            @RequestBody Map<String, Object> payload) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        try {
            Double parsedAmount = Double.parseDouble(payload.getOrDefault("amount", 0).toString());
            BigDecimal amount = BigDecimal.valueOf(parsedAmount);
            Double parsedShippingFee = Double.parseDouble(payload.getOrDefault("shippingFee", 0).toString());
            BigDecimal shippingFee = BigDecimal.valueOf(parsedShippingFee);
            String voucherCode = payload.get("voucherCode") != null ? payload.get("voucherCode").toString() : null;
            String shippingName = payload.get("shippingName") != null ? payload.get("shippingName").toString() : null;
            String shippingPhone = payload.get("shippingPhone") != null ? payload.get("shippingPhone").toString() : null;
            String shippingAddress = payload.get("shippingAddress") != null ? payload.get("shippingAddress").toString() : null;
            String shippingWardCode = payload.get("shippingWardCode") != null ? payload.get("shippingWardCode").toString() : null;
            Integer shippingDistrictId = payload.get("shippingDistrictId") != null ? 
                                         Integer.parseInt(payload.get("shippingDistrictId").toString()) : null;

            Order order = orderService.createOrderFromCart(authentication.getName(), voucherCode, shippingFee,
                                                           shippingName, shippingPhone, shippingAddress, 
                                                           shippingWardCode, shippingDistrictId);
            orderService.processCodPayment(order.getOrderCode(), amount);

            return ResponseEntity.ok(Map.of("orderCode", order.getOrderCode()));
        } catch (Exception e) {
            System.out.println("DEBUG COD PAYMENT ERROR: " + e.getMessage());
            e.printStackTrace(System.out);
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal error"));
        }
    }

    @PostMapping("/momo/retry")
    public ResponseEntity<?> retryMomoPayment(Authentication authentication, @RequestBody Map<String, Object> payload) {
        try {
            Double parsedAmount = Double.parseDouble(payload.getOrDefault("amount", 50000).toString());
            Long amount = Math.round(parsedAmount);
            String orderCode = (String) payload.get("orderCode");
            String origin = payload.get("origin") != null ? payload.get("origin").toString() : null;
            String redirectUrl = payload.get("redirectUrl") != null ? payload.get("redirectUrl").toString() : null;
            String orderInfo = "Thanh toan lai don hang " + orderCode;

            // Generate unique MoMo orderId to avoid duplicate error
            String momoOrderId = orderCode + "-" + System.currentTimeMillis();

            MomoPaymentResponse response = momoService.createPayment(momoOrderId, amount, orderInfo, redirectUrl, origin);

            if (response != null && response.getPayUrl() != null) {
                return ResponseEntity.ok(Map.of("payUrl", response.getPayUrl()));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Failed to create MoMo payment request",
                        "details", response != null ? response.getMessage() : "Unknown error"));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal error"));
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
            int resultCode = Integer.parseInt(payload.get("resultCode").toString());
            Long amountLong = Long.parseLong(payload.get("amount").toString());
            BigDecimal amount = BigDecimal.valueOf(amountLong);
            String transId = String.valueOf(payload.get("transId"));

            orderService.processMomoIpn(orderId, resultCode, amount, transId);
        } catch (Exception e) {
            e.printStackTrace();
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/sepay/create")
    public ResponseEntity<?> createSepayPayment(Authentication authentication,
            @RequestBody Map<String, Object> payload) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        try {
            Double parsedAmount = Double.parseDouble(payload.getOrDefault("amount", 0).toString());
            BigDecimal amount = BigDecimal.valueOf(parsedAmount);
            Double parsedShippingFee = Double.parseDouble(payload.getOrDefault("shippingFee", 0).toString());
            BigDecimal shippingFee = BigDecimal.valueOf(parsedShippingFee);
            String voucherCode = payload.get("voucherCode") != null ? payload.get("voucherCode").toString() : null;
            String shippingName = payload.get("shippingName") != null ? payload.get("shippingName").toString() : null;
            String shippingPhone = payload.get("shippingPhone") != null ? payload.get("shippingPhone").toString() : null;
            String shippingAddress = payload.get("shippingAddress") != null ? payload.get("shippingAddress").toString() : null;
            String shippingWardCode = payload.get("shippingWardCode") != null ? payload.get("shippingWardCode").toString() : null;
            Integer shippingDistrictId = payload.get("shippingDistrictId") != null ? 
                                         Integer.parseInt(payload.get("shippingDistrictId").toString()) : null;

            Order order = orderService.createOrderFromCart(authentication.getName(), voucherCode, shippingFee,
                                                           shippingName, shippingPhone, shippingAddress, 
                                                           shippingWardCode, shippingDistrictId);
            sepayService.processSepayPayment(order.getOrderCode(), amount);

            return ResponseEntity.ok(new SepayPaymentResponse(order.getOrderCode(), amount));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal error"));
        }
    }

    @PostMapping("/sepay/webhook")
    public ResponseEntity<?> sepayWebhook(
            @org.springframework.web.bind.annotation.RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody SepayWebhookRequest payload) {
        
        System.out.println("Received SePay Webhook: " + payload);
        
        // Xác thực token nếu có cấu hình
        if (sepayWebhookToken != null && !sepayWebhookToken.isEmpty()) {
            if (authHeader == null) {
                return ResponseEntity.status(401).body(Map.of("success", false, "message", "Unauthorized"));
            }
            String token = authHeader.replace("Bearer ", "").replace("Apikey ", "");
            if (!token.equals(sepayWebhookToken)) {
                return ResponseEntity.status(401).body(Map.of("success", false, "message", "Unauthorized"));
            }
        }

        try {
            sepayService.processWebhook(payload);
            return ResponseEntity.ok(Map.of("success", true));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/sepay/status/{orderCode}")
    public ResponseEntity<?> checkSepayStatus(Authentication authentication, @org.springframework.web.bind.annotation.PathVariable String orderCode) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        try {
            Order order = orderService.getAllOrders().stream()
                    .filter(o -> o.getOrderCode().equals(orderCode))
                    .findFirst()
                    .map(dto -> {
                        Order entity = new Order();
                        entity.setOrderStatus(dto.getOrderStatus());
                        return entity;
                    })
                    .orElse(null);
            
            if (order != null) {
                return ResponseEntity.ok(Map.of("status", order.getOrderStatus()));
            }
            // Fallback if not found in list (though it should be)
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
