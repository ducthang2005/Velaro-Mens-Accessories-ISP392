package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.Payment;
import com.velaro.velaro_backend.entity.Voucher;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.PaymentRepository;
import com.velaro.velaro_backend.repository.UserVoucherRepository;
import com.velaro.velaro_backend.repository.VoucherRepository;
import com.velaro.velaro_backend.service.NotificationService;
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
    private final NotificationService notificationService;

    // Chạy mỗi phút
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void cancelExpiredPendingOrders() {
        // Lấy tất cả đơn có status "pending" để kiểm tra thời gian trong Java (tránh lỗi múi giờ DB)
        List<Order> pendingOrders = orderRepository.findByOrderStatus("pending");
        LocalDateTime nowUtc = LocalDateTime.now(java.time.ZoneId.of("UTC"));

        for (Order order : pendingOrders) {
            if (order.getCreatedAt() == null) continue;

            // Nếu đơn hàng chưa đủ 30 phút tuổi -> Bỏ qua
            if (java.time.temporal.ChronoUnit.MINUTES.between(order.getCreatedAt(), nowUtc) < 30) {
                continue;
            }
            // Kiểm tra xem đã có payment completed chưa
            List<Payment> payments = paymentRepository.findByOrderOrderId(order.getOrderId());
            boolean hasCompletedPayment = payments.stream()
                    .anyMatch(p -> "completed".equalsIgnoreCase(p.getPaymentStatus()));

            if (hasCompletedPayment) {
                // Đã thanh toán thành công rồi → bỏ qua
                continue;
            }

            // Bỏ qua đơn COD - thanh toán khi nhận hàng, không có completed payment ngay
            boolean isCodOrder = payments.stream()
                    .anyMatch(p -> p.getPaymentMethod() != null
                            && "COD".equalsIgnoreCase(p.getPaymentMethod().getMethodName()));
            if (isCodOrder) {
                continue;
            }

            // BR-18: Hủy đơn hàng
            order.setOrderStatus("cancelled");
            orderRepository.save(order);

            // Hoàn voucher nếu đơn hàng có áp dụng voucher
            if (order.getVoucher() != null) {
                Voucher voucher = order.getVoucher();
                voucher.setUsedCount(Math.max(0, voucher.getUsedCount() - 1));
                voucherRepository.save(voucher);

                userVoucherRepository
                        .findByAccountAccountIdAndVoucherVoucherId(
                                order.getAccount().getAccountId(),
                                voucher.getVoucherId())
                        .ifPresent(uv -> {
                            uv.setStatus("available");
                            userVoucherRepository.save(uv);
                        });

                log.info("BR-18: Hoàn voucher {} cho đơn hàng {}", voucher.getVoucherCode(), order.getOrderCode());
            }

            // Gửi notification cho khách hàng
            notificationService.createNotification(
                    order.getAccount().getAccountId(),
                    "Đơn hàng đã bị hủy",
                    "Đơn hàng " + order.getOrderCode()
                            + " đã bị tự động hủy do không hoàn tất thanh toán trong 15 phút.",
                    NotificationType.ORDER_CANCELLED);

            log.info("BR-18: Đã hủy đơn hàng {} (tạo lúc {})", order.getOrderCode(), order.getCreatedAt());
        }
    }
}
