package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Integer> {
    java.util.List<OrderItem> findByOrderOrderId(Integer orderId);

    java.util.List<OrderItem> findByOrderOrderIdIn(List<Integer> orderIds);

    @Query("SELECT oi FROM OrderItem oi JOIN FETCH oi.order LEFT JOIN FETCH oi.variant v LEFT JOIN FETCH v.product p LEFT JOIN FETCH p.category LEFT JOIN FETCH p.brand WHERE oi.order.orderId IN :orderIds")
    List<OrderItem> findByOrderOrderIdInWithDetails(@Param("orderIds") List<Integer> orderIds);

    boolean existsByOrderAccountAccountIdAndVariantProductProductIdAndOrderOrderStatusIn(
            Integer accountId,
            Integer productId,
            List<String> statuses);
}
