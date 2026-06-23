package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;


import java.time.LocalDateTime;
import java.util.List;


public interface OrderRepository extends JpaRepository<Order, Integer> {
    long countByAccountAccountId(Integer accountId);

    java.util.Optional<Order> findByOrderCode(String orderCode);

    java.util.List<Order> findByAccountAccountIdOrderByCreatedAtDesc(Integer accountId);

    java.util.List<Order> findAllByOrderByCreatedAtDesc();

    // Tìm đơn hàng pending được tạo trước thời điểm cutoff
    List<Order> findByOrderStatusAndCreatedAtBefore(String orderStatus, LocalDateTime cutoff);

    List<Order> findByOrderStatus(String orderStatus);
    
    java.util.Optional<Order> findByTrackingCode(String trackingCode);
}
