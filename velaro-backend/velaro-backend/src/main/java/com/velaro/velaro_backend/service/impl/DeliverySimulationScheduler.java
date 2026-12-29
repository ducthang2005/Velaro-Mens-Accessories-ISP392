package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.service.OrderStatusHistoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
public class DeliverySimulationScheduler {

    private final OrderRepository orderRepository;
    private final NotificationDispatchService notificationDispatchService;
    private final OrderStatusHistoryService orderStatusHistoryService;
    private final Random random = new Random();

    // Chạy mỗi 30 giây để kiểm tra và cập nhật
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void simulateDeliveryProcess() {
        // Lấy các đơn hàng đang giao (shipping)
        List<Order> deliveringOrders = orderRepository.findByOrderStatus("delivering");
        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.systemDefault());

        for (Order order : deliveringOrders) {
            // Giả lập khoảng cách dựa trên shippingDistrictId (ví dụ: (id % 50) + 10 km)
            int districtId = order.getShippingDistrictId() != null ? order.getShippingDistrictId() : 0;
            int distanceKm = (districtId % 50) + 10;
            
            // Hệ số tốc độ: 1 km = 2 giây (giả lập cho nhanh)
            int speedFactor = 2;
            
            // Thời gian xử lý đơn (mặc định 10 giây)
            int processingTime = 10;
            
            // Random thêm 0-5 giây (Math.random() * 5)
            int randomDelay = random.nextInt(6);
            
            // Tính tổng thời gian giao dự kiến (giây)
            long expectedDeliverySeconds = (distanceKm * speedFactor) + processingTime + randomDelay;
            
            // Mốc thời gian bắt đầu giao (dùng updatedAt hoặc createdAt)
            LocalDateTime startTime = order.getUpdatedAt() != null ? order.getUpdatedAt() : order.getCreatedAt();
            if (startTime == null) continue;
            
            // Nếu thời gian đã trôi qua lớn hơn thời gian dự kiến -> Cập nhật trạng thái
            long elapsedSeconds = java.time.temporal.ChronoUnit.SECONDS.between(startTime, now);
            
            if (elapsedSeconds >= expectedDeliverySeconds) {
                // Random 10% xác suất giao thất bại (cancelled), 90% thành công (delivered)
                int chance = random.nextInt(100) + 1; // 1 to 100
                
                if (chance <= 10) {
                    String previousStatus = order.getOrderStatus();
                    order.setOrderStatus("cancelled");
                    orderRepository.save(order);
                    orderStatusHistoryService.record(order, previousStatus, "cancelled", "SYSTEM",
                            "Giao hàng thất bại và quay đầu hoàn kho");
                    
                    // Gửi thông báo
                    notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                            .accountId(order.getAccount().getAccountId())
                            .title("Giao hàng thất bại")
                            .message("Đơn hàng " + order.getOrderCode() + " giao thất bại và đã bị quay đầu do sự cố (giả lập).")
                            .type(NotificationType.ORDER_CANCELLED)
                            .category(NotificationCategory.SHIPPING.name())
                            .actionUrl("/customer/orders/" + order.getOrderCode())
                            .referenceType("ORDER")
                            .referenceId(order.getOrderCode())
                            .dedupKey("SIM_DELIVER_FAIL:" + order.getOrderCode())
                            .mandatory(false)
                            .sendInApp(true)
                            .sendEmail(false)
                            .build());
                    log.info("Simulation: Đơn hàng {} giao THẤT BẠI (khoảng cách {}km, thời gian {}s)", order.getOrderCode(), distanceKm, expectedDeliverySeconds);
                } else {
                    String previousStatus = order.getOrderStatus();
                    order.setOrderStatus("delivered");
                    orderRepository.save(order);
                    orderStatusHistoryService.record(order, previousStatus, "delivered", "CARRIER",
                            "Đơn hàng đã được giao thành công đến bạn");
                    
                    // Gửi thông báo
                    notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                            .accountId(order.getAccount().getAccountId())
                            .title("Giao hàng thành công")
                            .message("Đơn hàng " + order.getOrderCode() + " đã được giao thành công đến bạn.")
                            .type(NotificationType.DELIVERED)
                            .category(NotificationCategory.SHIPPING.name())
                            .actionUrl("/customer/orders/" + order.getOrderCode())
                            .referenceType("ORDER")
                            .referenceId(order.getOrderCode())
                            .dedupKey("SIM_DELIVER_OK:" + order.getOrderCode())
                            .mandatory(false)
                            .sendInApp(true)
                            .sendEmail(false)
                            .build());
                    log.info("Simulation: Đơn hàng {} giao THÀNH CÔNG (khoảng cách {}km, thời gian {}s)", order.getOrderCode(), distanceKm, expectedDeliverySeconds);
                }
            }
        }
    }
}
