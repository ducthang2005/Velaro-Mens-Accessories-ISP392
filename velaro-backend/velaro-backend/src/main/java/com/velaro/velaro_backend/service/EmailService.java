package com.velaro.velaro_backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.dto.request.ContactRequest;
import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import com.velaro.velaro_backend.dto.response.OrderItemDto;
import com.velaro.velaro_backend.notification.service.BrevoEmailClient;
import com.velaro.velaro_backend.notification.template.NotificationEmailTemplateRenderer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final BrevoEmailClient brevoEmailClient;
    private final NotificationEmailTemplateRenderer templateRenderer;
    private final ObjectMapper objectMapper;

    public void sendEmail(String toEmail, String toName, String subject, String htmlContent, String replyToEmail) {
        try {
            brevoEmailClient.sendEmail(toEmail, toName, subject, htmlContent, replyToEmail);
        } catch (Exception e) {
            log.warn("Failed to send direct email to {} [{}]: {}", toEmail, subject, e.getMessage());
        }
    }

    public void sendEmail(String toEmail, String toName, String subject, String htmlContent) {
        sendEmail(toEmail, toName, subject, htmlContent, null);
    }

    /**
     * OTP emails are sent asynchronously in-memory and never persisted to DB outbox/notifications.
     */
    @Async("notificationExecutor")
    public void sendOtpEmail(String toEmail, String otp, String purpose) {
        String htmlContent = templateRenderer.renderOtpHtml(otp, purpose);
        sendEmail(toEmail, null, "[Velaro] Mã xác thực OTP", htmlContent);
    }

    public void sendSupportReply(String toEmail, String customerName,
            String staffName, String ticketTitle, String replyContent) {
        Map<String, Object> params = new HashMap<>();
        params.put("customerName", customerName);
        params.put("staffName", staffName);
        params.put("ticketTitle", ticketTitle);
        params.put("replyContent", replyContent);
        String htmlContent = templateRenderer.render("SUPPORT_REPLY", toJson(params));
        sendEmail(toEmail, customerName, "[Velaro] Phản hồi yêu cầu hỗ trợ: " + ticketTitle, htmlContent);
    }

    public void sendOrderConfirmationEmail(String toEmail, OrderDetailResponse orderDetail, String frontendUrl) {
        Map<String, Object> params = buildOrderConfirmationParams(orderDetail, frontendUrl);
        String htmlContent = templateRenderer.render("ORDER_CONFIRMATION", toJson(params));
        sendEmail(toEmail, orderDetail.getCustomerName(),
                "[Velaro] Đơn hàng của bạn đã được xác nhận - #" + orderDetail.getOrderCode(), htmlContent);
    }

    public void sendDeliverySuccessEmail(String toEmail, String customerName, String orderCode, String frontendUrl) {
        Map<String, Object> params = new HashMap<>();
        params.put("customerName", customerName);
        params.put("orderCode", orderCode);
        params.put("frontendUrl", frontendUrl);
        String htmlContent = templateRenderer.render("DELIVERY_SUCCESS", toJson(params));
        sendEmail(toEmail, customerName, "[Velaro] Đơn hàng #" + orderCode + " đã được giao thành công", htmlContent);
    }

    public void sendRefundSuccessEmail(String toEmail, String customerName, String orderCode,
            BigDecimal refundAmount, String frontendUrl) {
        Map<String, Object> params = new HashMap<>();
        params.put("customerName", customerName);
        params.put("orderCode", orderCode);
        params.put("refundAmount", refundAmount);
        params.put("frontendUrl", frontendUrl);
        String htmlContent = templateRenderer.render("REFUND_SUCCESS", toJson(params));
        sendEmail(toEmail, customerName, "[Velaro] Hoàn tiền thành công cho đơn hàng #" + orderCode, htmlContent);
    }

    public void sendBirthdayVoucherEmail(String toEmail, String customerName, String voucherCode,
            int discountPercent, String expireDateStr, String frontendUrl) {
        Map<String, Object> params = new HashMap<>();
        params.put("customerName", customerName);
        params.put("voucherCode", voucherCode);
        params.put("discountPercent", discountPercent);
        params.put("expireDateStr", expireDateStr);
        params.put("frontendUrl", frontendUrl);
        String htmlContent = templateRenderer.render("BIRTHDAY_VOUCHER", toJson(params));
        sendEmail(toEmail, customerName, "[Velaro] 🎉 Chúc mừng sinh nhật - Quà tặng dành riêng cho bạn!", htmlContent);
    }

    public void sendContactEmail(ContactRequest request) {
        Map<String, Object> params = new HashMap<>();
        params.put("name", request.getName());
        params.put("email", request.getEmail());
        params.put("subject", request.getSubject());
        params.put("message", request.getMessage());
        String htmlContent = templateRenderer.render("CONTACT_FORM", toJson(params));
        sendEmail("velaro.fpt@gmail.com", "Velaro Admin",
                "[Velaro - Liên hệ từ khách hàng] " + request.getSubject(), htmlContent, request.getEmail());
    }

    public static Map<String, Object> buildOrderConfirmationParams(OrderDetailResponse orderDetail, String frontendUrl) {
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        DateTimeFormatter deliveryFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        String createdAtText = orderDetail.getCreatedAt() != null
                ? orderDetail.getCreatedAt().format(dateFormatter)
                : "";
        String deliveryDateText = orderDetail.getCreatedAt() != null
                ? orderDetail.getCreatedAt().plusDays(3).format(deliveryFormatter) + " - "
                        + orderDetail.getCreatedAt().plusDays(5).format(deliveryFormatter)
                : "";

        BigDecimal subtotal = BigDecimal.ZERO;
        List<Map<String, Object>> itemMaps = new ArrayList<>();
        if (orderDetail.getItems() != null) {
            for (OrderItemDto item : orderDetail.getItems()) {
                BigDecimal itemSub = item.getSubtotal() != null ? item.getSubtotal() : BigDecimal.ZERO;
                subtotal = subtotal.add(itemSub);
                Map<String, Object> m = new HashMap<>();
                m.put("productName", item.getProductName());
                m.put("color", item.getColor());
                m.put("size", item.getSize());
                m.put("quantity", item.getQuantity());
                m.put("subtotal", itemSub);
                itemMaps.add(m);
            }
        }

        BigDecimal shippingFee = orderDetail.getShippingFee() != null ? orderDetail.getShippingFee() : BigDecimal.ZERO;
        BigDecimal totalAmount = orderDetail.getTotalAmount() != null ? orderDetail.getTotalAmount() : BigDecimal.ZERO;
        BigDecimal discount = subtotal.add(shippingFee).subtract(totalAmount);
        if (discount.compareTo(BigDecimal.ZERO) < 0) {
            discount = BigDecimal.ZERO;
        }

        Map<String, Object> params = new HashMap<>();
        params.put("orderCode", orderDetail.getOrderCode());
        params.put("createdAtText", createdAtText);
        params.put("deliveryDateText", deliveryDateText);
        params.put("customerName", orderDetail.getCustomerName());
        params.put("customerPhone", orderDetail.getCustomerPhone());
        params.put("customerAddress", orderDetail.getCustomerAddress());
        params.put("paymentMethod", orderDetail.getPaymentMethod());
        params.put("orderStatus", orderDetail.getOrderStatus());
        params.put("subtotal", subtotal);
        params.put("shippingFee", shippingFee);
        params.put("discount", discount);
        params.put("totalAmount", totalAmount);
        params.put("items", itemMaps);
        params.put("frontendUrl", frontendUrl);
        return params;
    }

    private String toJson(Map<String, Object> map) {
        try {
            return objectMapper.writeValueAsString(map);
        } catch (Exception e) {
            return "{}";
        }
    }
}
