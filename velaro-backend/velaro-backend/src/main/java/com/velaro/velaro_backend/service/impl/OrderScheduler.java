package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.Payment;
import com.velaro.velaro_backend.entity.Voucher;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.PaymentRepository;
import com.velaro.velaro_backend.repository.OrderItemRepository;
import com.velaro.velaro_backend.repository.UserVoucherRepository;
import com.velaro.velaro_backend.repository.VoucherRepository;
import com.velaro.velaro_backend.service.InventoryService;
import com.velaro.velaro_backend.service.OrderStatusHistoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Các đơn thanh toán trực tuyến sẽ tự động bị hủy
 * nếu việc thanh toán không được hoàn tất trong vòng 15 phút.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class OrderScheduler {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final OrderItemRepository orderItemRepository;
    private final InventoryService inventoryService;
    private final NotificationDispatchService notificationDispatchService;
    private final OrderStatusHistoryService orderStatusHistoryService;

    // Chạy mỗi phút
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void cancelExpiredPendingOrders() {
        // Lấy tất cả đơn có status "pending"
        List<Order> pendingOrders = orderRepository.findByOrderStatus("pending");
        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.systemDefault());

        for (Order order : pendingOrders) {
            if (order.getCreatedAt() == null) continue;

            List<Payment> payments = paymentRepository.findByOrderOrderId(order.getOrderId());
            
            // Bỏ qua đơn COD - thanh toán khi nhận hàng, không tự động hủy (Kiểm tra trước)
            boolean isCod = payments.stream()
                    .anyMatch(p -> p.getPaymentMethod() != null && "COD".equalsIgnoreCase(p.getPaymentMethod().getMethodName()));
            if (isCod) {
                continue;
            }

            // Nếu đơn hàng chưa đủ 15 phút tuổi -> Bỏ qua
            if (java.time.temporal.ChronoUnit.MINUTES.between(order.getCreatedAt(), now) < 15) {
                continue;
            }

            boolean hasCompletedPayment = payments.stream()
                    .anyMatch(p -> "completed".equalsIgnoreCase(p.getPaymentStatus()));

            if (hasCompletedPayment) {
                // Đã thanh toán thành công rồi → bỏ qua
                continue;
            }

            String previousStatus = order.getOrderStatus();
            order.setOrderStatus("cancelled");
            orderRepository.save(order);
            orderStatusHistoryService.record(order, previousStatus, "cancelled", "SYSTEM",
                    "Đơn hàng tự động hủy do quá hạn thanh toán 15 phút");

            // Hoàn voucher nếu đơn hàng có áp dụng voucher
            if (order.getVoucher() != null) {
                Voucher voucher = order.getVoucher();
                voucher.setUsedCount(Math.max(0, voucher.getUsedCount() - 1));
                voucherRepository.save(voucher);

                userVoucherRepository
                        .findByAccountAccountIdAndVoucherVoucherId(
                                order.getAccount().getAccountId(),
                                voucher.getVoucherId())
                        .forEach(uv -> {
                            uv.setStatus("available");
                            userVoucherRepository.save(uv);
                        });

                log.info("BR-18: Hoàn voucher {} cho đơn hàng {}", voucher.getVoucherCode(), order.getOrderCode());
            }

            // Gửi notification cho khách hàng
            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(order.getAccount().getAccountId())
                    .title("Đơn hàng đã bị hủy")
                    .message("Đơn hàng " + order.getOrderCode()
                            + " đã bị tự động hủy do không hoàn tất thanh toán trong 15 phút.")
                    .type(NotificationType.ORDER_CANCELLED)
                    .category(NotificationCategory.ORDER.name())
                    .actionUrl("/customer/orders/" + order.getOrderCode())
                    .referenceType("ORDER")
                    .referenceId(order.getOrderCode())
                    .dedupKey("ORDER_AUTO_CANCEL:" + order.getOrderCode())
                    .mandatory(false)
                    .sendInApp(true)
                    .sendEmail(false)
                    .build());

            // Hoàn lại kho
            List<com.velaro.velaro_backend.entity.OrderItem> items = orderItemRepository.findByOrderOrderId(order.getOrderId());
            for (com.velaro.velaro_backend.entity.OrderItem item : items) {
                if (item.getVariant() != null) {
                    inventoryService.restoreStock(item.getVariant().getVariantId(), item.getQuantity());
                } else if (item.getComboId() != null && item.getComboVariantIds() != null) {
                    String[] vIds = item.getComboVariantIds().split(",");
                    for (String vIdStr : vIds) {
                        if (!vIdStr.trim().isEmpty()) {
                            inventoryService.restoreStock(Integer.parseInt(vIdStr.trim()), item.getQuantity());
                        }
                    }
                }
            }

            log.info("BR-18: Đã hủy đơn hàng {} (tạo lúc {})", order.getOrderCode(), order.getCreatedAt());
        }
    }
}
