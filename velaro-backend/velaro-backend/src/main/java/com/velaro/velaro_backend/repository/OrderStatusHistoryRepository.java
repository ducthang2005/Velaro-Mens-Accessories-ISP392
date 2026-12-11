package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.OrderStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderStatusHistoryRepository extends JpaRepository<OrderStatusHistory, Integer> {
    List<OrderStatusHistory> findByOrderOrderIdOrderByCreatedAtAscHistoryIdAsc(int orderId);
}
