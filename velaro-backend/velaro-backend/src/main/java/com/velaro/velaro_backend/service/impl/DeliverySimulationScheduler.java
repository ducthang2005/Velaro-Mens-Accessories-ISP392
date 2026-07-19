package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.service.NotificationService;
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
    private final NotificationService notificationService;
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
                    order.setOrderStatus("cancelled");
                    orderRepository.save(order);
                    
                    // Gửi thông báo
                    notificationService.createNotification(
                            order.getAccount().getAccountId(),
                            "Giao hàng thất bại",
                            "Đơn hàng " + order.getOrderCode() + " giao thất bại và đã bị quay đầu do sự cố (giả lập).",
                            NotificationType.ORDER_CANCELLED
                    );
                    log.info("Simulation: Đơn hàng {} giao THẤT BẠI (khoảng cách {}km, thời gian {}s)", order.getOrderCode(), distanceKm, expectedDeliverySeconds);
                } else {
                    order.setOrderStatus("delivered");
                    orderRepository.save(order);
                    
                    // Gửi thông báo
                    notificationService.createNotification(
                            order.getAccount().getAccountId(),
                            "Giao hàng thành công",
                            "Đơn hàng " + order.getOrderCode() + " đã được giao thành công đến bạn.",
                            NotificationType.DELIVERED
                    );
                    log.info("Simulation: Đơn hàng {} giao THÀNH CÔNG (khoảng cách {}km, thời gian {}s)", order.getOrderCode(), distanceKm, expectedDeliverySeconds);
                }
            }
        }
    }
}
