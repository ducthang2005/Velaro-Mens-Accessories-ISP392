package com.velaro.velaro_backend.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.service.GhnService;
import com.velaro.velaro_backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class GhnSyncScheduler {

    private static final Logger log = LoggerFactory.getLogger(GhnSyncScheduler.class);

    private final OrderRepository orderRepository;
    private final GhnService ghnService;
    private final OrderService orderService;

    // Chạy mỗi 30 giây để đồng bộ trạng thái từ GHN về Localhost
    @Scheduled(fixedRate = 30000)
    public void syncOrdersFromGhn() {
        // Tìm tất cả các đơn hàng đang giao và có mã vận đơn
        List<Order> shippingOrders = orderRepository.findByOrderStatus("shipping");
        
        for (Order order : shippingOrders) {
            if (order.getTrackingCode() != null && !order.getTrackingCode().isEmpty()) {
                try {
                    // Gọi API GHN để tra cứu trạng thái mới nhất
                    JsonNode response = ghnService.trackOrder(order.getTrackingCode());
                    
                    if (response != null && response.has("data") && !response.get("data").isNull()) {
                        JsonNode data = response.get("data");
                        if (data.has("status")) {
                            String ghnStatus = data.get("status").asText();
                            log.info("GHN Sync: Order {} - GHN Status: {}", order.getTrackingCode(), ghnStatus);
                            
                            // Nếu trạng thái GHN là Hủy hoặc Giao thành công thì kích hoạt xử lý
                            if ("cancel".equalsIgnoreCase(ghnStatus) || "cancelled".equalsIgnoreCase(ghnStatus)) {
                                orderService.processGhnWebhook(order.getTrackingCode(), "cancel");
                                log.info("GHN Sync: Đã cập nhật đơn {} thành CANCELLED theo GHN", order.getTrackingCode());
                            } else if ("delivered".equalsIgnoreCase(ghnStatus) || "finish".equalsIgnoreCase(ghnStatus)) {
                                orderService.processGhnWebhook(order.getTrackingCode(), "delivered");
                                log.info("GHN Sync: Đã cập nhật đơn {} thành DELIVERED theo GHN", order.getTrackingCode());
                            } else if ("return".equalsIgnoreCase(ghnStatus) || "returned".equalsIgnoreCase(ghnStatus)) {
                                orderService.processGhnWebhook(order.getTrackingCode(), "return");
                                log.info("GHN Sync: Đã cập nhật đơn {} thành RETURNED theo GHN", order.getTrackingCode());
                            }
                        }
                    }
                } catch (Exception e) {
                    log.error("Lỗi khi đồng bộ đơn hàng {} từ GHN: {}", order.getTrackingCode(), e.getMessage());
                }
            }
        }
    }
}
