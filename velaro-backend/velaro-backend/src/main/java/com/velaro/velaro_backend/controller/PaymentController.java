package com.velaro.velaro_backend.controller;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletRequest;

import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.Payment;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.PaymentRepository;
import com.velaro.velaro_backend.service.OrderService;
import com.velaro.velaro_backend.service.SepayService;
import com.velaro.velaro_backend.service.VnPayService;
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
            "gateway", "VNPAY_SANDBOX",
            "timestamp", System.currentTimeMillis()
        ));
    }

    private final VnPayService vnPayService;
    private final OrderService orderService;
    private final SepayService sepayService;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    @Value("${sepay.webhook.token:}")
    private String sepayWebhookToken;

    @PostMapping("/vnpay/create")
    public ResponseEntity<?> createVnPayPayment(Authentication authentication,
            @RequestBody Map<String, Object> payload,
            HttpServletRequest request) {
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
            String orderCode = order.getOrderCode();
            String orderInfo = "Thanh toan don hang " + orderCode;

            String redirectUrl = payload.get("redirectUrl") != null ? payload.get("redirectUrl").toString() : null;
            String ipAddress = request.getHeader("X-FORWARDED-FOR");
            if (ipAddress == null || ipAddress.isEmpty()) {
                ipAddress = request.getRemoteAddr();
            }

            String payUrl = vnPayService.createPaymentUrl(orderCode, amount, orderInfo, redirectUrl, ipAddress);

            return ResponseEntity.ok(Map.of("payUrl", payUrl, "orderCode", orderCode));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal error"));
        }
    }

    @PostMapping("/vnpay/retry")
    public ResponseEntity<?> retryVnPayPayment(Authentication authentication, 
            @RequestBody Map<String, Object> payload,
            HttpServletRequest request) {
        try {
            Double parsedAmount = Double.parseDouble(payload.getOrDefault("amount", 50000).toString());
            Long amount = Math.round(parsedAmount);
            String orderCode = (String) payload.get("orderCode");
            String redirectUrl = payload.get("redirectUrl") != null ? payload.get("redirectUrl").toString() : null;
            String orderInfo = "Thanh toan lai don hang " + orderCode;

            String ipAddress = request.getHeader("X-FORWARDED-FOR");
            if (ipAddress == null || ipAddress.isEmpty()) {
                ipAddress = request.getRemoteAddr();
            }

            String payUrl = vnPayService.createPaymentUrl(orderCode, amount, orderInfo, redirectUrl, ipAddress);

            return ResponseEntity.ok(Map.of("payUrl", payUrl, "orderCode", orderCode));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal error"));
        }
    }

    @PostMapping("/vnpay/verify")
    public ResponseEntity<?> verifyVnPayPayment(@RequestBody Map<String, String> payload) {
        System.out.println("Received VNPay verify request: " + payload);
        try {
            String orderCode = payload.get("vnp_TxnRef");
            if (orderCode != null && orderCode.contains("-")) {
                String[] parts = orderCode.split("-");
                if (parts.length > 1 && parts[parts.length - 1].matches("\\d{13}")) {
                    orderCode = orderCode.substring(0, orderCode.lastIndexOf("-"));
                }
            }

            String responseCode = payload.getOrDefault("vnp_ResponseCode", "99");
            String transId = payload.getOrDefault("vnp_TransactionNo", "VNPAY_" + System.currentTimeMillis());
            String rawAmount = payload.getOrDefault("vnp_Amount", "0");
            BigDecimal amount = BigDecimal.valueOf(Double.parseDouble(rawAmount) / 100.0);

            boolean isSignatureValid = vnPayService.verifySignature(payload);
            System.out.println("VNPay signature valid: " + isSignatureValid);

            orderService.processVnPayPayment(orderCode, responseCode, amount, transId);

            return ResponseEntity.ok(Map.of(
                "success", "00".equals(responseCode),
                "orderCode", orderCode,
                "responseCode", responseCode
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @RequestMapping(value = "/vnpay/ipn", method = {RequestMethod.GET, RequestMethod.POST})
    public ResponseEntity<Map<String, String>> processVnPayIpn(@RequestParam Map<String, String> params) {
        System.out.println("Received VNPay IPN request: " + params);
        try {
            boolean isSignatureValid = vnPayService.verifySignature(params);
            if (!isSignatureValid) {
                System.out.println("VNPay IPN: Invalid Checksum");
                return ResponseEntity.ok(Map.of("RspCode", "97", "Message", "Invalid Checksum"));
            }

            String orderCode = params.get("vnp_TxnRef");
            if (orderCode != null && orderCode.contains("-")) {
                String[] parts = orderCode.split("-");
                if (parts.length > 1 && parts[parts.length - 1].matches("\\d{13}")) {
                    orderCode = orderCode.substring(0, orderCode.lastIndexOf("-"));
                }
            }

            String responseCode = params.getOrDefault("vnp_ResponseCode", "99");
            String transId = params.getOrDefault("vnp_TransactionNo", "VNPAY_" + System.currentTimeMillis());
            String rawAmount = params.getOrDefault("vnp_Amount", "0");
            BigDecimal amount = BigDecimal.valueOf(Double.parseDouble(rawAmount) / 100.0);

            orderService.processVnPayPayment(orderCode, responseCode, amount, transId);

            return ResponseEntity.ok(Map.of("RspCode", "00", "Message", "Confirm Success"));
        } catch (Exception e) {
            e.printStackTrace();
            if (e.getMessage() != null && e.getMessage().contains("Order not found")) {
                return ResponseEntity.ok(Map.of("RspCode", "01", "Message", "Order not found"));
            }
            return ResponseEntity.ok(Map.of("RspCode", "99", "Message", "Unknown error: " + (e.getMessage() != null ? e.getMessage() : "Error")));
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
            Order order = orderRepository.findByOrderCode(orderCode).orElse(null);
            if (order == null) {
                return ResponseEntity.notFound().build();
            }

            boolean isPrivileged = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(a -> "ROLE_ADMIN".equals(a) || "ROLE_MANAGER".equals(a) || "ROLE_STAFF".equals(a));
            String ownerEmail = order.getAccount() != null ? order.getAccount().getEmail() : null;
            if (!isPrivileged && (ownerEmail == null || !ownerEmail.equalsIgnoreCase(authentication.getName()))) {
                return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
            }

            String status = order.getOrderStatus();
            if (!"paid".equalsIgnoreCase(status) && !"completed".equalsIgnoreCase(status)) {
                if (sepayService.syncOrderPaymentFromSepay(orderCode)) {
                    order = orderRepository.findByOrderCode(orderCode).orElse(order);
                    status = order.getOrderStatus();
                }
            }

            List<Payment> payments = paymentRepository.findByOrderOrderId(order.getOrderId());
            BigDecimal amount = payments.stream()
                    .filter(p -> p.getPaymentMethod() != null && "SePay".equalsIgnoreCase(p.getPaymentMethod().getMethodName()))
                    .map(Payment::getAmount)
                    .filter(Objects::nonNull)
                    .findFirst()
                    .orElseGet(() -> payments.stream()
                            .map(Payment::getAmount)
                            .filter(Objects::nonNull)
                            .findFirst()
                            .orElse(BigDecimal.ZERO));

            Map<String, Object> body = new HashMap<>();
            body.put("status", status != null ? status : "pending");
            body.put("amount", amount);
            body.put("orderId", order.getOrderId());
            body.put("orderCode", order.getOrderCode());
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal error"));
        }
    }
}
