package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Integer> {
    java.util.List<OrderItem> findByOrderOrderId(Integer orderId);
}
