package com.velaro.velaro_backend.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.request.SepayWebhookRequest;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.Payment;
import com.velaro.velaro_backend.entity.PaymentMethod;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.PaymentMethodRepository;
import com.velaro.velaro_backend.repository.PaymentRepository;
import com.velaro.velaro_backend.service.EmailService;
import com.velaro.velaro_backend.service.OrderService;
import com.velaro.velaro_backend.service.OrderStatusHistoryService;
import com.velaro.velaro_backend.service.SepayService;
import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class SepayServiceImpl implements SepayService {

    @Value("${app.frontend-url:https://velaro-mens-accessories.vercel.app}")
    private String frontendUrl;

    @Value("${sepay.api.token:}")
    private String sepayApiToken;

    @Value("${sepay.api.url:https://my.sepay.vn/userapi/transactions/list}")
    private String sepayApiUrl;

    @Value("${sepay.account-number:0967567061}")
    private String sepayAccountNumber;

    @Value("${sepay.api.sync-cooldown-ms:4000}")
    private long sepaySyncCooldownMs;

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final NotificationDispatchService notificationDispatchService;
    private final OrderService orderService;
    private final OrderStatusHistoryService orderStatusHistoryService;
    private final ObjectMapper objectMapper;
    private final ObjectProvider<SepayService> sepayServiceSelfProvider;

    private final AtomicLong lastSyncAtMs = new AtomicLong(0);
    private final HttpClient sepayHttpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    @Override
    @Transactional
    public void processSepayPayment(String orderCode, BigDecimal amount) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderCode));

        PaymentMethod sepayMethod = paymentMethodRepository.findByMethodName("SePay")
                .orElseGet(() -> {
                    PaymentMethod pm = new PaymentMethod();
                    pm.setMethodName("SePay");
                    pm.setProviderName("SePay Chuyển Khoản");
                    pm.setDescription("Thanh toán chuyển khoản ngân hàng qua SePay");
                    return paymentMethodRepository.save(pm);
                });

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(sepayMethod);
        payment.setTransactionCode("SEPAY-" + System.currentTimeMillis());
        payment.setAmount(amount);
        payment.setPaymentStatus("pending");
        paymentRepository.save(payment);
    }

    @Override
    @Transactional
    public void processWebhook(SepayWebhookRequest request) {
        String content = request.getTransactionContent();
        if (content == null || content.isEmpty()) {
            return;
        }

        // Tách order code từ nội dung chuyển khoản. Ví dụ khách ghi: "Nguyen Van A thanh toan don VLR-241231-ABCD"
        // Tìm pattern VLR-YYMMDD-XXXX (có thể khách hàng viết liền VLRYYMMDDXXXX)
        Pattern pattern = Pattern.compile("(VLR-?\\d{6}-?[A-Z0-9]{4})", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(content);
        
        if (!matcher.find()) {
            System.out.println("No matching order code found in SePay content: " + content);
            return;
        }

        // Lấy chuỗi match được và loại bỏ hết dấu gạch ngang (nếu có)
        String rawMatch = matcher.group(1).toUpperCase().replace("-", "");
        // Reconstruct lại đúng định dạng VLR-YYMMDD-XXXX
        String orderCode = "VLR-" + rawMatch.substring(3, 9) + "-" + rawMatch.substring(9);
        
        Order order = orderRepository.findByOrderCode(orderCode).orElse(null);
        if (order == null) {
            System.out.println("Order not found for code: " + orderCode);
            return;
        }

        if ("paid".equals(order.getOrderStatus()) || "completed".equals(order.getOrderStatus())) {
            // Already paid
            return;
        }

        // Kiểm tra số tiền chuyển. Lấy tổng tiền của đơn hàng từ Payment đang pending
        List<Payment> payments = paymentRepository.findByOrderOrderId(order.getOrderId());
        Payment sepayPayment = payments.stream()
                .filter(p -> "SePay".equalsIgnoreCase(p.getPaymentMethod().getMethodName()) && "pending".equals(p.getPaymentStatus()))
                .findFirst()
                .orElse(null);

        if (sepayPayment == null) {
            System.out.println("No pending SePay payment found for order: " + orderCode);
            return;
        }

        // Nếu chuyển đủ hoặc dư tiền
        if (request.getAmountIn().compareTo(sepayPayment.getAmount()) >= 0) {
            String previousStatus = order.getOrderStatus();
            order.setOrderStatus("paid");
            orderRepository.save(order);
            orderStatusHistoryService.record(order, previousStatus, "paid", "PAYMENT_GATEWAY",
                    "Thanh toán chuyển khoản thành công qua SePay");

            sepayPayment.setPaymentStatus("completed");
            sepayPayment.setTransactionCode(request.getReferenceCode() != null ? request.getReferenceCode() : "SEPAY-" + request.getId());
            sepayPayment.setPaidAt(LocalDateTime.now());
            paymentRepository.save(sepayPayment);

            Map<String, Object> emailParams = null;
            try {
                OrderDetailResponse detail = orderService.getOrderDetail(order.getAccount().getEmail(), order.getOrderId());
                emailParams = EmailService.buildOrderConfirmationParams(detail, frontendUrl);
            } catch (Exception e) {
                System.err.println("Failed to prepare Sepay confirmation email: " + e.getMessage());
            }

            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(order.getAccount().getAccountId())
                    .recipientEmail(order.getAccount().getEmail())
                    .recipientName(order.getAccount().getFullName())
                    .title("Thanh toán thành công")
                    .message("Đơn hàng " + order.getOrderCode() + " đã được thanh toán thành công qua chuyển khoản ngân hàng.")
                    .type(NotificationType.PAYMENT_SUCCESS)
                    .category(NotificationCategory.PAYMENT.name())
                    .actionUrl("/customer/orders/" + order.getOrderCode())
                    .referenceType("ORDER")
                    .referenceId(order.getOrderCode())
                    .dedupKey("SEPAY_PAID:" + order.getOrderCode())
                    .mandatory(false)
                    .sendInApp(true)
                    .sendEmail(emailParams != null)
                    .emailSubject("[Velaro] Đơn hàng của bạn đã được xác nhận - #" + order.getOrderCode())
                    .emailTemplateCode("ORDER_CONFIRMATION")
                    .emailTemplateParams(emailParams)
                    .realtimeEventName("payment_confirmed")
                    .realtimeData(Map.of("orderCode", order.getOrderCode(), "status", "paid", "method", "SEPAY"))
                    .build());
        } else {
            System.out.println("Insufficient amount. Order amount: " + sepayPayment.getAmount() + ", received: " + request.getAmountIn());
        }
    }

    @Override
    public boolean syncOrderPaymentFromSepay(String orderCode) {
        if (orderCode == null || orderCode.isBlank() || sepayApiToken == null || sepayApiToken.isBlank()) {
            return false;
        }

        long now = System.currentTimeMillis();
        long prev = lastSyncAtMs.get();
        if (now - prev < Math.max(1000L, sepaySyncCooldownMs) || !lastSyncAtMs.compareAndSet(prev, now)) {
            return false;
        }

        try {
            String requestUrl = buildTransactionsUrl();
            HttpRequest httpReq = HttpRequest.newBuilder()
                    .uri(URI.create(requestUrl))
                    .timeout(Duration.ofSeconds(6))
                    .header("Authorization", "Bearer " + sepayApiToken.trim())
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = sepayHttpClient.send(httpReq, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                System.err.println("SePay Pull Sync HTTP " + response.statusCode() + ": " + response.body());
                return false;
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode items = root.has("transactions") && root.path("transactions").isArray()
                    ? root.path("transactions")
                    : root.path("data");

            if (!items.isArray() || items.isEmpty()) {
                return false;
            }

            String targetCompactCode = orderCode.toUpperCase().replace("-", "");
            SepayWebhookRequest bestMatch = null;
            BigDecimal bestAmount = BigDecimal.ZERO;

            for (JsonNode tx : items) {
                String content = firstNonEmptyText(tx, "transaction_content", "content", "description");
                if (content == null || !content.toUpperCase().replace("-", "").contains(targetCompactCode)) {
                    continue;
                }

                BigDecimal amountIn = parseDecimal(tx.path("amount_in"));
                if (amountIn.compareTo(BigDecimal.ZERO) <= 0) {
                    amountIn = parseDecimal(tx.path("transferAmount"));
                }
                if (amountIn.compareTo(BigDecimal.ZERO) <= 0) {
                    continue;
                }

                if (bestMatch == null || amountIn.compareTo(bestAmount) > 0) {
                    SepayWebhookRequest req = new SepayWebhookRequest();
                    String idStr = tx.path("id").asText("");
                    if (idStr.matches("\\d+")) {
                        try {
                            req.setId(Integer.parseInt(idStr));
                        } catch (NumberFormatException ignored) {
                            req.setId(0);
                        }
                    }
                    String refCode = firstNonEmptyText(tx, "reference_number", "referenceCode");
                    req.setReferenceCode(refCode != null ? refCode : (!idStr.isBlank() ? "SEPAY-API-" + idStr : null));
                    req.setTransactionContent(content);
                    req.setAmountIn(amountIn);

                    bestMatch = req;
                    bestAmount = amountIn;
                }
            }

            if (bestMatch == null) {
                return false;
            }

            sepayServiceSelfProvider.getObject().processWebhook(bestMatch);
            Order refreshed = orderRepository.findByOrderCode(orderCode).orElse(null);
            return refreshed != null
                    && ("paid".equalsIgnoreCase(refreshed.getOrderStatus())
                    || "completed".equalsIgnoreCase(refreshed.getOrderStatus()));
        } catch (Exception e) {
            System.err.println("SePay Pull Sync error for " + orderCode + ": " + e.getMessage());
            return false;
        }
    }

    private String buildTransactionsUrl() {
        String base = sepayApiUrl != null && !sepayApiUrl.isBlank()
                ? sepayApiUrl.trim()
                : "https://my.sepay.vn/userapi/transactions/list";
        if (base.contains("?")) {
            return base;
        }
        StringBuilder sb = new StringBuilder(base);
        boolean isV2 = base.contains("/v2/");
        sb.append(isV2 ? "?per_page=20" : "?limit=20");
        if (!isV2 && sepayAccountNumber != null && !sepayAccountNumber.isBlank()) {
            sb.append("&account_number=")
                    .append(URLEncoder.encode(sepayAccountNumber.trim(), StandardCharsets.UTF_8));
        }
        return sb.toString();
    }

    private static String firstNonEmptyText(JsonNode node, String... fields) {
        for (String field : fields) {
            JsonNode val = node.path(field);
            if (val != null && !val.isMissingNode() && !val.isNull()) {
                String txt = val.asText("").trim();
                if (!txt.isEmpty()) {
                    return txt;
                }
            }
        }
        return null;
    }

    private static BigDecimal parseDecimal(JsonNode node) {
        if (node == null || node.isMissingNode() || node.isNull()) {
            return BigDecimal.ZERO;
        }
        if (node.isNumber()) {
            return node.decimalValue();
        }
        String text = node.asText("").trim();
        if (text.isEmpty()) {
            return BigDecimal.ZERO;
        }
        try {
            return new BigDecimal(text);
        } catch (NumberFormatException e) {
            return BigDecimal.ZERO;
        }
    }
}
