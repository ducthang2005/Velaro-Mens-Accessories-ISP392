package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.request.SepayWebhookRequest;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.Payment;
import com.velaro.velaro_backend.entity.PaymentMethod;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.PaymentMethodRepository;
import com.velaro.velaro_backend.repository.PaymentRepository;
import com.velaro.velaro_backend.service.EmailService;
import com.velaro.velaro_backend.service.NotificationService;
import com.velaro.velaro_backend.service.OrderService;
import com.velaro.velaro_backend.service.SepayService;
import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class SepayServiceImpl implements SepayService {

    @Value("${app.frontend-url:https://velaro-mens-accessories.vercel.app}")
    private String frontendUrl;

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final OrderService orderService;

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
            order.setOrderStatus("paid");
            orderRepository.save(order);

            sepayPayment.setPaymentStatus("completed");
            sepayPayment.setTransactionCode(request.getReferenceCode() != null ? request.getReferenceCode() : "SEPAY-" + request.getId());
            sepayPayment.setPaidAt(LocalDateTime.now());
            paymentRepository.save(sepayPayment);

            notificationService.createNotification(
                    order.getAccount().getAccountId(),
                    "Thanh toán thành công",
                    "Đơn hàng " + order.getOrderCode() + " đã được thanh toán thành công qua chuyển khoản ngân hàng.",
                    NotificationType.PAYMENT_SUCCESS
            );

            try {
                OrderDetailResponse detail = orderService.getOrderDetail(order.getAccount().getEmail(), order.getOrderId());
                emailService.sendOrderConfirmationEmail(order.getAccount().getEmail(), detail, frontendUrl);
            } catch (Exception e) {
                System.err.println("Failed to send Sepay confirmation email: " + e.getMessage());
            }
        } else {
            System.out.println("Insufficient amount. Order amount: " + sepayPayment.getAmount() + ", received: " + request.getAmountIn());
        }
    }
}
