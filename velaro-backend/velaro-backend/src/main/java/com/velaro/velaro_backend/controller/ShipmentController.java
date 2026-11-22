package com.velaro.velaro_backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.velaro.velaro_backend.dto.request.AddressVerifyRequest;
import com.velaro.velaro_backend.dto.request.GhnCreateOrderRequest;
import com.velaro.velaro_backend.dto.request.GhnFeeRequest;
import com.velaro.velaro_backend.dto.response.AddressSuggestionResponse;
import com.velaro.velaro_backend.dto.response.AddressVerifyResponse;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.OrderItem;
import com.velaro.velaro_backend.entity.Combo;
import com.velaro.velaro_backend.repository.OrderItemRepository;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.ComboRepository;
import com.velaro.velaro_backend.service.AddressVerificationService;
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
    private final AddressVerificationService addressVerificationService;
    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ComboRepository comboRepository;

    // Gợi ý địa chỉ chi tiết theo khu vực Phường/Xã - Tỉnh/TP đã chọn
    @GetMapping("/suggest-address")
    public ResponseEntity<java.util.List<AddressSuggestionResponse>> suggestAddress(
            @RequestParam String q,
            @RequestParam(required = false) String provinceId,
            @RequestParam(required = false) String provinceName,
            @RequestParam(required = false) String wardCode,
            @RequestParam(required = false) String wardName
    ) {
        return ResponseEntity.ok(addressVerificationService.suggestAddresses(
                q, provinceId, provinceName, wardCode, wardName
        ));
    }

    // Kiểm tra trùng khớp địa chỉ chi tiết với Phường/Xã - Tỉnh/TP đã chọn
    @PostMapping("/verify-address")
    public ResponseEntity<AddressVerifyResponse> verifyAddress(@RequestBody AddressVerifyRequest request) {
        return ResponseEntity.ok(addressVerificationService.verifyAddress(request));
    }

    // Tính phí vận chuyển (public - dùng ở checkout)
    @PostMapping("/calculate-fee")
    public ResponseEntity<JsonNode> calculateFee(@RequestBody GhnFeeRequest request) {
        return ResponseEntity.ok(ghnService.calculateFee(request));
    }

    // Tạo đơn GHN từ orderId (backend tự build payload)
    @PostMapping("/push-to-ghn/{orderId}")
    @PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")
    public ResponseEntity<?> pushToGhn(@PathVariable int orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        if (order.getTrackingCode() != null && !order.getTrackingCode().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(java.util.Map.of("message", "\u0110\u01a1n h\u00e0ng \u0111\u00e3 c\u00f3 m\u00e3 v\u1eadn \u0111\u01a1n: " + order.getTrackingCode()));
        }

        java.util.List<OrderItem> items = orderItemRepository.findByOrderOrderId(orderId);

        // Calculate total from items
        long totalAmount = items.stream()
                .mapToLong(item -> {
                    long price = 0;
                    if (item.getComboId() != null) {
                        Combo c = comboRepository.findById(item.getComboId()).orElse(null);
                        if (c != null) price = c.getPrice().longValue();
                    } else if (item.getVariant() != null) {
                        price = item.getVariant().getPrice().longValue();
                    }
                    return price * item.getQuantity();
                })
                .sum();
        if (order.getShippingFee() != null) {
            totalAmount += order.getShippingFee().longValue();
        }

        // Build payload
        GhnCreateOrderRequest payload = new GhnCreateOrderRequest();
        payload.setPaymentTypeId(1);
        payload.setNote("Đơn hàng từ Velaro");
        payload.setRequiredNote("CHOTHUHANG");
        payload.setToName(order.getShippingName() != null ? order.getShippingName() : order.getAccount().getFullName());
        payload.setToPhone(order.getShippingPhone() != null ? order.getShippingPhone() : order.getAccount().getPhone());
        payload.setToAddress(order.getShippingAddress() != null ? order.getShippingAddress() : order.getAccount().getAddress());
        // === RESOLVE DISTRICT & WARD via GHN Master Data ===
        int toDistrictId = order.getShippingDistrictId() != null ? order.getShippingDistrictId() : 1452;
        String dbWardCode = order.getShippingWardCode();

        // Always validate wardCode against GHN master data to ensure it's accepted
        String validatedWardCode = ghnService.validateOrFindWardCode(toDistrictId, dbWardCode);

        // If the order's district has no valid wards in GHN, fallback to Quận 10 HCM
        if (validatedWardCode == null) {
            org.slf4j.LoggerFactory.getLogger(getClass()).warn(
                "[pushToGhn] No valid ward for districtId={}. Falling back to Quận 10 (1452)", toDistrictId
            );
            toDistrictId = 1452;
            validatedWardCode = ghnService.getFirstWardCode(1452);
        }
        if (validatedWardCode == null) {
            return ResponseEntity.badRequest()
                    .body(java.util.Map.of("message", "Không tìm được phường hợp lệ trên GHN. Vui lòng liên hệ admin."));
        }

        payload.setToDistrictId(toDistrictId);
        payload.setToWardCode(validatedWardCode);

        org.slf4j.LoggerFactory.getLogger(getClass()).info(
            "[pushToGhn] orderId={} wardCode={} (db={}) districtId={}",
            orderId, validatedWardCode, dbWardCode, toDistrictId
        );
        payload.setCodAmount(0L);
        payload.setContent("Giao đơn hàng " + order.getOrderCode());
        payload.setWeight(500);
        payload.setLength(20);
        payload.setWidth(20);
        payload.setHeight(10);
        payload.setInsuranceValue(totalAmount);
        payload.setServiceTypeId(2);
        // Thông tin kho shop Velaro (FROM address) — bắt buộc để GHN biết điểm lấy hàng
        payload.setFromName("Velaro Shop");
        payload.setFromPhone("0909000111");
        payload.setFromAddress("101 Nguyen Chi Thanh, Phuong 3");
        payload.setFromDistrictId(1452);
        String fromWard = ghnService.getFirstWardCode(1452);
        if (fromWard != null) {
            payload.setFromWardCode(fromWard);
        }
        payload.setItems(items.stream().map(item -> {
            GhnCreateOrderRequest.GhnOrderItem gi = new GhnCreateOrderRequest.GhnOrderItem();
            gi.setQuantity(item.getQuantity());
            
            if (item.getComboId() != null) {
                Combo c = comboRepository.findById(item.getComboId()).orElse(null);
                gi.setName(c != null ? c.getComboName() : "Combo Velaro");
                gi.setPrice(c != null ? c.getPrice().longValue() : 0L);
            } else if (item.getVariant() != null) {
                gi.setName(item.getVariant().getProduct().getProductName());
                gi.setPrice(item.getVariant().getPrice().longValue());
            }
            return gi;
        }).collect(java.util.stream.Collectors.toList()));

        // Call GHN
        JsonNode ghnResponse;
        try {
            ghnResponse = ghnService.createOrder(payload);
        } catch (Exception e) {
            return ResponseEntity.status(502)
                    .body(java.util.Map.of("message", e.getMessage()));
        }

        // Extract tracking code (success path)
        if (ghnResponse != null && ghnResponse.has("data") && !ghnResponse.get("data").isNull()
                && ghnResponse.get("data").has("order_code")) {
            String trackingCode = ghnResponse.get("data").get("order_code").asText();
            orderService.assignTracking(orderId, trackingCode, "GHN");
            return ResponseEntity.ok(java.util.Map.of(
                    "trackingCode", trackingCode,
                    "message", "Tạo đơn GHN thành công! Mã VĐ: " + trackingCode
            ));
        }
        // GHN returned error body (4xx captured as JsonNode)
        String ghnErrorMsg = ghnResponse != null && ghnResponse.has("message")
                ? ghnResponse.get("message").asText()
                : (ghnResponse != null ? ghnResponse.toString() : "null");
        String ghnCodeMsg = ghnResponse != null && ghnResponse.has("code_message_value")
                ? ghnResponse.get("code_message_value").asText()
                : "";
        String combined = ghnCodeMsg.isBlank() ? ghnErrorMsg : ghnErrorMsg + " — " + ghnCodeMsg;
        return ResponseEntity.badRequest()
                .body(java.util.Map.of("message", "Lỗi GHN: " + combined));
    }

    // Tạo đơn GHN từ payload thủ công (MANAGER, STAFF)
    @PostMapping("/create-order")
    @PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")
    public ResponseEntity<JsonNode> createOrder(@RequestBody GhnCreateOrderRequest request) {
        return ResponseEntity.ok(ghnService.createOrder(request));
    }

    // Tracking (public - khách hàng tra cứu)
    @GetMapping("/tracking/{orderCode}")
    public ResponseEntity<JsonNode> trackOrder(@PathVariable String orderCode) {
        return ResponseEntity.ok(ghnService.trackOrder(orderCode));
    }

    // Hủy đơn (MANAGER, STAFF)
    @PostMapping("/cancel/{orderCode}")
    @PreAuthorize("hasAnyRole('MANAGER', 'STAFF')")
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